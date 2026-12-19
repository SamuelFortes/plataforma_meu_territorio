import { FAQ, SUGESTOES_POR_PERFIL } from '../data/chatbotFaq';

// Palavras muito comuns que não ajudam a identificar a dúvida.
const STOPWORDS = new Set([
  'a', 'o', 'as', 'os', 'um', 'uma', 'de', 'da', 'do', 'das', 'dos', 'e', 'em', 'no', 'na', 'nos', 'nas',
  'para', 'pra', 'por', 'com', 'que', 'como', 'eu', 'meu', 'minha', 'meus', 'minhas', 'se', 'ao', 'aos',
  'onde', 'qual', 'quais', 'posso', 'pode', 'fazer', 'faco', 'quero', 'preciso', 'consigo', 'tem', 'ter',
  'ou', 'mais', 'muito', 'sobre', 'esta', 'estou', 'nao', 'sim', 'oi', 'ola', 'bom', 'dia', 'tarde', 'noite',
  'quando', 'quanto', 'algum', 'alguma', 'isso', 'aqui', 'ai', 'la', 'ja', 'so', 'voce', 'vc', 'gostaria',
]);

export const normalizar = (texto) =>
  (texto || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const tokens = (texto) => normalizar(texto).split(' ').filter((t) => t.length > 1 && !STOPWORDS.has(t));

// Distância de edição limitada, para tolerar pequenos erros de digitação ("agendr", "senah").
const quaseIgual = (a, b) => {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1 || Math.min(a.length, b.length) < 4) return false;
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j += 1) dp[0][j] = j;
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
  }
  return dp[a.length][b.length] <= 1;
};

// Quanto uma palavra digitada vale contra um termo da base:
// 3 = igual, 2 = um erro de digitação ("agendr"), 1 = mesmo radical ("agendamento" x "agendar").
const peso = (palavra, termo) => {
  if (palavra === termo) return 3;
  if (quaseIgual(palavra, termo)) return 2;
  if (palavra.length >= 5 && termo.length >= 5 && palavra.slice(0, 5) === termo.slice(0, 5)) return 1;
  return 0;
};

const normalizarPerfil = (role) => {
  const r = (role || 'USER').toUpperCase();
  return SUGESTOES_POR_PERFIL[r] ? r : 'USER';
};

export const faqDoPerfil = (role) => {
  const perfil = normalizarPerfil(role);
  return FAQ.filter((item) => item.perfis.includes(perfil));
};

export const sugestoesDoPerfil = (role) => {
  const perfil = normalizarPerfil(role);
  const porId = Object.fromEntries(FAQ.map((item) => [item.id, item]));
  return SUGESTOES_POR_PERFIL[perfil].map((id) => porId[id]).filter(Boolean);
};

const pontuar = (item, palavras) => {
  const termos = item.palavras.map(normalizar);
  return palavras.reduce((total, p) => total + Math.max(0, ...termos.map((t) => peso(p, t))), 0);
};

// Retorna { melhor, relacionadas }. "melhor" é null quando nada parecido foi encontrado.
export const buscarResposta = (pergunta, role) => {
  const palavras = [...new Set(tokens(pergunta))];
  if (palavras.length === 0) return { melhor: null, relacionadas: [] };

  const ranking = faqDoPerfil(role)
    .map((item) => ({ item, pontos: pontuar(item, palavras) }))
    .filter((r) => r.pontos > 0)
    .sort((a, b) => b.pontos - a.pontos);

  if (ranking.length === 0) return { melhor: null, relacionadas: [] };

  const [primeiro, ...resto] = ranking;
  // Empate no topo: a pergunta é ambígua, então mostramos as opções em vez de chutar.
  if (resto.length > 0 && resto[0].pontos === primeiro.pontos) {
    return { melhor: null, relacionadas: ranking.slice(0, 3).map((r) => r.item) };
  }
  return { melhor: primeiro.item, relacionadas: resto.slice(0, 2).map((r) => r.item) };
};
