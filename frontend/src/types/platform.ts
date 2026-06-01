export type Unit = "currency" | "number" | "percent" | "days";
export type Direction = "up" | "down" | "flat";
export type Severity = "critical" | "warning" | "healthy";

export interface KpiCard {
  label: string;
  value: number;
  unit: Unit;
  delta: number;
  direction: Direction;
}

export interface RevenuePoint {
  date: string;
  revenue: number;
  profit: number;
  orders: number;
}

export interface RegionMetric {
  region: string;
  revenue: number;
  profit: number;
  orders: number;
  growth: number;
}

export interface ProductMetric {
  product_id: string;
  product_name: string;
  category: string;
  revenue: number;
  units_sold: number;
  gross_margin: number;
  return_rate: number;
}

export interface CategoryMetric {
  category: string;
  revenue: number;
  share: number;
}

export interface ExecutiveDashboard {
  updated_at: string;
  kpis: KpiCard[];
  revenue_trend: RevenuePoint[];
  regional_performance: RegionMetric[];
  top_products: ProductMetric[];
  category_mix: CategoryMetric[];
}

export interface ForecastPoint {
  date: string;
  predicted_units: number;
  lower_bound: number;
  upper_bound: number;
}

export interface ForecastResponse {
  scope: string;
  product_id: string | null;
  region: string | null;
  horizon_days: number;
  model: string;
  confidence: number;
  history: ForecastPoint[];
  forecast: ForecastPoint[];
}

export interface InventoryAlert {
  product_id: string;
  product_name: string;
  region: string;
  current_stock: number;
  forecast_daily_demand: number;
  days_of_cover: number;
  recommended_reorder_quantity: number;
  severity: Severity;
  reason: string;
}

export interface Anomaly {
  id: string;
  detected_at: string;
  anomaly_type: string;
  entity: string;
  metric: string;
  observed_value: number;
  expected_value: number;
  severity: "low" | "medium" | "high";
  explanation: string;
}

export interface InsightResponse {
  answer: string;
  confidence: number;
  supporting_metrics: string[];
  recommended_actions: string[];
}

export interface UploadResult {
  filename: string;
  accepted_rows: number;
  rejected_rows: number;
  schema_status: "valid" | "warnings" | "invalid";
  warnings: string[];
}

export interface IntegrationStatus {
  mode: "demo" | "company-database-ready";
  database_configured: boolean;
  mapping_configured: boolean;
  source_database_type: string;
  mapping_path: string;
  canonical_tables: string[];
  next_steps: string[];
}

export interface PlatformData {
  dashboard: ExecutiveDashboard;
  forecast: ForecastResponse;
  inventory: InventoryAlert[];
  anomalies: Anomaly[];
}

export type DataSource = "live-api" | "mock-fallback";
