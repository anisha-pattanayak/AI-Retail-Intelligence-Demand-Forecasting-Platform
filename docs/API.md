# API Notes

Base URL: `/api/v1`

## Auth

- `POST /auth/login`
- `POST /auth/register`

Demo login:

```json
{
  "email": "executive@retail.ai",
  "password": "retail-demo"
}
```

## Analytics

- `GET /analytics/executive`

Returns KPI cards, revenue trend, regional performance, top products, and category mix.

## Forecasting

- `GET /forecast/demand?product_id=P-1001&horizon_days=30`
- Optional `region` query parameter

Returns historical demand points and forecast points with lower and upper confidence bounds.

## Inventory

- `GET /inventory/alerts`

Returns product-region replenishment recommendations sorted by severity and days of cover.

## Anomalies

- `GET /anomalies`

Returns revenue and returns anomalies detected from trailing baselines.

## AI Insights

- `POST /ai/query`

```json
{
  "question": "Why did sales decrease in Kolkata?",
  "persona": "Business Executive"
}
```

Returns an executive answer, confidence, supporting metrics, and recommended actions.

## Ingestion

- `POST /ingestion/sales`

CSV upload requirements:

- `order_id`
- `order_date`
- `product_id`
- `region`
- `units_sold`
- `unit_price`
