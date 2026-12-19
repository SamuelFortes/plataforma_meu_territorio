"""Hierarquia de perfis da plataforma — fonte única de verdade no backend.

Ordem (do maior para o menor acesso):
    ADMIN         Administrador (equipe de desenvolvimento) — acesso total
    GESTOR        Gerente da UBS
    PROFISSIONAL  Profissional de saúde (cargo: Médico(a), Enfermeiro(a); Recepcionista mantido por ora)
    USER          Usuário / Paciente

Um perfil acima sempre pode o que um perfil abaixo pode. Para checar acesso,
use `tem_nivel(usuario, "GESTOR")` em vez de listas como ("GESTOR", "ADMIN").
O espelho deste arquivo no frontend é `frontend/src/utils/perfis.js`.
"""

ADMIN = "ADMIN"
GESTOR = "GESTOR"
PROFISSIONAL = "PROFISSIONAL"
USER = "USER"

NIVEIS = {USER: 1, PROFISSIONAL: 2, GESTOR: 3, ADMIN: 4}

ROTULOS = {
    ADMIN: "Administrador",
    GESTOR: "Gerente",
    PROFISSIONAL: "Profissional",
    USER: "Paciente",
}

CARGO_MEDICO = "Médico(a)"
CARGO_ENFERMEIRO = "Enfermeiro(a)"
CARGO_RECEPCIONISTA = "Recepcionista"  # mantido por enquanto (decisão de 2026-12-18)
CARGO_ACS = "Agente Comunitário de Saúde"  # já existia (Gestão de Equipes); mantido por enquanto

# Cargos que um profissional pode ter. Recepcionista e ACS continuam aceitos até serem revistos.
CARGOS_PROFISSIONAIS = (CARGO_MEDICO, CARGO_ENFERMEIRO, CARGO_RECEPCIONISTA, CARGO_ACS)


def normalizar_role(role: str | None) -> str:
    r = (role or USER).strip().upper()
    return r if r in NIVEIS else USER


def _role_de(usuario_ou_role) -> str:
    if isinstance(usuario_ou_role, str) or usuario_ou_role is None:
        return normalizar_role(usuario_ou_role)
    return normalizar_role(getattr(usuario_ou_role, "role", None))


def nivel(usuario_ou_role) -> int:
    return NIVEIS[_role_de(usuario_ou_role)]


def tem_nivel(usuario_ou_role, minimo: str) -> bool:
    """True se o perfil for `minimo` ou estiver acima dele na hierarquia."""
    return nivel(usuario_ou_role) >= NIVEIS[minimo]


def eh_admin(usuario_ou_role) -> bool:
    return _role_de(usuario_ou_role) == ADMIN


def pode_atribuir_role(quem_atribui, role_alvo: str) -> bool:
    """Só se atribui perfil abaixo do próprio; apenas ADMIN cria outro ADMIN."""
    role_alvo = normalizar_role(role_alvo)
    if eh_admin(quem_atribui):
        return True
    return NIVEIS[role_alvo] < nivel(quem_atribui)


def _sem_acento(texto: str) -> str:
    import unicodedata
    return "".join(c for c in unicodedata.normalize("NFD", texto) if unicodedata.category(c) != "Mn")


def cargo_canonico(cargo: str | None) -> str | None:
    """Converte variações ("Médico", "médica", "Enfermeira"...) no nome oficial do cargo.

    Retorna None se o cargo não for um dos aceitos.
    """
    texto = _sem_acento((cargo or "").strip().lower())
    if texto.startswith("medic"):
        return CARGO_MEDICO
    if texto.startswith("enfermeir"):
        return CARGO_ENFERMEIRO
    if texto.startswith("recepcion"):
        return CARGO_RECEPCIONISTA
    if texto.startswith("agente comunit") or texto == "acs":
        return CARGO_ACS
    return None


def _cargo(usuario) -> str | None:
    return cargo_canonico(getattr(usuario, "cargo", None))


def eh_medico(usuario) -> bool:
    return _cargo(usuario) == CARGO_MEDICO


def eh_recepcionista(usuario) -> bool:
    return _cargo(usuario) == CARGO_RECEPCIONISTA


def acesso_medico(usuario) -> bool:
    """Funcionalidades exclusivas de médico: o próprio médico e quem está acima (gerente, admin)."""
    return eh_medico(usuario) or tem_nivel(usuario, GESTOR)
