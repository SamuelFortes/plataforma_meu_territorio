# LGPD: termos, consentimento, política de privacidade e exclusão de conta

- **Data:** 2026-12-17
- **Tipo:** feature
- **Status:** em andamento
- **Responsável:** Jeovando Júnior
- **PR / commits:** branch `feat/lgpd-termos-privacidade-exclusao` (link do PR após abrir)

## Problema

A plataforma coleta dados pessoais (nome, e-mail, CPF, IP de login, dados de agendamento) sem
termos de uso, política de privacidade, registro de consentimento nem forma de o titular
exportar ou excluir seus dados (LGPD, arts. 8º e 18).

## Causa

Funcionalidade nunca implementada.

## Solução

- **Consentimento:** cadastro exige `aceite_termos=true`. Cada aceite grava 2 linhas em
  `consentimentos` (TERMOS e PRIVACIDADE) com versão, data e IP. `usuarios.termos_versao` guarda a
  última versão aceita. Contas antigas e novas contas Google ficam com `termos_pendentes=true` e são
  levadas à tela `/aceite-termos` no próximo login. Mudou o texto? Incremente a versão em
  `backend/app/utils/lgpd.py` **e** `frontend/src/utils/lgpd.js`.
- **Páginas públicas:** `/termos` e `/privacidade` (rascunhos, ver pendências).
- **Exportação:** `GET /api/auth/me/dados` (JSON). Botão em Configurações → Privacidade e dados.
- **Exclusão:** `POST /api/auth/me/excluir` (confirmação "EXCLUIR" + senha para quem tem senha).
  É **anonimização**, não DELETE: dezenas de FKs apontam para `usuarios`. Remove nome, e-mail, CPF,
  senha e cargo; apaga chat de suporte e solicitação profissional; desativa vínculos profissionais.
  Bloqueia ADMIN e quem é dono de UBS (precisa transferir antes). Erros de confirmação usam 403, não
  401, porque o frontend desloga em 401.
- Migração Alembic `20261217_0023`.
- Alternativa descartada: exclusão física (quebraria agendamentos e relatórios de terceiros).

## Como verificar

- `cd backend && python -m pytest tests/test_lgpd.py` (7 testes).
- Manual: criar conta sem marcar o checkbox (deve bloquear); entrar com conta antiga (vai a
  `/aceite-termos`); baixar os dados; excluir a conta e tentar logar de novo (deve falhar).
- `tests/test_agendamento.py` (3) e `tests/test_materiais_cronograma.py` (1) já falhavam na master
  antes desta mudança; não têm relação com ela.

## Pendências

- Preencher `LGPD_CONFIG` (controlador, encarregado/DPO, e-mail) em `frontend/src/utils/lgpd.js` e
  os trechos `[CONFIRMAR]` de `Privacidade.jsx` (bases legais, retenção, provedor de e-mail).
- Revisão jurídica dos textos antes de publicar.
- Rodar `alembic upgrade head` no deploy.
- Decidir retenção de `login_attempts` (e-mail e IP): hoje são mantidos após a exclusão, apoiados no
  Marco Civil (6 meses). Agendamentos (inclusive o campo livre `observacoes`) também são mantidos,
  anonimizados pelo vínculo.
- Sessões já abertas antes do deploy não têm `termos_pendentes` no navegador; o aceite é pedido no
  próximo login.
- Mensagens que o usuário escreveu em chats de outras pessoas permanecem, sem identificação.
