"""Popula um banco LOCAL de testes com uma UBS e um usuário de cada perfil.

Uso (dentro de backend/, com DATABASE_URL apontando para um SQLite local):
    python -m scripts.creates.seed_local_teste

Recusa rodar se DATABASE_URL não for SQLite, para nunca tocar a produção.

Usuários criados (senha de todos: Teste@123 — só para o banco local):
    admin@example.com       ADMIN
    gerente@example.com     GESTOR (Gerente)
    medico@example.com      PROFISSIONAL, cargo Médico(a)
    enfermeira@example.com  PROFISSIONAL, cargo Enfermeiro(a)
    paciente@example.com    USER (Paciente)
"""
import asyncio
import os
import sys

from sqlalchemy import select

SENHA_TESTE = "Teste@123"

USUARIOS = [
    ("Admin Teste", "admin@example.com", "ADMIN", None),
    ("Gerente Teste", "gerente@example.com", "GESTOR", None),
    ("Médico Teste", "medico@example.com", "PROFISSIONAL", "Médico(a)"),
    ("Enfermeira Teste", "enfermeira@example.com", "PROFISSIONAL", "Enfermeiro(a)"),
    ("Paciente Teste", "paciente@example.com", "USER", None),
]


async def main():
    if not os.getenv("DATABASE_URL", "").startswith("sqlite"):
        sys.exit("DATABASE_URL precisa ser um SQLite local (ex.: sqlite+aiosqlite:///./local_teste.db).")

    import main as _app  # noqa: F401  (carrega todos os models)
    from app.database import AsyncSessionLocal
    from app.models.auth_models import Usuario, ProfissionalUbs, Cargo
    from app.models.diagnostico_models import UBS
    from app.api.routes.auth_routes import hash_password

    async with AsyncSessionLocal() as db:
        criados = {}
        for nome, email, role, cargo in USUARIOS:
            existente = (await db.execute(select(Usuario).where(Usuario.email == email))).scalar_one_or_none()
            if existente:
                criados[email] = existente
                continue
            u = Usuario(nome=nome, email=email, senha=hash_password(SENHA_TESTE), role=role, cargo=cargo, ativo=True)
            db.add(u)
            await db.flush()
            criados[email] = u
            if cargo:
                db.add(ProfissionalUbs(usuario_id=u.id, cargo=cargo, registro_professional=f"TESTE-{u.id}", ativo=True))

        for nome_cargo in ("Médico(a)", "Enfermeiro(a)"):
            if not (await db.execute(select(Cargo).where(Cargo.nome == nome_cargo))).scalar_one_or_none():
                db.add(Cargo(nome=nome_cargo))

        if not (await db.execute(select(UBS))).first():
            gerente = criados["gerente@example.com"]
            ubs = UBS(tenant_id=1, owner_user_id=gerente.id, nome_ubs="UBS Teste Local",
                      cnes="0000000", area_atuacao="Área de teste")
            db.add(ubs)
            await db.flush()
            for u in criados.values():
                u.active_ubs_id = ubs.id

        await db.commit()
    print(f"Banco local pronto: {len(USUARIOS)} usuários de teste e 1 UBS.")


if __name__ == "__main__":
    if sys.platform == "win32":
        asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())
    asyncio.run(main())
