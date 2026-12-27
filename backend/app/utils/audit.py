"""Rastreabilidade: registra quem fez o quê, em quais dados e quando.

Um middleware cobre todas as operações de escrita da API (POST/PUT/PATCH/DELETE) e as
leituras sensíveis listadas em LEITURAS_AUDITADAS, sem precisar alterar rota por rota.
Atende ao registro de operações da Política de Proteção de Dados da UFDPar (art. 40, §6º).

Nunca grava valores enviados (senha, CPF, texto livre): só os nomes dos campos.
Uma falha ao gravar o log não derruba a requisição.
"""
import json
import logging
import os
import uuid
from datetime import datetime, timedelta, timezone

from fastapi import Request
from sqlalchemy import delete, func, select

from app.database import get_db
from app.models.auth_models import AuditLog, LoginAttempt, Usuario
from app.utils.jwt_handler import verify_token

logger = logging.getLogger(__name__)

# Retenção: por tempo, com um teto de volume como proteção do banco.
RETENCAO_DIAS = int(os.getenv("AUDIT_LOG_RETENTION_DAYS", "365"))
RETENCAO_MINIMA_DIAS = 180  # Marco Civil da Internet, art. 15: 6 meses
MAX_MB = int(os.getenv("AUDIT_LOG_MAX_MB", "200"))
BYTES_POR_REGISTRO = 600  # estimativa (linha + índices), igual em Postgres e SQLite

METODOS_ESCRITA = {"POST", "PUT", "PATCH", "DELETE"}
# Nomes das funções de rota (GET) que também são registradas.
LEITURAS_AUDITADAS = {
    "google_callback",
    "exportar_meus_dados",
    "export_situational_report_pdf",
    "export_microareas_pdf",
    "download_material_file",
    "admin_list_users",
    "list_pending_welcome_users",
    "listar_logs",
}
_MAX_CORPO = 64 * 1024


def client_ip(request: Request) -> str | None:
    """IP do cliente. Atrás do proxy do Render ele vem em X-Forwarded-For (pode ser forjado)."""
    encaminhado = request.headers.get("x-forwarded-for", "").split(",")[0].strip()
    ip = encaminhado or (request.client.host if request.client else None)
    return ip[:45] if ip else None


async def _campos_enviados(request: Request) -> str | None:
    if request.method not in METODOS_ESCRITA:
        return None
    if "application/json" not in request.headers.get("content-type", ""):
        return None
    try:
        if int(request.headers.get("content-length", "0")) > _MAX_CORPO:
            return None
        corpo = json.loads(await request.body() or b"null")
    except ValueError:
        return None
    if not isinstance(corpo, dict):
        return None
    return ", ".join(sorted(str(k)[:40] for k in corpo))[:1000] or None


def _identidade(request: Request) -> tuple[int | None, str | None]:
    esquema, _, token = request.headers.get("authorization", "").partition(" ")
    dados = verify_token(token) if esquema.lower() == "bearer" and token else None
    if dados and str(dados.get("sub", "")).isdigit():
        return int(dados["sub"]), dados.get("role")
    # Rotas sem token (login, cadastro, Google) informam o usuário via request.state.
    return getattr(request.state, "audit_user_id", None), None


async def _sessao(app):
    """Abre uma sessão respeitando dependency_overrides (usado nos testes)."""
    provedor = app.dependency_overrides.get(get_db, get_db)
    gerador = provedor()
    return gerador, await gerador.__anext__()


async def _gravar(app, registro: AuditLog) -> None:
    try:
        gerador, db = await _sessao(app)
        try:
            db.add(registro)
            await db.commit()
        finally:
            await gerador.aclose()
    except Exception as exc:  # o log nunca pode derrubar a requisição
        logger.warning("Falha ao gravar log de auditoria (%s): %s", registro.acao, type(exc).__name__)


async def audit_middleware(request: Request, call_next):
    if not request.url.path.startswith("/api/") or request.method == "OPTIONS":
        return await call_next(request)

    request_id = str(uuid.uuid4())
    campos = await _campos_enviados(request)
    status_code = 500
    try:
        response = await call_next(request)
        status_code = response.status_code
        response.headers["X-Request-ID"] = request_id
        return response
    finally:
        endpoint = request.scope.get("endpoint")
        nome = getattr(endpoint, "__name__", None)
        if request.method in METODOS_ESCRITA or nome in LEITURAS_AUDITADAS:
            usuario_id, role = _identidade(request)
            ids = request.scope.get("path_params") or {}
            await _gravar(request.app, AuditLog(
                usuario_id=usuario_id,
                role=role,
                acao=(nome or "rota_desconhecida").upper()[:80],
                metodo=request.method,
                rota=request.url.path[:200],
                status_code=status_code,
                entidade_ids=", ".join(f"{k}={v}" for k, v in ids.items())[:200] or None,
                campos=campos,
                ip_address=client_ip(request),
                user_agent=request.headers.get("user-agent", "")[:255] or None,
                request_id=request_id,
            ))


async def limpar_registros_antigos(db) -> None:
    """Aplica a retenção em audit_logs e login_attempts."""
    agora = datetime.now(timezone.utc)
    limite = agora - timedelta(days=RETENCAO_DIAS)
    await db.execute(delete(AuditLog).where(AuditLog.created_at < limite))

    # Teto de volume: apaga os mais antigos, sem passar do mínimo legal.
    max_registros = MAX_MB * 1024 * 1024 // BYTES_POR_REGISTRO
    total = (await db.execute(select(func.count(AuditLog.id)))).scalar_one()
    if total > max_registros:
        excedentes = (
            select(AuditLog.id)
            .where(AuditLog.created_at < agora - timedelta(days=RETENCAO_MINIMA_DIAS))
            .order_by(AuditLog.id)
            .limit(total - max_registros)
        )
        await db.execute(delete(AuditLog).where(AuditLog.id.in_(excedentes)))

    # login_attempts: preserva o último sucesso de cada usuário ativo, porque é ele que
    # indica que a conta tem senha própria (troca de senha e exclusão de conta).
    preservar = (
        select(func.max(LoginAttempt.id))
        .where(
            LoginAttempt.sucesso == True,  # noqa: E712
            LoginAttempt.email.in_(select(Usuario.email).where(Usuario.ativo == True)),  # noqa: E712
        )
        .group_by(LoginAttempt.email)
    )
    await db.execute(
        delete(LoginAttempt).where(LoginAttempt.created_at < limite, LoginAttempt.id.not_in(preservar))
    )
    await db.commit()


async def limpar_com_sessao_propria(app) -> None:
    try:
        gerador, db = await _sessao(app)
        try:
            await limpar_registros_antigos(db)
        finally:
            await gerador.aclose()
    except Exception as exc:
        logger.warning("Falha na limpeza de logs antigos: %s", type(exc).__name__)
