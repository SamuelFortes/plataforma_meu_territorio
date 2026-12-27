from datetime import datetime, timedelta, timezone

from sqlalchemy import select

from app.models.auth_models import AuditLog, LoginAttempt
from app.utils.audit import limpar_registros_antigos
from tests.test_lgpd import ctx, _headers, _payload, _user, SENHA  # noqa: F401


async def _logs(maker):
    async with maker() as s:
        return (await s.execute(select(AuditLog).order_by(AuditLog.id))).scalars().all()


async def test_registra_login_sem_gravar_valores(ctx):
    client, maker = ctx
    u = await _user(maker)
    r = await client.post("/api/auth/login", json={"email": u.email, "senha": SENHA})
    assert r.status_code == 200 and r.headers["x-request-id"]
    log = (await _logs(maker))[-1]
    assert log.acao == "LOGIN_USER" and log.usuario_id == u.id and log.status_code == 200
    assert log.campos == "email, senha"
    assert SENHA not in " ".join(str(v) for v in vars(log).values())


async def test_registra_falha_e_cadastro(ctx):
    client, maker = ctx
    await client.post("/api/auth/register", json=_payload())
    await client.post("/api/auth/login", json={"email": "x@example.com", "senha": "Errada123"})
    cadastro, falha = (await _logs(maker))[-2:]
    assert cadastro.acao == "REGISTER_USER" and cadastro.usuario_id is not None
    assert falha.status_code == 401 and falha.usuario_id is None


async def test_leitura_comum_nao_e_registrada(ctx):
    client, maker = ctx
    u = await _user(maker)
    await client.get("/api/auth/me", headers=_headers(u))
    assert await _logs(maker) == []


async def test_somente_admin_consulta(ctx):
    client, maker = ctx
    gestor = await _user(maker, email="g@example.com", role="GESTOR")
    async with maker() as s:
        gestor_headers = _headers(gestor)
    r = await client.get("/api/admin/audit-logs", headers=gestor_headers)
    assert r.status_code == 403
    r = await client.get("/api/admin/audit-logs")
    assert r.status_code == 401


async def test_admin_consulta_com_filtro(ctx):
    client, maker = ctx
    async with maker() as s:
        from app.models.auth_models import Usuario
        admin = Usuario(nome="Admin", email="adm@example.com", senha="x", role="ADMIN", ativo=True)
        s.add(admin)
        await s.commit()
    await client.post("/api/auth/login", json={"email": "x@example.com", "senha": "Errada123"})
    r = await client.get("/api/admin/audit-logs?acao=login", headers=_headers(admin))
    assert r.status_code == 200
    assert r.json()["total"] == 1 and r.json()["itens"][0]["acao"] == "LOGIN_USER"


async def test_retencao(ctx):
    _, maker = ctx
    u = await _user(maker)
    antigo = datetime.now(timezone.utc) - timedelta(days=400)
    base = dict(acao="X", metodo="POST", rota="/api/x", status_code=200, request_id="r")
    async with maker() as s:
        s.add(AuditLog(created_at=antigo, **base))
        s.add(AuditLog(**base))
        s.add(LoginAttempt(email=u.email, sucesso=True, created_at=antigo))
        s.add(LoginAttempt(email=u.email, sucesso=False, created_at=antigo))
        await s.commit()
        await limpar_registros_antigos(s)
    assert len(await _logs(maker)) == 1
    async with maker() as s:
        tentativas = (await s.execute(select(LoginAttempt))).scalars().all()
    assert [t.sucesso for t in tentativas] == [True]
