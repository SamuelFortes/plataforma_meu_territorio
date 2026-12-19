// Hierarquia de perfis da plataforma — espelho de backend/app/utils/perfis.py.
//
// Ordem (do maior para o menor acesso):
//   ADMIN         Administrador (equipe de desenvolvimento) — acesso total
//   GESTOR        Gerente da UBS
//   PROFISSIONAL  Profissional de saúde (Médico(a), Enfermeiro(a); Recepcionista e ACS mantidos por ora)
//   USER          Paciente
//
// Um perfil acima sempre pode o que um perfil abaixo pode. Use temNivel(user, 'GESTOR')
// em vez de listas como ['GESTOR', 'ADMIN']. O backend continua sendo quem garante a
// permissão; aqui é só para mostrar ou esconder telas e botões.

export const ADMIN = 'ADMIN';
export const GESTOR = 'GESTOR';
export const PROFISSIONAL = 'PROFISSIONAL';
export const USER = 'USER';

export const NIVEIS = { USER: 1, PROFISSIONAL: 2, GESTOR: 3, ADMIN: 4 };

export const ROTULOS = {
  ADMIN: 'Administrador',
  GESTOR: 'Gerente',
  PROFISSIONAL: 'Profissional',
  USER: 'Paciente',
};

export const CARGO_MEDICO = 'Médico(a)';
export const CARGO_ENFERMEIRO = 'Enfermeiro(a)';
export const CARGO_RECEPCIONISTA = 'Recepcionista';
export const CARGO_ACS = 'Agente Comunitário de Saúde';

export const normalizarRole = (role) => {
  const r = String(role || USER).trim().toUpperCase();
  return NIVEIS[r] ? r : USER;
};

const roleDe = (usuarioOuRole) =>
  normalizarRole(typeof usuarioOuRole === 'string' ? usuarioOuRole : usuarioOuRole?.role);

export const nivel = (usuarioOuRole) => NIVEIS[roleDe(usuarioOuRole)];

/** true se o perfil for `minimo` ou estiver acima dele na hierarquia. */
export const temNivel = (usuarioOuRole, minimo) => nivel(usuarioOuRole) >= NIVEIS[minimo];

export const ehAdmin = (usuarioOuRole) => roleDe(usuarioOuRole) === ADMIN;

const semAcento = (texto) => String(texto || '').normalize('NFD').replace(/[̀-ͯ]/g, '');

export const cargoCanonico = (cargo) => {
  const t = semAcento(cargo).trim().toLowerCase();
  if (t.startsWith('medic')) return CARGO_MEDICO;
  if (t.startsWith('enfermeir')) return CARGO_ENFERMEIRO;
  if (t.startsWith('recepcion')) return CARGO_RECEPCIONISTA;
  if (t.startsWith('agente comunit') || t === 'acs') return CARGO_ACS;
  return null;
};

export const ehMedico = (usuario) => cargoCanonico(usuario?.cargo) === CARGO_MEDICO;
export const ehRecepcionista = (usuario) => cargoCanonico(usuario?.cargo) === CARGO_RECEPCIONISTA;

/** Funcionalidades exclusivas de médico: o médico e quem está acima (gerente, administrador). */
export const acessoMedico = (usuario) => ehMedico(usuario) || temNivel(usuario, GESTOR);

/** Nome do perfil para exibir na tela (ex.: "Gerente", "Paciente", ou o cargo do profissional). */
export const rotuloPerfil = (usuario) => {
  const role = roleDe(usuario);
  if (role === PROFISSIONAL && usuario?.cargo) return usuario.cargo;
  return ROTULOS[role];
};

export const lerUsuarioLogado = () => {
  try {
    return JSON.parse(localStorage.getItem('user'));
  } catch {
    return null;
  }
};
