# Hierarquia de perfis: Administrador > Gerente > Profissional > Paciente

- **Data:** 2026-12-19
- **Tipo:** feature
- **Status:** em andamento
- **Responsável:** Allyson Kawã
- **PR / commits:** branch `feat/perfis-hierarquia`

## Problema

Os quatro perfis já existiam (`ADMIN`, `GESTOR`, `PROFISSIONAL`, `USER`), mas
sem hierarquia: cada tela e rota tinha a própria lista de quem podia o quê
(cerca de 140 checagens em 25 arquivos), com inconsistências:

- o administrador não conseguia gerenciar a agenda nem as mensagens de suporte;
- o gerente podia promover outra pessoa a gerente ao aprovar uma solicitação;
- o cargo do profissional era texto livre (qualquer nome era aceito).

## Solução

Hierarquia única, definida em um lugar no backend e espelhada no frontend:

| Nível | Código | Nome na tela | Quem é |
|---|---|---|---|
| 4 | `ADMIN` | Administrador | equipe de desenvolvimento, acesso total |
| 3 | `GESTOR` | Gerente | gerente da UBS |
| 2 | `PROFISSIONAL` | Profissional (cargo) | Médico(a), Enfermeiro(a) |
| 1 | `USER` | Paciente | usuário comum |

- `backend/app/utils/perfis.py` e `frontend/src/utils/perfis.js`: níveis,
  nomes, cargos e funções (`tem_nivel` / `temNivel`). Um perfil acima sempre
  pode o que um perfil abaixo pode.
- Os códigos internos **não mudaram** (sem migração de dados); só os nomes na
  tela ("Gestor" → "Gerente", "Usuário" → "Paciente").
- Só se atribui perfil **abaixo do próprio**: o gerente aprova profissionais,
  apenas o administrador cria gerentes e administradores.
- Cargos aceitos: Médico(a) e Enfermeiro(a). **Recepcionista** e **Agente
  Comunitário de Saúde** continuam aceitos por enquanto (já eram usados na
  agenda e na Gestão de Equipes). Variações como "médica" e "enfermeira" são
  gravadas com o nome oficial. Dados já existentes no banco não foram alterados.
- Base pronta, mas **não usada por enquanto**, para funcionalidades exclusivas
  de médico: `get_current_medico_user` (backend) e `acessoMedico` (frontend).
  Médico, gerente e administrador acessam; enfermeiro e paciente não. Em
  2026-12-19 ficou decidido que não há, por ora, nada exclusivo de médico.

## Como verificar

- `pytest tests/test_perfis.py` (40 testes da hierarquia e dos cargos).
- Suíte completa: 102 passam; 4 falhas **anteriores** a esta mudança
  (`test_acs_can_view_agenda`, `test_agenda_filters_outside_range`,
  `test_list_bloqueios_by_profissional_id`, `test_cronograma_blocked_for_user`),
  confirmadas rodando os testes no `master` original.
- 24 checagens de permissão pela API com um usuário de cada perfil (banco local
  criado por `scripts/creates/seed_local_teste.py`), todas como esperado.
- Login pela tela com os 5 perfis: menu, Configurações e Painel Administrativo
  mostram os novos nomes; rotas restritas redirecionam para o Dashboard.

## Pendências

- Decidir o futuro dos cargos Recepcionista e Agente Comunitário de Saúde.
- Corrigir os 4 testes antigos que já falhavam.
