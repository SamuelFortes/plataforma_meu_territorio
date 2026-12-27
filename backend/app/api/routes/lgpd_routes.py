"""Rotas de LGPD: aceite de termos, exportação dos dados e exclusão da conta."""
import logging
import secrets
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Request, status
from pydantic import BaseModel
from slowapi.util import get_remote_address
from sqlalchemy import select, delete
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.routes.auth_routes import hash_password, verify_password
from app.database import get_db
from app.models.agendamento_models import Agendamento
from app.models.auth_models import (
    AuditLog, Consentimento, LoginAttempt, ProfessionalRequest, ProfissionalUbs, Usuario,
)
from app.models.diagnostico_models import UBS
from app.models.gestao_equipes_models import AgenteSaude
from app.models.suporte_feedback_models import FeedbackMensagem, SuporteFeedback
from app.utils.deps import get_current_active_user
from app.utils.lgpd import TERMOS_VERSAO_ATUAL, registrar_aceite, termos_pendentes
from app.utils.limiter import limiter

logger = logging.getLogger(__name__)

lgpd_router = APIRouter(prefix="/auth", tags=["lgpd"])

# Frase que o usuário precisa digitar para confirmar a exclusão (evita clique acidental).
FRASE_EXCLUSAO = "EXCLUIR"


class AceitePayload(BaseModel):
    aceite_termos: bool


class ExclusaoPayload(BaseModel):
    confirmacao: str
    senha: str | None = None


def _iso(dt: datetime | None) -> str | None:
    return dt.isoformat() if dt else None


@lgpd_router.get("/consentimento")
async def status_consentimento(current_user: Usuario = Depends(get_current_active_user)):
    return {
        "versao_atual": TERMOS_VERSAO_ATUAL,
        "versao_aceita": current_user.termos_versao,
        "termos_pendentes": termos_pendentes(current_user),
    }


@lgpd_router.post("/consentimento")
@limiter.limit("10/minute")
async def aceitar_termos(
    request: Request,
    payload: AceitePayload,
    db: AsyncSession = Depends(get_db),
    current_user: Usuario = Depends(get_current_active_user),
):
    if not payload.aceite_termos:
        raise HTTPException(status_code=400, detail="É necessário aceitar os Termos e a Política de Privacidade.")
    await registrar_aceite(db, current_user, get_remote_address(request))
    await db.commit()
    return {"termos_pendentes": False, "versao_aceita": TERMOS_VERSAO_ATUAL}


@lgpd_router.get("/me/dados")
@limiter.limit("5/minute")
async def exportar_meus_dados(
    request: Request,
    db: AsyncSession = Depends(get_db),
    current_user: Usuario = Depends(get_current_active_user),
):
    """Direito de acesso e portabilidade (LGPD art. 18, II e V)."""
    uid = current_user.id

    consentimentos = (await db.execute(
        select(Consentimento).where(Consentimento.usuario_id == uid).order_by(Consentimento.created_at)
    )).scalars().all()
    solicitacao = (await db.execute(
        select(ProfessionalRequest).where(ProfessionalRequest.user_id == uid)
    )).scalar_one_or_none()
    agendamentos = (await db.execute(
        select(Agendamento).where(Agendamento.paciente_id == uid).order_by(Agendamento.data_hora)
    )).scalars().all()
    feedbacks = (await db.execute(
        select(SuporteFeedback).where(SuporteFeedback.usuario_id == uid).order_by(SuporteFeedback.created_at)
    )).scalars().all()
    acessos = (await db.execute(
        select(LoginAttempt).where(LoginAttempt.email == current_user.email)
        .order_by(LoginAttempt.created_at.desc()).limit(100)
    )).scalars().all()

    atividades = (await db.execute(
        select(AuditLog).where(AuditLog.usuario_id == uid).order_by(AuditLog.id.desc()).limit(200)
    )).scalars().all()

    return {
        "gerado_em": datetime.now(timezone.utc).isoformat(),
        "perfil": {
            "id": uid,
            "nome": current_user.nome,
            "email": current_user.email,
            "cpf": current_user.cpf,
            "perfil": current_user.role,
            "cargo": current_user.cargo,
            "criado_em": _iso(current_user.created_at),
        },
        "consentimentos": [
            {"tipo": c.tipo, "versao": c.versao, "aceito": c.aceito, "data": _iso(c.created_at)}
            for c in consentimentos
        ],
        "solicitacao_profissional": None if not solicitacao else {
            "cargo": solicitacao.cargo,
            "registro_profissional": solicitacao.registro_profissional,
            "status": solicitacao.status,
            "enviada_em": _iso(solicitacao.submitted_at),
        },
        "agendamentos": [
            {"data_hora": _iso(a.data_hora), "status": a.status, "observacoes": a.observacoes}
            for a in agendamentos
        ],
        "suporte_feedback": [
            {"assunto": f.assunto, "mensagem": f.mensagem, "data": _iso(f.created_at)}
            for f in feedbacks
        ],
        "registros_de_atividade": [
            {"data": _iso(a.created_at), "acao": a.acao, "ip": a.ip_address} for a in atividades
        ],
        "ultimos_acessos": [
            {"data": _iso(l.created_at), "ip": l.ip_address, "sucesso": l.sucesso}
            for l in acessos
        ],
    }


@lgpd_router.post("/me/excluir")
@limiter.limit("3/minute")
async def excluir_minha_conta(
    request: Request,
    payload: ExclusaoPayload,
    db: AsyncSession = Depends(get_db),
    current_user: Usuario = Depends(get_current_active_user),
):
    """Exclusão da conta por anonimização (LGPD art. 18, VI).

    A linha em `usuarios` é mantida, mas sem nenhum dado que identifique a pessoa,
    porque agendamentos, relatórios e UBS de terceiros referenciam o id. Usamos 403
    (e não 401) nos erros de confirmação para o frontend não deslogar o usuário.
    """
    if (payload.confirmacao or "").strip().upper() != FRASE_EXCLUSAO:
        raise HTTPException(status_code=400, detail=f'Digite "{FRASE_EXCLUSAO}" para confirmar.')

    if (current_user.role or "").upper() == "ADMIN":
        raise HTTPException(status_code=409, detail="Contas ADMIN não podem ser excluídas por aqui. Peça a outro administrador.")

    # Quem tem senha própria (já fez login por e-mail) precisa informá-la.
    fez_login_email = (await db.execute(
        select(LoginAttempt.id).where(
            LoginAttempt.email == current_user.email, LoginAttempt.sucesso == True  # noqa: E712
        ).limit(1)
    )).first() is not None
    if fez_login_email:
        if not payload.senha or not verify_password(payload.senha, current_user.senha):
            raise HTTPException(status_code=403, detail="Senha incorreta.")

    uid = current_user.id
    ubs_dono = (await db.execute(select(UBS.id).where(UBS.owner_user_id == uid).limit(1))).first()
    if ubs_dono:
        raise HTTPException(
            status_code=409,
            detail="Você é responsável por uma UBS. Transfira a gestão para outro usuário antes de excluir a conta.",
        )

    # 1) Apaga o que pertence só ao usuário.
    feedback_ids = (await db.execute(
        select(SuporteFeedback.id).where(SuporteFeedback.usuario_id == uid)
    )).scalars().all()
    if feedback_ids:
        await db.execute(delete(FeedbackMensagem).where(FeedbackMensagem.feedback_id.in_(feedback_ids)))
        await db.execute(delete(SuporteFeedback).where(SuporteFeedback.id.in_(feedback_ids)))
    # Mensagens que ele escreveu em chats de outras pessoas ficam, sem identificação.
    await db.execute(delete(ProfessionalRequest).where(ProfessionalRequest.user_id == uid))

    # 2) Desativa vínculos profissionais (registro é único: libera o valor).
    profissionais = (await db.execute(
        select(ProfissionalUbs).where(ProfissionalUbs.usuario_id == uid)
    )).scalars().all()
    for prof in profissionais:
        prof.ativo = False
        prof.registro_professional = f"REMOVIDO-{prof.id}"
    agentes = (await db.execute(select(AgenteSaude).where(AgenteSaude.usuario_id == uid))).scalars().all()
    for agente in agentes:
        agente.ativo = False

    # 3) Anonimiza o usuário.
    current_user.nome = "Usuário removido"
    current_user.email = f"removido-{uid}@removido.invalid"
    current_user.cpf = None
    current_user.cargo = None
    current_user.senha = hash_password(secrets.token_hex(32))
    current_user.active_ubs_id = None
    current_user.ativo = False
    current_user.excluido_em = datetime.now(timezone.utc)

    await db.commit()
    # Só o id: nenhum dado pessoal no log.
    logger.info("Conta anonimizada a pedido do titular: usuario_id=%s", uid)
    return {"message": "Conta excluída. Seus dados pessoais foram removidos."}
