# LGPD: termos, consentimento, política de privacidade e exclusão de conta

- **Data:** 2026-12-17
- **Tipo:** feature
- **Status:** em andamento
- **Responsável:** Jeovando Júnior
- **PR / commits:** branch `feat/lgpd-e-logs-auditoria` (link do PR após abrir)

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

## Definições dos orientadores (dezembro/2026)

- Controlador e encarregado: Prof. Dr. Fernando Lopes e Silva Júnior (fernando.lopes@ufdpar.edu.br).
- Modelo de referência: Política de Proteção de Dados da UFDPar (Resolução CONSUNI nº 100/2024).
- CPF mantido como está.
- Agendamentos (datas, especialidade) não são considerados sensíveis pela equipe.
- Hospedagem no Render por enquanto. **Deve sair do Render antes de qualquer interação com dados das UBS.**
- Menores de idade e Comitê de Ética: fora do escopo por enquanto (não perguntado).
- Sem convênio com prefeitura/UBS até o momento.

## Pendências

- **Reconfirmar o controlador:** o art. 3º, XI, da Resolução 100/2024 diz que o controlador, no contexto
  daquela política, é a UFDPar, e não uma pessoa. O texto publicado segue a definição do orientador.
- **Reconfirmar dados sensíveis:** pelo art. 5º, II, da LGPD (e art. 3º, II, da resolução), dado referente à
  saúde é sensível; especialidade e observações de atendimento podem se enquadrar. A política inclui a
  ressalva do art. 11, II, "f".
- Avaliar o Relatório de Impacto (RIPD), art. 39 da resolução.
- Avaliar o art. 36 da resolução (transferência internacional só para países com proteção adequada).
- Confirmar que o envio de e-mail em produção é mesmo o Brevo (a política diz que sim).
- Revisão dos textos pelos orientadores antes do deploy.
- Rodar `alembic upgrade head` no deploy.
- Sessões já abertas antes do deploy só veem o aceite no próximo login.
- Mensagens escritas em chats de outras pessoas permanecem, sem identificação.
