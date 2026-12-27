"""Rastreabilidade: tabela audit_logs

Revision ID: 20261227_0024
Revises: 20261217_0023
Create Date: 2026-12-27
"""
from __future__ import annotations
import sqlalchemy as sa
from alembic import op

revision = "20261227_0024"
down_revision = "20261217_0023"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute(sa.text("""
        CREATE TABLE IF NOT EXISTS audit_logs (
            id SERIAL NOT NULL,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
            usuario_id INTEGER,
            role VARCHAR(20),
            acao VARCHAR(80) NOT NULL,
            metodo VARCHAR(8) NOT NULL,
            rota VARCHAR(200) NOT NULL,
            status_code INTEGER NOT NULL,
            entidade_ids VARCHAR(200),
            campos TEXT,
            ip_address VARCHAR(45),
            user_agent VARCHAR(255),
            request_id VARCHAR(36) NOT NULL,
            PRIMARY KEY (id)
        )
    """))
    for coluna in ("created_at", "usuario_id", "acao"):
        op.execute(sa.text(f"CREATE INDEX IF NOT EXISTS ix_audit_logs_{coluna} ON audit_logs ({coluna})"))


def downgrade() -> None:
    op.execute(sa.text("DROP TABLE IF EXISTS audit_logs"))
