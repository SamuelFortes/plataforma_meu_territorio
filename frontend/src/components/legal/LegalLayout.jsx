import { Link } from 'react-router-dom';

const LegalLayout = ({ titulo, children }) => (
  <div className="min-h-screen bg-gray-50 dark:bg-slate-950 px-4 py-10">
    <article className="mx-auto max-w-3xl rounded-lg bg-white dark:bg-slate-900 p-6 sm:p-10 shadow-md text-sm leading-relaxed text-gray-700 dark:text-slate-300 space-y-4">
      <Link to="/login" className="text-xs font-semibold text-cyan-600 hover:text-cyan-500">← Voltar</Link>
      <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">{titulo}</h1>
      {children}
    </article>
  </div>
);

export const H2 = ({ children }) => (
  <h2 className="pt-2 text-base font-semibold text-gray-900 dark:text-white">{children}</h2>
);

export default LegalLayout;
