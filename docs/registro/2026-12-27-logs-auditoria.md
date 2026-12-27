# Rastreabilidade: logs de auditoria

- **Data:** 2026-12-27
- **Tipo:** feature
- **Status:** em andamento
- **Responsável:** Jeovando Júnior
- **PR / commits:** branch `feat/lgpd-e-logs-auditoria`

## Problema

Não havia como saber quem fez o quê na plataforma. Só existiam `login_attempts` e logs de console.

## Solução

- Tabela `audit_logs` (migração `20261227_0024`), só com inserção.
- Um middleware (`backend/app/utils/audit.py`) registra toda escrita da API (POST/PUT/PATCH/DELETE),
  inclusive as negadas, e as leituras sensíveis: login Google, exportação de dados e PDFs, download de
  material, listagem de usuários e a própria consulta dos logs. Rota nova de escrita já entra sozinha;
  leitura sensível nova precisa ser incluída em `LEITURAS_AUDITADAS`.
- Campos: data, usuário, perfil, ação (nome da função da rota), método, rota, status, ids, **nomes** dos
  campos enviados (nunca os valores), IP, navegador e `request_id` (também no header `X-Request-ID`).
- Consulta: `GET /api/admin/audit-logs` e tela `/logs-auditoria`, somente ADMIN (administradores e
  desenvolvedores, conforme o orientador).
- E-mails mascarados nos logs de aplicação.

## Retenção

O orientador sugeriu guardar até 500 MB. Adotamos **tempo com teto de volume**: 12 meses
(`AUDIT_LOG_RETENTION_DAYS`), e teto aproximado de 200 MB (`AUDIT_LOG_MAX_MB`) que nunca apaga registros
com menos de 6 meses (Marco Civil, art. 15). Motivos: a LGPD pede prazo definido pela finalidade; só por
tamanho o prazo fica imprevisível; e o plano gratuito do Supabase tem 500 MB para o banco inteiro.
A limpeza roda na subida do servidor e uma vez por dia. **Precisa do aval do orientador.**

## Correção encontrada no caminho

`GET /api/auth/me` falhava com `NameError: role` na master desde o PR de hierarquia de perfis. Corrigido.

## Como verificar

- `cd backend && python -m pytest tests/test_auditoria.py tests/test_lgpd.py`
- Manual: fazer login, entrar como ADMIN em `/logs-auditoria` e conferir o registro.
- 4 testes de agendamento/cronograma já falham na master e não têm relação com esta mudança.

## Pendências

- Rodar `alembic upgrade head` no deploy.
- O IP vem de `X-Forwarded-For` e pode ser forjado pelo cliente.
- Requisições que falham com muitas tentativas anônimas também são gravadas; o teto de volume limita o efeito.
