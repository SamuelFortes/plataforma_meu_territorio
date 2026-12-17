import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useNotifications } from '../components/ui/Notifications';
import { TERMOS_VERSAO } from '../utils/lgpd';

// Exibida para quem ainda não aceitou a versão vigente (contas antigas, login Google, textos atualizados).
const AceiteTermos = () => {
  const { notify } = useNotifications();
  const navigate = useNavigate();
  const [aceito, setAceito] = useState(false);
  const [saving, setSaving] = useState(false);
  const raw = localStorage.getItem('user');
  const user = raw ? JSON.parse(raw) : null;

  if (!user) return <Navigate to="/login" replace />;
  if (!user.termos_pendentes) return <Navigate to="/dashboard" replace />;

  const confirmar = async () => {
    try {
      setSaving(true);
      await api.request('/auth/consentimento', {
        method: 'POST',
        requiresAuth: true,
        body: { aceite_termos: true },
      });
      localStorage.setItem('user', JSON.stringify({ ...user, termos_pendentes: false }));
      navigate('/dashboard', { replace: true });
    } catch (e) {
      notify({ type: 'error', message: e.message || 'Não foi possível registrar o aceite.' });
    } finally {
      setSaving(false);
    }
  };

  const recusar = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-950 px-4">
      <div className="w-full max-w-md rounded-lg bg-white dark:bg-slate-900 p-8 shadow-md space-y-5">
        <h1 className="text-xl font-semibold text-gray-900 dark:text-white">Termos e Privacidade</h1>
        <p className="text-sm text-gray-600 dark:text-slate-300">
          Para continuar usando o MeuTerritório, leia e aceite os Termos de Uso e a Política de Privacidade
          (versão {TERMOS_VERSAO}).
        </p>
        <label className="flex items-start gap-2 text-sm text-gray-700 dark:text-slate-300">
          <input type="checkbox" className="mt-1" checked={aceito} onChange={(e) => setAceito(e.target.checked)} />
          <span>
            Li e aceito os <Link to="/termos" target="_blank" className="text-cyan-600 underline">Termos de Uso</Link> e
            a <Link to="/privacidade" target="_blank" className="text-cyan-600 underline">Política de Privacidade</Link>.
          </span>
        </label>
        <div className="flex justify-between gap-3">
          <button type="button" onClick={recusar} className="rounded-full px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 dark:text-slate-300 dark:hover:bg-slate-800">
            Recusar e sair
          </button>
          <button
            type="button"
            disabled={!aceito || saving}
            onClick={confirmar}
            className="rounded-full bg-blue-600 px-5 py-2 text-sm font-semibold text-white shadow hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? 'Salvando...' : 'Continuar'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AceiteTermos;
