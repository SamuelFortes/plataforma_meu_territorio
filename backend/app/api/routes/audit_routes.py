"""Consulta dos logs de auditoria — somente ADMIN (administradores e desenvolvedores)."""
from datetime import datetime

from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.auth_models import AuditLog, Usuario
from app.utils.deps import get_current_admin_user

audit_router = APIRouter(prefix="/admin", tags=["auditoria"])


@audit_router.get("/audit-logs")
async def listar_logs(
    acao: str | None = Query(None, max_length=80),
    usuario_id: int | None = None,
    desde: datetime | None = None,
    ate: datetime | None = None,
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    db: AsyncSession = Depends(get_db),
    current_user: Usuario = Depends(get_current_admin_user),
):
    filtros = []
    if acao:
        filtros.append(AuditLog.acao.contains(acao.strip().upper()))
    if usuario_id is not None:
        filtros.append(AuditLog.usuario_id == usuario_id)
    if desde:
        filtros.append(AuditLog.created_at >= desde)
    if ate:
        filtros.append(AuditLog.created_at <= ate)

    total = (await db.execute(select(func.count(AuditLog.id)).where(*filtros))).scalar_one()
    linhas = (await db.execute(
        select(AuditLog, Usuario.nome)
        .outerjoin(Usuario, Usuario.id == AuditLog.usuario_id)
        .where(*filtros)
        .order_by(AuditLog.id.desc())
        .limit(limit)
        .offset(offset)
    )).all()

    return {
        "total": total,
        "itens": [
            {
                "id": r.id,
                "data": r.created_at.isoformat() if r.created_at else None,
                "usuario_id": r.usuario_id,
                "usuario_nome": nome,
                "role": r.role,
                "acao": r.acao,
                "metodo": r.metodo,
                "rota": r.rota,
                "status_code": r.status_code,
                "entidade_ids": r.entidade_ids,
                "campos": r.campos,
                "ip": r.ip_address,
                "user_agent": r.user_agent,
                "request_id": r.request_id,
            }
            for r, nome in linhas
        ],
    }
