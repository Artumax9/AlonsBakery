"""Add product_images table for multi-image galleries and backfill existing cover images.

Revision ID: 0002_product_images
Revises: 0001_phase2_schema
Create Date: 2026-12-18
"""

from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

revision: str = "0002_product_images"
down_revision: str | None = "0001_phase2_schema"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "product_images",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column(
            "product_id",
            sa.String(length=100),
            sa.ForeignKey("products.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("image_url", sa.String(length=500), nullable=False),
        sa.Column("position", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint("position >= 0", name="ck_product_images_position_non_negative"),
    )
    op.create_index("ix_product_images_product_id", "product_images", ["product_id"])

    # Backfill existing single cover images as position 0 for every product
    op.execute(
        sa.text(
            """
            INSERT INTO product_images (product_id, image_url, position, created_at)
            SELECT id, image_url, 0, created_at
            FROM products
            WHERE image_url IS NOT NULL AND image_url <> ''
            """
        )
    )


def downgrade() -> None:
    op.drop_index("ix_product_images_product_id", table_name="product_images")
    op.drop_table("product_images")
