import type { InsightResponse, PlatformData } from "@/types/platform";

const today = new Date();

function day(offset: number): string {
  const value = new Date(today);
  value.setDate(value.getDate() + offset);
  return value.toISOString().slice(0, 10);
}

export const mockPlatformData: PlatformData = {
  dashboard: {
    updated_at: new Date().toISOString(),
    kpis: [
      { label: "Revenue", value: 384620000, unit: "currency", delta: 8.4, direction: "up" },
      { label: "Gross Profit", value: 119800000, unit: "currency", delta: 6.1, direction: "up" },
      { label: "Orders", value: 842910, unit: "number", delta: 4.7, direction: "up" },
      { label: "Average Order Value", value: 456.3, unit: "currency", delta: 2.6, direction: "up" },
      { label: "Return Rate", value: 4.9, unit: "percent", delta: -0.8, direction: "down" },
      { label: "Stockout Risk", value: 17.2, unit: "percent", delta: 1.9, direction: "up" },
    ],
    revenue_trend: Array.from({ length: 30 }, (_, index) => ({
      date: day(index - 29),
      revenue: 9800000 + Math.sin(index / 3) * 900000 + index * 72000,
      profit: 3100000 + Math.sin(index / 4) * 280000 + index * 21000,
      orders: 22100 + Math.round(Math.sin(index / 5) * 1800 + index * 90),
    })),
    regional_performance: [
      { region: "Mumbai", revenue: 72300000, profit: 23200000, orders: 151200, growth: 9.8 },
      { region: "Bengaluru", revenue: 68800000, profit: 21800000, orders: 146500, growth: 7.4 },
      { region: "Delhi NCR", revenue: 64100000, profit: 19600000, orders: 139700, growth: 6.6 },
      { region: "Hyderabad", revenue: 48200000, profit: 14900000, orders: 104400, growth: 4.8 },
      { region: "Kolkata", revenue: 35600000, profit: 9700000, orders: 81200, growth: -5.2 },
    ],
    top_products: [
      {
        product_id: "P-1001",
        product_name: "AeroFit Smart Watch",
        category: "Electronics",
        revenue: 52900000,
        units_sold: 11240,
        gross_margin: 30.8,
        return_rate: 4.8,
      },
      {
        product_id: "P-3001",
        product_name: "TrailPro Running Shoes",
        category: "Fashion",
        revenue: 48800000,
        units_sold: 14310,
        gross_margin: 37.2,
        return_rate: 6.4,
      },
      {
        product_id: "P-1002",
        product_name: "Nimbus Wireless Earbuds",
        category: "Electronics",
        revenue: 39900000,
        units_sold: 14950,
        gross_margin: 33.4,
        return_rate: 4.1,
      },
      {
        product_id: "P-2001",
        product_name: "DailyFresh Basmati Rice 5kg",
        category: "Grocery",
        revenue: 33600000,
        units_sold: 54500,
        gross_margin: 15.8,
        return_rate: 1.2,
      },
    ],
    category_mix: [
      { category: "Electronics", revenue: 111900000, share: 29.1 },
      { category: "Fashion", revenue: 85200000, share: 22.2 },
      { category: "Grocery", revenue: 70100000, share: 18.2 },
      { category: "Beauty", revenue: 51400000, share: 13.4 },
      { category: "Household", revenue: 39800000, share: 10.3 },
      { category: "Health", revenue: 26200000, share: 6.8 },
    ],
  },
  forecast: {
    scope: "product",
    product_id: "P-1001",
    region: null,
    horizon_days: 30,
    model: "seasonal-moving-average-v1",
    confidence: 0.84,
    history: Array.from({ length: 30 }, (_, index) => ({
      date: day(index - 29),
      predicted_units: 880 + Math.sin(index / 3) * 90 + index * 2.3,
      lower_bound: 880 + Math.sin(index / 3) * 90 + index * 2.3,
      upper_bound: 880 + Math.sin(index / 3) * 90 + index * 2.3,
    })),
    forecast: Array.from({ length: 30 }, (_, index) => ({
      date: day(index + 1),
      predicted_units: 940 + Math.sin(index / 4) * 74 + index * 2.1,
      lower_bound: 830 + Math.sin(index / 4) * 52 + index * 1.2,
      upper_bound: 1055 + Math.sin(index / 4) * 94 + index * 3.5,
    })),
  },
  inventory: [
    {
      product_id: "P-1002",
      product_name: "Nimbus Wireless Earbuds",
      region: "Kolkata",
      current_stock: 620,
      forecast_daily_demand: 184,
      days_of_cover: 3.4,
      recommended_reorder_quantity: 1680,
      severity: "critical",
      reason: "Projected demand will exceed stock before replenishment can arrive.",
    },
    {
      product_id: "P-2001",
      product_name: "DailyFresh Basmati Rice 5kg",
      region: "Mumbai",
      current_stock: 2040,
      forecast_daily_demand: 412,
      days_of_cover: 5.0,
      recommended_reorder_quantity: 3190,
      severity: "critical",
      reason: "Projected demand will exceed stock before replenishment can arrive.",
    },
    {
      product_id: "P-5001",
      product_name: "GlowCare Vitamin C Serum",
      region: "Bengaluru",
      current_stock: 1190,
      forecast_daily_demand: 174,
      days_of_cover: 6.8,
      recommended_reorder_quantity: 980,
      severity: "warning",
      reason: "Inventory is trending below the operating buffer.",
    },
    {
      product_id: "P-4002",
      product_name: "Sparkle Dishwash Gel",
      region: "Delhi NCR",
      current_stock: 2820,
      forecast_daily_demand: 214,
      days_of_cover: 13.2,
      recommended_reorder_quantity: 0,
      severity: "healthy",
      reason: "Stock is within the target cover range.",
    },
  ],
  anomalies: [
    {
      id: "A-001",
      detected_at: new Date().toISOString(),
      anomaly_type: "sales drop",
      entity: "Kolkata / Electronics",
      metric: "Revenue",
      observed_value: 1820000,
      expected_value: 2480000,
      severity: "high",
      explanation: "Revenue for Electronics in Kolkata deviated 3.1 standard deviations from baseline.",
    },
    {
      id: "A-002",
      detected_at: new Date().toISOString(),
      anomaly_type: "returns spike",
      entity: "Kolkata / Electronics",
      metric: "Returns",
      observed_value: 406,
      expected_value: 258,
      severity: "medium",
      explanation: "Returns moved above the trailing baseline after a discount cycle.",
    },
    {
      id: "A-003",
      detected_at: new Date().toISOString(),
      anomaly_type: "inventory spike",
      entity: "Mumbai / Grocery",
      metric: "Stock",
      observed_value: 18900,
      expected_value: 14100,
      severity: "medium",
      explanation: "Inventory increased faster than forecast demand.",
    },
  ],
};

export const mockInsight: InsightResponse = {
  answer:
    "Kolkata is showing the clearest revenue drag, mostly from Electronics softness and a returns spike. Inventory also needs attention because several high-velocity SKUs have fewer days of cover than their lead times.",
  confidence: 0.82,
  supporting_metrics: [
    "Revenue is up 8.4% overall, but Kolkata is down 5.2%",
    "Kolkata / Electronics has a high-severity revenue anomaly",
    "2 critical replenishment alerts are active",
  ],
  recommended_actions: [
    "Audit Kolkata Electronics return reasons by SKU",
    "Prioritize replenishment for critical product-region pairs",
    "Review forecast bands before the next promotion cycle",
  ],
};
