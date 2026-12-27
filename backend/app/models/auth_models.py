from sqlalchemy import Column, String, Integer, Boolean, DateTime, ForeignKey, func, Text
from app.database import Base

class Usuario(Base):
    __tablename__ = "usuarios"

    id = Column(Integer, primary_key=True, autoincrement=True, nullable= False)
    nome = Column(String(100), nullable=False)
    email = Column(String(200), nullable=False, unique=True)
    senha = Column(String(255), nullable=False)
    cpf = Column(String(14), nullable=True, unique=True)
    # USER | PROFISSIONAL | GESTOR
    role = Column(String(20), nullable=False, default="USER")
    cargo = Column(String(100), nullable=True)
    welcome_email_sent = Column(Boolean, default=False, nullable=True)
    ativo = Column(Boolean, default=True, nullable=False)
    tentativas_login = Column(Integer, default=0, nullable=False)
    bloqueado_ate = Column(DateTime(timezone=True), nullable=True)
    active_ubs_id = Column(Integer, ForeignKey("ubs.id", ondelete="SET NULL"), nullable=True)
    # LGPD: versão e data do último aceite dos Termos e da Política de Privacidade
    termos_versao = Column(String(20), nullable=True)
    termos_aceitos_em = Column(DateTime(timezone=True), nullable=True)
    # LGPD: preenchido quando a conta é anonimizada a pedido do titular
    excluido_em = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class ProfissionalUbs(Base):
    __tablename__ = "profissionais"

    id = Column(Integer, primary_key=True, autoincrement=True)
    usuario_id = Column(Integer, ForeignKey("usuarios.id"), nullable=False)
    cargo = Column(String(100), nullable=False)
    registro_professional = Column(String(50), unique=True, nullable=False)
    ativo = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class LoginAttempt(Base):
    __tablename__ = "login_attempts"

    id = Column(Integer, primary_key=True, autoincrement=True)
    email = Column(String(200), nullable=False)
    ip_address = Column(String(45), nullable=True)
    sucesso = Column(Boolean, nullable=False)
    motivo = Column(String(255), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class Cargo(Base):
    __tablename__ = "cargos"

    id = Column(Integer, primary_key=True, autoincrement=True)
    nome = Column(String(255), nullable=False, unique=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class ProfessionalRequest(Base):
    __tablename__ = "professional_requests"

    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("usuarios.id"), nullable=False, unique=True)
    cargo = Column(String(100), nullable=False)
    registro_profissional = Column(String(50), nullable=False, unique=True)
    status = Column(String(20), nullable=False, default="PENDING")  # PENDING | APPROVED | REJECTED
    rejection_reason = Column(String(255), nullable=True)
    submitted_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    reviewed_at = Column(DateTime(timezone=True), nullable=True)
    reviewed_by_user_id = Column(Integer, ForeignKey("usuarios.id"), nullable=True)


class Consentimento(Base):
    """Histórico de aceites/revogações (prova do consentimento — LGPD art. 8º, §2º)."""
    __tablename__ = "consentimentos"

    id = Column(Integer, primary_key=True, autoincrement=True)
    usuario_id = Column(Integer, ForeignKey("usuarios.id"), nullable=False, index=True)
    tipo = Column(String(20), nullable=False)  # TERMOS | PRIVACIDADE
    versao = Column(String(20), nullable=False)
    aceito = Column(Boolean, nullable=False, default=True)
    ip_address = Column(String(45), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class AuditLog(Base):
    """Registro de operações (rastreabilidade). Somente inserção: não há rota de edição/exclusão."""
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, autoincrement=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), index=True)
    # Sem FK: o registro precisa sobreviver a qualquer mudança no usuário.
    usuario_id = Column(Integer, nullable=True, index=True)
    role = Column(String(20), nullable=True)
    acao = Column(String(80), nullable=False, index=True)
    metodo = Column(String(8), nullable=False)
    rota = Column(String(200), nullable=False)
    status_code = Column(Integer, nullable=False)
    entidade_ids = Column(String(200), nullable=True)
    campos = Column(Text, nullable=True)  # nomes dos campos enviados, nunca os valores
    ip_address = Column(String(45), nullable=True)
    user_agent = Column(String(255), nullable=True)
    request_id = Column(String(36), nullable=False)
