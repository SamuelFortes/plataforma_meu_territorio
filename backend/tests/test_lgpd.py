import pytest
from httpx import AsyncClient
from sqlalchemy import select
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker

from main import app
from app.api.routes.auth_routes import hash_password
from app.database import Base, get_db
from app.models.auth_models import Usuario, Consentimento
from app.models.suporte_feedback_models import SuporteFeedback
from app.utils.jwt_handler import create_access_token
from app.utils.lgpd import TERMOS_VERSAO_ATUAL
from app.utils.limiter import limiter

SENHA = "Senha123"
CPF_VALIDO = "52998224725"


@pytest.fixture
async def ctx():
    engine = create_async_engine("sqlite+aiosqlite:///:memory:", future=True)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    maker = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

    async def override_get_db():
        async with maker() as session:
            yield session

    app.dependency_overrides[get_db] = override_get_db
    limiter.enabled = False  # rate limit é por IP e atrapalharia os testes em sequência
    async with AsyncClient(app=app, base_url="http://test") as client:
        yield client, maker
    limiter.enabled = True
    app.dependency_overrides.clear()
    await engine.dispose()


def _headers(user):
    token = create_access_token({"sub": str(user.id), "email": user.email, "role": user.role})
    return {"Authorization": f"Bearer {token}"}


async def _user(maker, email="a@example.com", role="USER"):
    async with maker() as s:
        u = Usuario(nome="Fulano", email=email, senha=hash_password(SENHA), cpf=CPF_VALIDO,
                    role=role, ativo=True)
        s.add(u)
        await s.commit()
        await s.refresh(u)
        return u


def _payload(**over):
    base = {"nome": "Maria Silva", "email": "maria@example.com", "senha": SENHA,
            "cpf": CPF_VALIDO, "aceite_termos": True}
    base.update(over)
    return base


async def test_cadastro_exige_aceite(ctx):
    client, _ = ctx
    r = await client.post("/api/auth/register", json=_payload(aceite_termos=False))
    assert r.status_code == 422
    r = await client.post("/api/auth/register", json={k: v for k, v in _payload().items() if k != "aceite_termos"})
    assert r.status_code == 422


async def test_cadastro_registra_consentimento(ctx):
    client, maker = ctx
    r = await client.post("/api/auth/register", json=_payload())
    assert r.status_code == 201
    assert r.json()["termos_pendentes"] is False
    async with maker() as s:
        rows = (await s.execute(select(Consentimento))).scalars().all()
        assert {c.tipo for c in rows} == {"TERMOS", "PRIVACIDADE"}
        assert all(c.versao == TERMOS_VERSAO_ATUAL and c.aceito for c in rows)


async def test_usuario_sem_aceite_fica_pendente_e_aceita(ctx):
    client, maker = ctx
    u = await _user(maker)
    r = await client.get("/api/auth/me", headers=_headers(u))
    assert r.json()["termos_pendentes"] is True

    r = await client.post("/api/auth/consentimento", json={"aceite_termos": False}, headers=_headers(u))
    assert r.status_code == 400
    r = await client.post("/api/auth/consentimento", json={"aceite_termos": True}, headers=_headers(u))
    assert r.status_code == 200
    r = await client.get("/api/auth/me", headers=_headers(u))
    assert r.json()["termos_pendentes"] is False


async def test_exportar_dados(ctx):
    client, maker = ctx
    u = await _user(maker)
    r = await client.get("/api/auth/me/dados", headers=_headers(u))
    assert r.status_code == 200
    assert r.json()["perfil"]["email"] == "a@example.com"


async def test_exclusao_exige_confirmacao(ctx):
    client, maker = ctx
    u = await _user(maker)
    r = await client.post("/api/auth/me/excluir", json={"confirmacao": "talvez", "senha": SENHA}, headers=_headers(u))
    assert r.status_code == 400


async def test_exclusao_anonimiza_e_apaga_dados_proprios(ctx):
    client, maker = ctx
    u = await _user(maker)
    async with maker() as s:
        s.add(SuporteFeedback(usuario_id=u.id, assunto="DUVIDA", mensagem="oi"))
        await s.commit()
    # login por e-mail para a conta passar a exigir senha
    r = await client.post("/api/auth/login", json={"email": u.email, "senha": SENHA})
    assert r.status_code == 200

    # senha errada não pode deslogar (403, não 401)
    r = await client.post("/api/auth/me/excluir", json={"confirmacao": "EXCLUIR", "senha": "Errada123"}, headers=_headers(u))
    assert r.status_code == 403

    r = await client.post("/api/auth/me/excluir", json={"confirmacao": "excluir", "senha": SENHA}, headers=_headers(u))
    assert r.status_code == 200

    async with maker() as s:
        row = (await s.execute(select(Usuario).where(Usuario.id == u.id))).scalar_one()
        assert row.ativo is False and row.cpf is None and row.excluido_em is not None
        assert "a@example.com" not in row.email and row.nome == "Usuário removido"
        assert (await s.execute(select(SuporteFeedback))).scalars().all() == []

    # token antigo deixa de valer
    r = await client.get("/api/auth/me", headers=_headers(u))
    assert r.status_code == 401


async def test_admin_nao_exclui(ctx):
    client, maker = ctx
    u = await _user(maker, role="ADMIN")
    r = await client.post("/api/auth/me/excluir", json={"confirmacao": "EXCLUIR", "senha": SENHA}, headers=_headers(u))
    assert r.status_code == 409
