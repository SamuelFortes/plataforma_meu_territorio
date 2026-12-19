// Base de perguntas e respostas do assistente de suporte (botão flutuante).
//
// Para adicionar uma pergunta, inclua um objeto em FAQ:
// - id: identificador único, sem espaço
// - pergunta: como aparece para o usuário
// - palavras: termos que o usuário pode digitar (sem acento, minúsculas)
// - resposta: texto da resposta (pode ter quebras de linha com \n)
// - link (opcional): { to: '/rota', label: 'Texto do botão' }
// - perfis: quem pode ver esta pergunta. Use TODOS para qualquer perfil logado.
//
// As 3 dúvidas sugeridas ao abrir o chat ficam em SUGESTOES_POR_PERFIL.

const TODOS = ['USER', 'PROFISSIONAL', 'GESTOR', 'ADMIN'];
const EQUIPE = ['PROFISSIONAL', 'GESTOR', 'ADMIN'];
const GESTAO = ['GESTOR', 'ADMIN'];

export const FAQ = [
  {
    id: 'agendar-consulta',
    pergunta: 'Como agendar uma consulta?',
    palavras: ['agendar', 'agendamento', 'consulta', 'marcar', 'marcacao', 'horario', 'atendimento', 'servico'],
    resposta:
      'No Dashboard, abra "Marcação de Serviços" e clique em "Agendar Consulta". ' +
      'Escolha o serviço, a data e o horário disponíveis e confirme. ' +
      'O agendamento aparece em "Seu Histórico de Consultas".',
    link: { to: '/agendamento', label: 'Ir para Marcação de Serviços' },
    perfis: TODOS,
  },
  {
    id: 'cancelar-consulta',
    pergunta: 'Como cancelar um agendamento?',
    palavras: ['cancelar', 'cancelamento', 'desmarcar', 'remarcar', 'consulta', 'agendamento'],
    resposta:
      'Em "Marcação de Serviços", procure a consulta em "Seu Histórico de Consultas" ' +
      'e clique em "Cancelar". Se quiser outro horário, cancele e faça um novo agendamento.',
    link: { to: '/agendamento', label: 'Ver meus agendamentos' },
    perfis: TODOS,
  },
  {
    id: 'esqueci-senha',
    pergunta: 'Esqueci minha senha. E agora?',
    palavras: ['esqueci', 'senha', 'recuperar', 'redefinir', 'acesso', 'entrar', 'login', 'bloqueado'],
    resposta:
      'Na tela de login, clique em "Esqueci minha senha" e informe seu e-mail. ' +
      'Você vai receber um link para criar uma nova senha. ' +
      'Se não encontrar o e-mail, confira a caixa de spam.',
    perfis: TODOS,
  },
  {
    id: 'alterar-senha',
    pergunta: 'Como alterar minha senha?',
    palavras: ['alterar', 'altero', 'trocar', 'troco', 'mudar', 'mudo', 'modificar', 'senha', 'nova', 'configuracoes', 'conta'],
    resposta:
      'Clique no seu nome no canto superior direito e abra "Configurações". ' +
      'Em "Alterar senha", informe a senha atual e a nova senha duas vezes. ' +
      'Se você só entra com o Google e nunca criou uma senha, deixe a senha atual em branco.',
    link: { to: '/configuracoes', label: 'Abrir Configurações' },
    perfis: TODOS,
  },
  {
    id: 'login-google',
    pergunta: 'Posso entrar com minha conta Google?',
    palavras: ['google', 'gmail', 'entrar', 'login', 'conta'],
    resposta:
      'Sim. Na tela de login, clique em "Entrar com Google" e escolha sua conta. ' +
      'Se for o primeiro acesso, sua conta é criada automaticamente com o e-mail do Google.',
    perfis: TODOS,
  },
  {
    id: 'materiais',
    pergunta: 'Onde encontro materiais educativos?',
    palavras: ['material', 'materiais', 'educativo', 'cartilha', 'arquivo', 'documento', 'baixar', 'baixo', 'download', 'video'],
    resposta:
      'No Dashboard, abra "Materiais Educativos". Lá ficam os conteúdos publicados pela sua UBS, ' +
      'que você pode abrir ou baixar.',
    link: { to: '/materiais-educativos', label: 'Ver Materiais Educativos' },
    perfis: TODOS,
  },
  {
    id: 'cronograma',
    pergunta: 'Como vejo o cronograma de atividades da UBS?',
    palavras: ['cronograma', 'calendario', 'atividade', 'atividades', 'evento', 'campanha', 'vacinacao', 'data'],
    resposta:
      'No Dashboard, abra "Cronograma e Calendário" para ver as atividades e eventos programados pela UBS.',
    link: { to: '/cronograma', label: 'Abrir Cronograma' },
    perfis: TODOS,
  },
  {
    id: 'relatorios',
    pergunta: 'O que são os Relatórios Situacionais?',
    palavras: ['relatorio', 'relatorios', 'situacional', 'diagnostico', 'pdf', 'grafico', 'indicadores', 'dados'],
    resposta:
      'São os relatórios com o diagnóstico da UBS e do território: indicadores, gráficos e ' +
      'problemas identificados. Abra "Relatórios Situacionais" no Dashboard para consultar ' +
      'e, quando disponível, gerar o PDF.',
    link: { to: '/relatorios-situacionais', label: 'Abrir Relatórios' },
    perfis: TODOS,
  },
  {
    id: 'acesso-profissional',
    pergunta: 'Sou profissional de saúde. Como peço acesso?',
    palavras: ['profissional', 'acesso', 'solicitar', 'solicitacao', 'medico', 'enfermeiro', 'enfermeira', 'registro', 'coren', 'crm', 'cargo'],
    resposta:
      'Clique no seu nome no canto superior direito e escolha "Solicitar acesso profissional". ' +
      'Informe seu cargo e o número do registro profissional. ' +
      'O gerente da UBS analisa o pedido e, quando aprovado, seu acesso muda automaticamente.',
    perfis: ['USER'],
  },
  {
    id: 'falar-suporte',
    pergunta: 'Como falo com a equipe de suporte?',
    palavras: ['suporte', 'ajuda', 'falar', 'atendente', 'contato', 'problema', 'erro', 'bug', 'reclamacao', 'sugestao', 'feedback'],
    resposta:
      'Abra "Suporte e Feedback" e clique para enviar uma nova mensagem. ' +
      'Escolha o assunto (Dúvida, Sugestão ou Problema Técnico) e descreva o que aconteceu. ' +
      'Você acompanha a resposta da equipe na mesma tela.',
    link: { to: '/suporte-feedback', label: 'Abrir Suporte e Feedback' },
    perfis: TODOS,
  },
  {
    id: 'tempo-resposta',
    pergunta: 'Quanto tempo leva para meu chamado ser respondido?',
    palavras: ['demora', 'demorando', 'prazo', 'resposta', 'chamado', 'respondido', 'responderam'],
    resposta:
      'A equipe procura responder em até 24 horas em dias úteis. ' +
      'Você acompanha a resposta em "Suporte e Feedback".',
    link: { to: '/suporte-feedback', label: 'Ver meus chamados' },
    perfis: TODOS,
  },
  {
    id: 'reabrir-chamado',
    pergunta: 'Posso reabrir um chamado encerrado?',
    palavras: ['reabrir', 'encerrado', 'fechado', 'chamado', 'continuar'],
    resposta:
      'Sim. Em "Suporte e Feedback", abra o chamado encerrado e clique em "Reabrir chamado". ' +
      'O chat volta a aceitar mensagens.',
    link: { to: '/suporte-feedback', label: 'Abrir Suporte e Feedback' },
    perfis: TODOS,
  },
  {
    id: 'mapa-problemas',
    pergunta: 'Como registro um problema no território?',
    palavras: ['mapa', 'problema', 'problemas', 'intervencao', 'intervencoes', 'registrar', 'territorio', 'bairro'],
    resposta:
      'Abra "Relatórios Situacionais" e clique em "Mapa de Problemas e Intervenções". ' +
      'Lá você registra e acompanha os problemas da UBS e do território.',
    link: { to: '/mapa-problemas-intervencoes', label: 'Abrir Mapa de Problemas' },
    perfis: TODOS,
  },
  {
    id: 'tema-escuro',
    pergunta: 'Como ativo o modo escuro?',
    palavras: ['escuro', 'claro', 'tema', 'modo', 'noturno', 'cor', 'dark'],
    resposta: 'Clique no ícone de lua (ou sol) na barra superior para alternar entre o modo claro e o escuro.',
    perfis: TODOS,
  },
  {
    id: 'gestao-equipes',
    pergunta: 'Onde gerencio equipes e microáreas?',
    palavras: ['equipe', 'equipes', 'microarea', 'microareas', 'acs', 'agente', 'territorio', 'area'],
    resposta:
      'Abra "Relatórios Situacionais" no Dashboard e clique em "Gestão de Equipes e Microáreas". ' +
      'Lá você cadastra as equipes, as microáreas do território e os agentes responsáveis.',
    link: { to: '/gestao-equipes', label: 'Abrir Gestão de Equipes' },
    perfis: EQUIPE,
  },
  {
    id: 'agenda-profissional',
    pergunta: 'Como gerencio a agenda e bloqueio horários?',
    palavras: ['agenda', 'bloquear', 'bloqueio', 'horario', 'horarios', 'folga', 'ferias', 'indisponivel'],
    resposta:
      'Em "Marcação de Serviços", use o calendário para ver os agendamentos. ' +
      'Para impedir marcações em um dia ou horário, use "Gerenciar Bloqueios de Agenda".',
    link: { to: '/agendamento', label: 'Abrir agenda' },
    perfis: EQUIPE,
  },
  {
    id: 'publicar-material',
    pergunta: 'Como publico um material educativo?',
    palavras: ['publicar', 'enviar', 'upload', 'subir', 'material', 'materiais', 'arquivo', 'cartilha'],
    resposta:
      'Em "Materiais Educativos", use a opção de novo material, preencha o título e anexe o arquivo. ' +
      'Ele fica disponível para os usuários da sua UBS.',
    link: { to: '/materiais-educativos', label: 'Abrir Materiais Educativos' },
    perfis: EQUIPE,
  },
  {
    id: 'aprovar-solicitacoes',
    pergunta: 'Como aprovo pedidos de acesso profissional?',
    palavras: ['aprovar', 'aprovacao', 'solicitacoes', 'solicitacao', 'pedido', 'pedidos', 'profissional', 'recusar', 'rejeitar'],
    resposta:
      'Clique no seu nome no canto superior direito e abra "Solicitações". ' +
      'Confira o cargo e o registro profissional de cada pedido e aprove ou recuse.',
    link: { to: '/solicitacoes', label: 'Abrir Solicitações' },
    perfis: GESTAO,
  },
  {
    id: 'responder-mensagens',
    pergunta: 'Como respondo as mensagens de suporte dos usuários?',
    palavras: ['mensagens', 'mensagem', 'responder', 'resposta', 'chamado', 'chamados', 'feedback', 'suporte'],
    resposta:
      'Abra "Mensagens" na barra superior. Lá aparecem as mensagens enviadas pelos usuários; ' +
      'abra uma conversa para responder e altere o status quando resolver.',
    link: { to: '/gerenciar-mensagens', label: 'Abrir Mensagens' },
    perfis: GESTAO,
  },
  {
    id: 'cargos',
    pergunta: 'Como cadastro os cargos da equipe?',
    palavras: ['cargo', 'cargos', 'funcao', 'cadastrar', 'enfermeiro', 'medico'],
    resposta: 'Clique no seu nome no canto superior direito e abra "Cargos" para ver e cadastrar os cargos.',
    link: { to: '/gerenciar-cargos', label: 'Abrir Cargos' },
    perfis: GESTAO,
  },
  {
    id: 'dados-ubs',
    pergunta: 'Como altero os dados da UBS?',
    palavras: ['ubs', 'unidade', 'dados', 'endereco', 'configurar', 'cadastro', 'editar'],
    resposta: 'Clique no seu nome no canto superior direito e abra o gerenciamento da UBS para editar os dados da unidade.',
    link: { to: '/gerenciar-ubs', label: 'Gerenciar UBS' },
    perfis: GESTAO,
  },
  {
    id: 'redefinir-senha-usuario',
    pergunta: 'Um usuário esqueceu a senha. Posso redefinir?',
    palavras: ['redefinir', 'resetar', 'senha', 'usuario', 'paciente', 'esqueceu'],
    resposta:
      'Sim. Use o botão abaixo para abrir a tela "Redefinir senha" e gerar uma nova senha para o usuário. ' +
      'Oriente a pessoa a trocá-la no primeiro acesso, em Configurações.',
    link: { to: '/redefinir-senha', label: 'Abrir Redefinir senha' },
    perfis: GESTAO,
  },
  {
    id: 'painel-admin',
    pergunta: 'Como altero o perfil de um usuário?',
    palavras: ['perfil', 'role', 'papel', 'permissao', 'promover', 'admin', 'administrador', 'usuarios'],
    resposta: 'No "Painel Administrativo", localize o usuário e altere o perfil dele.',
    link: { to: '/admin', label: 'Abrir Painel Administrativo' },
    perfis: ['ADMIN'],
  },
];

// As 3 dúvidas mostradas ao abrir o chat, por perfil (ids da lista acima).
export const SUGESTOES_POR_PERFIL = {
  USER: ['agendar-consulta', 'esqueci-senha', 'acesso-profissional'],
  PROFISSIONAL: ['agenda-profissional', 'publicar-material', 'gestao-equipes'],
  GESTOR: ['aprovar-solicitacoes', 'responder-mensagens', 'gestao-equipes'],
  ADMIN: ['painel-admin', 'aprovar-solicitacoes', 'responder-mensagens'],
};
