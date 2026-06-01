import { mockInsight, mockPlatformData } from "@/lib/mock-data";
import type {
  DataSource,
  InsightResponse,
  IntegrationStatus,
  PlatformData,
  UploadResult,
} from "@/types/platform";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000/api/v1";

async function login(): Promise<string> {
  const response = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "executive@retail.ai",
      password: "retail-demo",
    }),
  });
  if (!response.ok) {
    throw new Error("Demo login failed");
  }
  const payload = (await response.json()) as { access_token: string };
  return payload.access_token;
}

async function apiGet<T>(path: string, token: string): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`API request failed: ${path}`);
  }
  return (await response.json()) as T;
}

export async function getPlatformData(): Promise<{ data: PlatformData; source: DataSource }> {
  try {
    const token = await login();
    const [dashboard, forecast, inventory, anomalies] = await Promise.all([
      apiGet<PlatformData["dashboard"]>("/analytics/executive", token),
      apiGet<PlatformData["forecast"]>("/forecast/demand?product_id=P-1001&horizon_days=30", token),
      apiGet<PlatformData["inventory"]>("/inventory/alerts", token),
      apiGet<PlatformData["anomalies"]>("/anomalies", token),
    ]);
    return { data: { dashboard, forecast, inventory, anomalies }, source: "live-api" };
  } catch {
    return { data: mockPlatformData, source: "mock-fallback" };
  }
}

export async function askInsight(question: string): Promise<InsightResponse> {
  try {
    const token = await login();
    const response = await fetch(`${API_BASE}/ai/query`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ question, persona: "Business Executive" }),
    });
    if (!response.ok) {
      throw new Error("AI query failed");
    }
    return (await response.json()) as InsightResponse;
  } catch {
    return mockInsight;
  }
}

export async function uploadSalesCsv(file: File): Promise<UploadResult> {
  const token = await login();
  const body = new FormData();
  body.append("file", file);
  const response = await fetch(`${API_BASE}/ingestion/sales`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body,
  });
  if (!response.ok) {
    throw new Error("CSV upload validation failed");
  }
  return (await response.json()) as UploadResult;
}

export async function getIntegrationStatus(): Promise<IntegrationStatus> {
  try {
    const token = await login();
    return await apiGet<IntegrationStatus>("/integrations/status", token);
  } catch {
    return {
      mode: "demo",
      database_configured: false,
      mapping_configured: false,
      source_database_type: "postgresql",
      mapping_path: "config/source_mappings.yaml",
      canonical_tables: [
        "sales_fact",
        "inventory_fact",
        "customer_fact",
        "product_dim",
        "location_dim",
        "time_dim",
      ],
      next_steps: [
        "Start the backend API and set DATABASE_URL for company data.",
        "Create config/source_mappings.yaml from the example mapping file.",
      ],
    };
  }
}
