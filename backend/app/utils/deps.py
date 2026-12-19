from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.database import get_db
from app.models.auth_models import Usuario, ProfissionalUbs
from app.utils.jwt_handler import verify_token
from app.utils.perfis import ADMIN, GESTOR, PROFISSIONAL, tem_nivel, acesso_medico


oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")


async def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: AsyncSession = Depends(get_db),
) -> Usuario:
    excecao_credenciais = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Não autenticado",
        headers={"WWW-Authenticate": "Bearer"},
    )

    carga_util = verify_token(token)
    if not carga_util:
        raise excecao_credenciais

    id_usuario = carga_util.get("sub")
    if id_usuario is None:
        raise excecao_credenciais

    resultado = await db.execute(select(Usuario).where(Usuario.id == int(id_usuario)))
    usuario = resultado.scalar_one_or_none()
    if not usuario:
        raise excecao_credenciais
    
    if not usuario.ativo:
        raise excecao_credenciais

    return usuario


async def get_current_active_user(current_user: Usuario = Depends(get_current_user)) -> Usuario:
    if not current_user.ativo:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Usuário inativo")
    return current_user


async def get_current_professional_user(
    current_user: Usuario = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
) -> Usuario:
    if tem_nivel(current_user, PROFISSIONAL):
        return current_user

    # Compatibilidade: se existir registro ativo em profissionais, também permite
    resultado = await db.execute(
        select(ProfissionalUbs).where(
            ProfissionalUbs.usuario_id == current_user.id,
            ProfissionalUbs.ativo.is_(True),
        )
    )
    if resultado.scalar_one_or_none() is None:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Acesso restrito a profissionais")
    return current_user


async def get_current_gestor_user(
    current_user: Usuario = Depends(get_current_professional_user),
) -> Usuario:
    if not tem_nivel(current_user, GESTOR):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Acesso restrito ao gerente")
    return current_user


async def get_current_admin_user(
    current_user: Usuario = Depends(get_current_active_user),
) -> Usuario:
    if not tem_nivel(current_user, ADMIN):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Acesso restrito ao administrador")
    return current_user


async def get_current_medico_user(
    current_user: Usuario = Depends(get_current_professional_user),
) -> Usuario:
    """Funcionalidades exclusivas de médico (gerente e administrador também acessam)."""
    if not acesso_medico(current_user):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Acesso restrito a médicos")
    return current_user
