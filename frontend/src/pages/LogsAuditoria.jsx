import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api';

const POR_PAGINA = 50;

// Somente leitura. O acesso é restrito a ADMIN também no backend.
const LogsAuditoria = () => {
  const [dados, setDados] = useState({ total: 0, itens: [] });
  const [filtro, setFiltro] = useState({ acao: '', usuario_id: '' });
  const [aplicado, setAplicado] = useState({ acao: '', usuario_id: '' });
  const [pagina, setPagina] = useState(0);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');

  const carregar = useCallback(async () => {
    setLoading(true);
    setErro('');
    try {
      const params = new URLSearchParams({ limit: POR_PAGINA, offset: pagina * POR_PAGINA });
      if (aplicado.acao) params.set('acao', aplicado.acao);
      if (aplicado.usuario_id) params.set('usuario_id', aplicado.usuario_id);
      setDados(await api.request(`/admin/audit-logs?${params}`, { requiresAuth: true }));
    } catch (e) {
      setErro(e.message || 'Erro ao carregar os logs.');
    } finally {
      setLoading(false);
    }
  }, [aplicado, pagina]);

  useEffect(() => { carregar(); }, [carregar]);

  const filtrar = (e) => {
    e.preventDefault();
    setPagina(0);
    setAplicado(filtro);
  };

  const paginas = Math.max(1, Math.ceil(dados.total / POR_PAGINA));
  const input = 'rounded-md border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-gray-900 dark:text-slate-100';

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-4">
      <div className="bg-white dark:bg-slate-900 shadow-md rounded-lg p-6">
        <h1 className="text-2xl font-semibold text-gray-800 dark:text-white">Logs de auditoria</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">{dados.total} registro(s)</p>
        <form onSubmit={filtrar} className="mt-4 flex flex-wrap gap-2">
          <input className={input} placeholder="Ação (ex.: LOGIN)" value={filtro.acao}
            onChange={(e) => setFiltro((f) => ({ ...f, acao: e.target.value }))} />
          <input className={input} placeholder="ID do usuário" type="number" min="1" value={filtro.usuario_id}
            onChange={(e) => setFiltro((f) => ({ ...f, usuario_id: e.target.value }))} />
          <button type="submit" className="rounded-full bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700">
            Filtrar
          </button>
        </form>
      </div>

      {erro && <p className="text-sm text-red-600">{erro}</p>}

      <div className="bg-white dark:bg-slate-900 shadow-md rounded-lg overflow-x-auto">
        <table className="min-w-full text-xs text-gray-700 dark:text-slate-300">
          <thead className="text-left uppercase text-gray-500 dark:text-slate-400">
            <tr>
              {['Data', 'Usuário', 'Ação', 'Rota', 'Status', 'Campos', 'IP'].map((h) => (
                <th key={h} className="px-3 py-2">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {dados.itens.map((l) => (
              <tr key={l.id} className="border-t border-gray-100 dark:border-slate-800">
                <td className="px-3 py-2 whitespace-nowrap">{l.data ? new Date(l.data).toLocaleString('pt-BR') : '-'}</td>
                <td className="px-3 py-2">{l.usuario_id ? `${l.usuario_nome || '?'} (#${l.usuario_id})` : 'Anônimo'}</td>
                <td className="px-3 py-2 font-medium">{l.acao}</td>
                <td className="px-3 py-2">{l.metodo} {l.rota}</td>
                <td className={`px-3 py-2 ${l.status_code >= 400 ? 'text-red-600' : ''}`}>{l.status_code}</td>
                <td className="px-3 py-2">{l.campos || '-'}</td>
                <td className="px-3 py-2">{l.ip || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && dados.itens.length === 0 && <p className="p-4 text-sm text-gray-500">Nenhum registro.</p>}
        {loading && <p className="p-4 text-sm text-gray-500">Carregando...</p>}
      </div>

      <div className="flex items-center justify-end gap-3 text-sm text-gray-600 dark:text-slate-300">
        <button type="button" disabled={pagina === 0} onClick={() => setPagina((p) => p - 1)} className="disabled:opacity-40">Anterior</button>
        <span>{pagina + 1} de {paginas}</span>
        <button type="button" disabled={pagina + 1 >= paginas} onClick={() => setPagina((p) => p + 1)} className="disabled:opacity-40">Próxima</button>
      </div>
    </div>
  );
};

export default LogsAuditoria;
