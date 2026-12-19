import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ChatBubbleLeftRightIcon,
  XMarkIcon,
  PaperAirplaneIcon,
  ArrowTopRightOnSquareIcon,
} from '@heroicons/react/24/outline';
import { buscarResposta, sugestoesDoPerfil } from '../../utils/chatbotBusca';

// Telas sem usuário logado: o assistente não aparece.
const ROTAS_OCULTAS = ['/', '/login', '/register', '/auth/callback', '/esqueci-senha', '/nova-senha'];

const lerUsuario = () => {
  try {
    return JSON.parse(localStorage.getItem('user'));
  } catch {
    return null;
  }
};

const primeiroNome = (nome) => (nome || '').trim().split(' ')[0];

const mensagemInicial = (usuario) => ({
  autor: 'bot',
  texto: `Olá${usuario?.nome ? `, ${primeiroNome(usuario.nome)}` : ''}! Sou o assistente do Meu Território. ` +
    'Escolha uma das dúvidas abaixo ou escreva a sua pergunta.',
  opcoes: sugestoesDoPerfil(usuario?.role),
});

const ChatbotSuporte = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const usuario = lerUsuario();
  const [aberto, setAberto] = useState(false);
  const [texto, setTexto] = useState('');
  const [mensagens, setMensagens] = useState(() => [mensagemInicial(usuario)]);
  const fimRef = useRef(null);
  const inputRef = useRef(null);
  const role = usuario?.role;

  // Se outra pessoa fizer login no mesmo navegador, recomeça a conversa com as sugestões do novo perfil.
  useEffect(() => {
    setMensagens([mensagemInicial(lerUsuario())]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role]);

  useEffect(() => {
    if (aberto) {
      fimRef.current?.scrollIntoView({ behavior: 'smooth' });
      // No celular, focar o campo abre o teclado e esconde as sugestões.
      if (window.innerWidth >= 640) inputRef.current?.focus();
    }
  }, [mensagens, aberto]);

  useEffect(() => {
    const fecharComEsc = (e) => { if (e.key === 'Escape') setAberto(false); };
    window.addEventListener('keydown', fecharComEsc);
    return () => window.removeEventListener('keydown', fecharComEsc);
  }, []);

  if (!usuario || ROTAS_OCULTAS.includes(pathname)) return null;

  const responder = (perguntaUsuario, item) => {
    const novas = [{ autor: 'usuario', texto: perguntaUsuario }];
    if (item) {
      novas.push({ autor: 'bot', texto: item.resposta, link: item.link });
    } else {
      const { melhor, relacionadas } = buscarResposta(perguntaUsuario, usuario.role);
      if (melhor) {
        novas.push({
          autor: 'bot',
          texto: melhor.resposta,
          link: melhor.link,
          opcoes: relacionadas,
          tituloOpcoes: relacionadas.length ? 'Também pode ajudar:' : null,
        });
      } else if (relacionadas.length) {
        novas.push({ autor: 'bot', texto: 'Encontrei algumas dúvidas parecidas. Alguma delas é a sua?', opcoes: relacionadas });
      } else {
        novas.push({
          autor: 'bot',
          texto: 'Não encontrei uma resposta pronta para isso. ' +
            'Você pode enviar sua dúvida para a equipe de suporte, que responde pela própria plataforma.',
          link: { to: '/suporte-feedback', label: 'Falar com o suporte' },
          opcoes: sugestoesDoPerfil(usuario.role),
          tituloOpcoes: 'Ou veja as dúvidas mais comuns:',
        });
      }
    }
    setMensagens((atual) => [...atual, ...novas]);
  };

  const enviar = (e) => {
    e.preventDefault();
    const pergunta = texto.trim();
    if (!pergunta) return;
    setTexto('');
    responder(pergunta);
  };

  const irPara = (to) => {
    setAberto(false);
    navigate(to);
  };

  return (
    <>
      {aberto && (
        <section
          role="dialog"
          aria-label="Assistente de suporte"
          className="fixed z-40 bottom-24 right-4 left-4 sm:left-auto sm:right-6 sm:w-[380px] h-[min(560px,calc(100vh-8rem))] flex flex-col rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden"
        >
          <header className="flex items-center justify-between gap-3 px-4 py-3 bg-cyan-600 text-white">
            <div>
              <p className="font-semibold leading-tight">Assistente Meu Território</p>
              <p className="text-xs text-cyan-100">Respostas rápidas sobre a plataforma</p>
            </div>
            <button
              type="button"
              onClick={() => setAberto(false)}
              className="rounded-lg p-1.5 hover:bg-cyan-700 transition-colors"
              aria-label="Fechar assistente"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          </header>

          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-slate-50 dark:bg-slate-950">
            {mensagens.map((m, i) => (
              <div key={i} className={`flex flex-col ${m.autor === 'usuario' ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words shadow-sm ${
                    m.autor === 'usuario'
                      ? 'rounded-br-sm bg-cyan-600 text-white'
                      : 'rounded-bl-sm bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {m.texto}
                </div>

                {m.link && (
                  <button
                    type="button"
                    onClick={() => irPara(m.link.to)}
                    className="mt-1.5 inline-flex items-center gap-1.5 rounded-full border border-cyan-600 px-3 py-1 text-xs font-semibold text-cyan-700 dark:text-cyan-300 dark:border-cyan-500 hover:bg-cyan-50 dark:hover:bg-cyan-900/30 transition-colors"
                  >
                    {m.link.label}
                    <ArrowTopRightOnSquareIcon className="h-3.5 w-3.5" />
                  </button>
                )}

                {m.opcoes?.length > 0 && (
                  <div className="mt-2 flex w-full flex-col items-start gap-1.5">
                    {m.tituloOpcoes && (
                      <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{m.tituloOpcoes}</span>
                    )}
                    {m.opcoes.map((op) => (
                      <button
                        key={op.id}
                        type="button"
                        onClick={() => responder(op.pergunta, op)}
                        className="max-w-[85%] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-left text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-cyan-500 hover:text-cyan-700 dark:hover:text-cyan-300 transition-colors"
                      >
                        {op.pergunta}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <div ref={fimRef} />
          </div>

          <form onSubmit={enviar} className="flex items-center gap-2 border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-3">
            <input
              ref={inputRef}
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              maxLength={200}
              placeholder="Escreva sua dúvida..."
              aria-label="Sua dúvida"
              className="flex-1 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
            <button
              type="submit"
              disabled={!texto.trim()}
              className="rounded-xl bg-cyan-600 p-2.5 text-white hover:bg-cyan-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              aria-label="Enviar pergunta"
            >
              <PaperAirplaneIcon className="h-4 w-4" />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setAberto((v) => !v)}
        className="fixed z-40 bottom-5 right-4 sm:right-6 flex h-14 w-14 items-center justify-center rounded-full bg-cyan-600 text-white shadow-lg hover:bg-cyan-700 hover:scale-105 focus:outline-none focus:ring-4 focus:ring-cyan-300 dark:focus:ring-cyan-800 transition-all"
        aria-label={aberto ? 'Fechar assistente de suporte' : 'Abrir assistente de suporte'}
        aria-expanded={aberto}
      >
        {aberto ? <XMarkIcon className="h-7 w-7" /> : <ChatBubbleLeftRightIcon className="h-7 w-7" />}
      </button>
    </>
  );
};

export default ChatbotSuporte;
