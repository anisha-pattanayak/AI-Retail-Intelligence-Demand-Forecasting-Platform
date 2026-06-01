from __future__ import annotations

from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, EmailStr, Field


Role = Literal["Admin", "Data Analyst", "Business Executive", "Operations Manager"]


class UserLogin(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8)


class UserRegister(UserLogin):
    name: str = Field(min_length=2)
    role: Role = "Business Executive"


class UserProfile(BaseModel):
    id: str
    email: EmailStr
    name: str
    role: Role


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserProfile


class KpiCard(BaseModel):
    label: str
    value: float
    unit: Literal["currency", "number", "percent", "days"]
    delta: float
    direction: Literal["up", "down", "flat"]


class RevenuePoint(BaseModel):
    date: date
    revenue: float
    profit: float
    orders: int


class RegionMetric(BaseModel):
    region: str
    revenue: float
    profit: float
    orders: int
    growth: float


class ProductMetric(BaseModel):
    product_id: str
    product_name: str
    category: str
    revenue: float
    units_sold: int
    gross_margin: float
    return_rate: float


class CategoryMetric(BaseModel):
    category: str
    revenue: float
    share: float


class ExecutiveDashboard(BaseModel):
    updated_at: datetime
    kpis: list[KpiCard]
    revenue_trend: list[RevenuePoint]
    regional_performance: list[RegionMetric]
    top_products: list[ProductMetric]
    category_mix: list[CategoryMetric]


class ForecastPoint(BaseModel):
    date: date
    predicted_units: float
    lower_bound: float
    upper_bound: float


class ForecastResponse(BaseModel):
    scope: str
    product_id: str | None = None
    region: str | None = None
    horizon_days: int
    model: str
    confidence: float
    history: list[ForecastPoint]
    forecast: list[ForecastPoint]


class InventoryAlert(BaseModel):
    product_id: str
    product_name: str
    region: str
    current_stock: int
    forecast_daily_demand: float
    days_of_cover: float
    recommended_reorder_quantity: int
    severity: Literal["critical", "warning", "healthy"]
    reason: str


class Anomaly(BaseModel):
    id: str
    detected_at: datetime
    anomaly_type: str
    entity: str
    metric: str
    observed_value: float
    expected_value: float
    severity: Literal["low", "medium", "high"]
    explanation: str


class AIQuery(BaseModel):
    question: str = Field(min_length=5)
    persona: Role = "Business Executive"


class InsightResponse(BaseModel):
    answer: str
    confidence: float
    supporting_metrics: list[str]
    recommended_actions: list[str]


class UploadResult(BaseModel):
    filename: str
    accepted_rows: int
    rejected_rows: int
    schema_status: Literal["valid", "warnings", "invalid"]
    warnings: list[str]


class HealthResponse(BaseModel):
    status: Literal["ok"]
    service: str
    timestamp: datetime


class IntegrationStatus(BaseModel):
    mode: Literal["demo", "company-database-ready"]
    database_configured: bool
    mapping_configured: bool
    source_database_type: str
    mapping_path: str
    canonical_tables: list[str]
    next_steps: list[str]
