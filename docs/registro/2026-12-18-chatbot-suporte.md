# Assistente de suporte (chatbot) com respostas prontas

- **Data:** 2026-12-18
- **Tipo:** feature
- **Status:** em andamento
- **Responsável:** Allyson Kawã
- **PR / commits:** branch `feat/perfis-e-chatbot`

## Problema

Usuários não tinham ajuda rápida dentro da plataforma: para tirar uma dúvida
simples era preciso abrir um chamado em "Suporte e Feedback" e esperar resposta.

## Solução

Botão flutuante no canto inferior direito, presente em todas as telas depois do
login (escondido em login, cadastro e recuperação de senha).

- Ao abrir, mostra **3 dúvidas sugeridas**, diferentes por perfil (paciente,
  profissional, gerente, administrador).
- O usuário pode **digitar a pergunta**. A busca compara com palavras-chave da
  base, sem diferenciar acento ou maiúscula, tolerando um erro de digitação
  ("agendr", "senah") e variações da palavra ("agendamento" x "agendar").
- Quando a pergunta é ambígua (ex.: só "senha"), mostra as opções parecidas em
  vez de chutar. Quando não encontra nada, oferece **"Falar com o suporte"**.
- Respostas podem ter um botão que leva direto para a tela certa.
- Cada perfil só vê perguntas das telas a que tem acesso.

Sem IA e sem backend: tudo roda no navegador, sem custo e sem enviar o que o
usuário digita para fora. A lista de perguntas frequentes da página "Suporte e
Feedback" passou a usar a mesma base, então existe uma fonte só.

Arquivos:
- `frontend/src/data/chatbotFaq.js`: perguntas, respostas, palavras-chave e as
  3 sugestões por perfil. **É aqui que se edita o conteúdo.**
- `frontend/src/utils/chatbotBusca.js`: busca e pontuação.
- `frontend/src/components/ui/ChatbotSuporte.jsx`: botão e janela de chat.

## Como verificar

1. Entrar na plataforma: o botão aparece no canto inferior direito.
2. Abrir: aparecem a saudação e 3 sugestões do seu perfil.
3. Digitar "como faço pra agendr consulta": responde sobre agendamento, com
   botão para a tela de Marcação de Serviços.
4. Digitar "senha": oferece "Esqueci minha senha" e "Alterar senha".
5. Digitar algo fora do assunto: oferece "Falar com o suporte".

Testado em 2026-12-18 com 19 perguntas de exemplo (todas com a resposta
esperada) e com prints no Edge em tela de computador e de celular.

## Como testar localmente

O script `backend/scripts/creates/seed_local_teste.py` cria um banco SQLite
local com uma UBS e um usuário de cada perfil (instruções e senha de teste no
próprio arquivo). Ele se recusa a rodar fora de SQLite, para não tocar a
produção. As migrações do Alembic não criam o banco do zero (a primeira já
espera a tabela `ubs`), então o banco local é criado a partir dos models.

Testado pelo Allyson no navegador em 2026-12-19 com backend e frontend locais.

## Pendências

- As 3 sugestões são fixas por perfil. Para mostrar as dúvidas **realmente**
  mais frequentes, falta registrar os cliques no backend (etapa futura).
- O lint do frontend não roda: o projeto usa ESLint 9 sem `eslint.config.js`
  (problema anterior a esta mudança).
