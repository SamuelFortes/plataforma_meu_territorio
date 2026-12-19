"""Testes da hierarquia de perfis (app/utils/perfis.py)."""
from types import SimpleNamespace

import pytest

from app.utils.perfis import (
    ADMIN, GESTOR, PROFISSIONAL, USER,
    CARGO_ACS, CARGO_ENFERMEIRO, CARGO_MEDICO, CARGO_RECEPCIONISTA,
    acesso_medico, cargo_canonico, eh_medico, nivel, normalizar_role, pode_atribuir_role, tem_nivel,
)


def usuario(role, cargo=None):
    return SimpleNamespace(role=role, cargo=cargo)


def test_ordem_da_hierarquia():
    assert nivel(ADMIN) > nivel(GESTOR) > nivel(PROFISSIONAL) > nivel(USER)


@pytest.mark.parametrize("role,minimo,esperado", [
    (ADMIN, ADMIN, True), (ADMIN, GESTOR, True), (ADMIN, PROFISSIONAL, True), (ADMIN, USER, True),
    (GESTOR, ADMIN, False), (GESTOR, GESTOR, True), (GESTOR, PROFISSIONAL, True),
    (PROFISSIONAL, GESTOR, False), (PROFISSIONAL, PROFISSIONAL, True), (PROFISSIONAL, USER, True),
    (USER, PROFISSIONAL, False), (USER, USER, True),
])
def test_tem_nivel(role, minimo, esperado):
    assert tem_nivel(role, minimo) is esperado
    assert tem_nivel(usuario(role), minimo) is esperado


@pytest.mark.parametrize("valor", [None, "", "qualquer", "superuser"])
def test_role_desconhecido_vira_paciente(valor):
    assert normalizar_role(valor) == USER
    assert not tem_nivel(valor, PROFISSIONAL)


def test_role_aceita_minusculas_e_espacos():
    assert normalizar_role(" gestor ") == GESTOR


@pytest.mark.parametrize("quem,alvo,esperado", [
    (ADMIN, ADMIN, True), (ADMIN, GESTOR, True), (ADMIN, USER, True),
    (GESTOR, ADMIN, False), (GESTOR, GESTOR, False), (GESTOR, PROFISSIONAL, True), (GESTOR, USER, True),
    (PROFISSIONAL, PROFISSIONAL, False), (PROFISSIONAL, USER, True),
])
def test_so_atribui_perfil_abaixo_do_proprio(quem, alvo, esperado):
    assert pode_atribuir_role(usuario(quem), alvo) is esperado


@pytest.mark.parametrize("entrada,esperado", [
    ("Médico(a)", CARGO_MEDICO), ("medico", CARGO_MEDICO), ("Médica", CARGO_MEDICO), ("MÉDICO", CARGO_MEDICO),
    ("Enfermeiro(a)", CARGO_ENFERMEIRO), ("enfermeira", CARGO_ENFERMEIRO),
    ("Recepcionista", CARGO_RECEPCIONISTA),
    ("Agente Comunitário de Saúde", CARGO_ACS), ("ACS", CARGO_ACS),
    ("Dentista", None), ("", None), (None, None),
])
def test_cargo_canonico(entrada, esperado):
    assert cargo_canonico(entrada) == esperado


def test_acesso_exclusivo_de_medico():
    assert eh_medico(usuario(PROFISSIONAL, "Médico"))
    assert acesso_medico(usuario(PROFISSIONAL, "Médico(a)"))
    assert not acesso_medico(usuario(PROFISSIONAL, "Enfermeiro(a)"))
    assert not acesso_medico(usuario(USER))
    # Quem está acima do profissional também acessa
    assert acesso_medico(usuario(GESTOR))
    assert acesso_medico(usuario(ADMIN))
