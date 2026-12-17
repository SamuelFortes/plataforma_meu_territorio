"""LGPD: aceite de termos, tabela de consentimentos e marca de exclusão

Revision ID: 20261217_0023
Revises: 20260528_0022
Create Date: 2026-12-17
"""
from __future__ import annotations
import sqlalchemy as sa
from alembic import op

revision = "20261217_0023"
down_revision = "20260528_0022"
branch_labels = None
depends_on = None


def upgrade() -> None:
    # IF NOT EXISTS: idempotente caso o create_all já tenha criado os objetos.
    op.execute(sa.text("ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS termos_versao VARCHAR(20)"))
    op.execute(sa.text("ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS termos_aceitos_em TIMESTAMP WITH TIME ZONE"))
    op.execute(sa.text("ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS excluido_em TIMESTAMP WITH TIME ZONE"))
    op.execute(sa.text("""
        CREATE TABLE IF NOT EXISTS consentimentos (
            id SERIAL NOT NULL,
            usuario_id INTEGER NOT NULL,
            tipo VARCHAR(20) NOT NULL,
            versao VARCHAR(20) NOT NULL,
            aceito BOOLEAN NOT NULL DEFAULT true,
            ip_address VARCHAR(45),
            created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
            PRIMARY KEY (id),
            FOREIGN KEY (usuario_id) REFERENCES usuarios (id)
        )
    """))
    op.execute(sa.text("CREATE INDEX IF NOT EXISTS ix_consentimentos_usuario_id ON consentimentos (usuario_id)"))


def downgrade() -> None:
    op.execute(sa.text("DROP TABLE IF EXISTS consentimentos"))
    op.execute(sa.text("ALTER TABLE usuarios DROP COLUMN IF EXISTS excluido_em"))
    op.execute(sa.text("ALTER TABLE usuarios DROP COLUMN IF EXISTS termos_aceitos_em"))
    op.execute(sa.text("ALTER TABLE usuarios DROP COLUMN IF EXISTS termos_versao"))
