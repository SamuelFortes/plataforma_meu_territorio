"""Constantes e helpers da LGPD (termos, política de privacidade, exclusão de conta)."""
from datetime import datetime, timezone

from sqlalchemy.ext.asyncio import AsyncSession

from app.models.auth_models import Usuario, Consentimento

# Versão vigente dos textos. Ao alterar Termos ou Política (frontend/src/pages/Termos.jsx
# e Privacidade.jsx), incremente aqui E em frontend/src/utils/lgpd.js: todos os usuários
# passam a ver a tela de novo aceite no próximo acesso.
TERMOS_VERSAO_ATUAL = "1.0"


def termos_pendentes(usuario: Usuario) -> bool:
    """True se o usuário ainda não aceitou a versão vigente dos termos."""
    return usuario.termos_versao != TERMOS_VERSAO_ATUAL


async def registrar_aceite(db: AsyncSession, usuario: Usuario, ip: str | None) -> None:
    """Grava o aceite de Termos e Privacidade (um registro de cada) e atualiza o usuário.

    Não faz commit: quem chama decide quando confirmar a transação.
    """
    for tipo in ("TERMOS", "PRIVACIDADE"):
        db.add(Consentimento(
            usuario_id=usuario.id,
            tipo=tipo,
            versao=TERMOS_VERSAO_ATUAL,
            aceito=True,
            ip_address=ip,
        ))
    usuario.termos_versao = TERMOS_VERSAO_ATUAL
    usuario.termos_aceitos_em = datetime.now(timezone.utc)
