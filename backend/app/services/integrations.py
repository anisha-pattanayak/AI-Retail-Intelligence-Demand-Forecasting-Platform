from __future__ import annotations

from pathlib import Path

from app.core.config import settings
from app.models.schemas import IntegrationStatus


CANONICAL_TABLES = [
    "sales_fact",
    "inventory_fact",
    "customer_fact",
    "product_dim",
    "location_dim",
    "time_dim",
]


def get_integration_status() -> IntegrationStatus:
    database_configured = bool(settings.database_url)
    mapping_path = Path(settings.source_schema_mapping_path)
    mapping_configured = mapping_path.exists()
    ready = database_configured and mapping_configured

    next_steps: list[str] = []
    if not database_configured:
        next_steps.append("Set DATABASE_URL to a read-only company database or warehouse connection string.")
    if not mapping_configured:
        next_steps.append(
            "Create a source schema mapping file from config/source_mappings.example.yaml."
        )
    if ready:
        next_steps.append("Run the ingestion job to populate canonical retail warehouse tables.")
        next_steps.append("Point analytics services at warehouse tables instead of synthetic demo data.")

    return IntegrationStatus(
        mode="company-database-ready" if ready else "demo",
        database_configured=database_configured,
        mapping_configured=mapping_configured,
        source_database_type=settings.source_database_type,
        mapping_path=str(mapping_path),
        canonical_tables=CANONICAL_TABLES,
        next_steps=next_steps,
    )
