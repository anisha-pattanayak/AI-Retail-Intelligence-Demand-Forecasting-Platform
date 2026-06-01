# Working Manual: AI Retail Intelligence & Demand Forecasting Platform

## 1. What This Software Is

This software is a retail business intelligence platform.

It is meant for a company that sells products through stores, ecommerce, quick-commerce, or regional warehouses. Examples would be businesses like Amazon, Walmart, Flipkart, Blinkit, Swiggy Instamart, or any retail chain.

The platform helps business teams answer three main questions:

1. What is happening in the business right now?
2. What is likely to happen next?
3. What action should we take?

It combines dashboards, forecasting, inventory alerts, anomaly detection, data ingestion, and AI-style business explanations.

## 2. What Problem It Solves

Retail companies usually have many moving parts:

- products,
- customers,
- orders,
- regions,
- warehouses,
- inventory,
- returns,
- discounts,
- deliveries,
- payments.

The problem is that this data is often spread across many systems. Because of that, managers may not quickly know:

- which products are selling well,
- which products may go out of stock,
- which region is underperforming,
- whether sales are dropping unexpectedly,
- whether returns are increasing,
- how much demand to expect in the future,
- what inventory should be reordered,
- why a business metric changed.

This platform solves that by collecting retail data, calculating important KPIs, forecasting demand, detecting unusual behavior, and converting the results into dashboards and recommendations.

## 3. Simple Example

Imagine a company sells smart watches in Mumbai, Delhi, Kolkata, Bengaluru, and Chennai.

Without this platform:

- The sales team may notice late that Kolkata sales dropped.
- The inventory team may reorder too late.
- The business head may not know whether the issue is demand, returns, pricing, or stock.

With this platform:

- The dashboard shows revenue and orders.
- The anomaly engine detects the Kolkata sales drop.
- The forecast engine predicts future demand.
- The inventory engine shows whether stock is enough.
- The AI Desk explains the likely reason and gives recommended actions.

## 4. Where The Data Comes From

### Current Project Data

Right now, this project uses synthetic demo data.

The data is generated inside:

```text
backend/app/services/sample_data.py
```

That file creates fake but realistic retail data such as:

- products,
- regions,
- daily sales,
- revenue,
- profit,
- orders,
- returns,
- inventory stock,
- lead time,
- customers,
- churn probability.

This is useful for demo and development because you can run the software without needing a real company database.

### CSV Upload

The `Data Ops` screen allows CSV upload validation.

Currently, it checks whether the uploaded sales CSV has required columns:

```text
order_id
order_date
product_id
region
units_sold
unit_price
```

It also checks whether numeric fields are valid.

Important: in the current version, uploaded CSV data is validated but not permanently stored in a real database yet.

### Real Production Data Sources

In a real company, this platform would take data from:

- ecommerce order database,
- POS billing system,
- inventory management system,
- warehouse management system,
- customer database,
- payment system,
- returns system,
- delivery/logistics system,
- CSV/Excel files,
- APIs,
- streaming events from Kafka.

## 5. How The Software Works

The working flow is:

```text
Retail data
  -> Backend API
  -> Analytics / Forecasting / Inventory / Anomaly logic
  -> Frontend dashboards
  -> Business decisions
```

Step by step:

1. The user opens the frontend at `http://127.0.0.1:3000`.
2. The frontend automatically logs in with a demo executive account.
3. The frontend calls backend APIs running at `http://127.0.0.1:8000/api/v1`.
4. The backend reads demo retail data.
5. The backend calculates KPIs like revenue, profit, orders, return rate, and stockout risk.
6. The backend forecasts future product demand.
7. The backend checks inventory and creates reorder alerts.
8. The backend detects anomalies like sales drops or return spikes.
9. The frontend displays everything in the dashboard.
10. The user can ask business questions in the AI Desk.

## 6. Main Screens And Their Purpose

### Command Screen

Purpose:

Shows the business health at a high level.

It answers:

- How much revenue are we making?
- Which region is leading?
- How many stock alerts exist?
- Is the backend API connected?
- What is the overall status of the business?

Use this screen for executive overview.

### Forecast Screen

Purpose:

Predicts future demand for a product.

It answers:

- How many units may be sold in the future?
- What is the forecast range?
- How confident is the model?
- What planning horizon is being used?

Use this screen for demand planning and procurement decisions.

### Inventory Screen

Purpose:

Shows which products may go out of stock.

It answers:

- Which products need restocking?
- Which regions are at risk?
- How many days of stock cover are left?
- What reorder quantity is recommended?
- Are there business anomalies?

Use this screen for operations and supply chain planning.

### Data Ops Screen

Purpose:

Validates incoming retail sales data.

It answers:

- Is the uploaded CSV valid?
- Are required columns present?
- How many rows are accepted?
- How many rows are rejected?

Use this screen to demonstrate data ingestion.

### AI Desk Screen

Purpose:

Lets the user ask natural language business questions.

Example questions:

- Why did sales decrease in Kolkata?
- Which products need restocking?
- Which region generated maximum profit?

It returns:

- explanation,
- confidence score,
- supporting metrics,
- recommended actions.

In the current project, this is an AI-style rules-based insight layer. For production, it can be connected to OpenAI or another LLM provider.

## 7. Important Backend APIs

Base URL:

```text
http://127.0.0.1:8000/api/v1
```

Main APIs:

```text
POST /auth/login
GET  /analytics/executive
GET  /forecast/demand
GET  /inventory/alerts
GET  /anomalies
POST /ingestion/sales
POST /ai/query
GET  /health
```

OpenAPI docs:

```text
http://127.0.0.1:8000/api/v1/docs
```

## 8. What Is Real And What Is Demo Right Now

Real in this project:

- frontend dashboard,
- backend API,
- auth flow,
- protected endpoints,
- KPI calculation,
- demand forecast baseline,
- inventory recommendation logic,
- anomaly detection logic,
- CSV validation,
- AI-style answer generation,
- Docker/Kubernetes/CI scaffolding.

Demo or not production-ready yet:

- data is synthetic,
- CSV uploads are not stored permanently,
- there is no PostgreSQL warehouse yet,
- AI Desk is not connected to a real LLM yet,
- user accounts are in memory,
- forecasting uses a simple baseline model, not XGBoost/Prophet yet,
- monitoring/logging is scaffold-level, not production-level.

## 9. How To Run The Project

### Start Backend

Open a terminal:

```powershell
cd C:\Users\patta\Documents\Codex\2026-05-09\files-mentioned-by-the-user-ai\backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Check backend:

```text
http://127.0.0.1:8000/api/v1/health
```

### Start Frontend

Open another terminal:

```powershell
cd C:\Users\patta\Documents\Codex\2026-05-09\files-mentioned-by-the-user-ai\frontend
npm run dev -- --hostname 127.0.0.1 --port 3000
```

Open frontend:

```text
http://127.0.0.1:3000
```

## 10. How To Demo The Software

Use this demo flow:

1. Open the Command screen.
2. Explain that this is the executive overview.
3. Point out revenue, top region, orders today, forecast confidence, and risk queue.
4. Click Forecast.
5. Explain future demand prediction and confidence range.
6. Click Inventory.
7. Explain stock alerts, days of cover, reorder quantity, and anomaly feed.
8. Click Data Ops.
9. Click Run Sample.
10. Explain CSV ingestion validation.
11. Click AI Desk.
12. Ask: `Why did sales decrease in Kolkata?`
13. Explain the AI answer, supporting metrics, and recommended actions.
14. Scroll down to the story section.
15. Explain the full business flow from raw orders to executive decisions.
16. Open API docs and show that the frontend is backed by real API endpoints.

## 11. How To Use Real Data

To make this a real production system, replace the synthetic data layer with a database and ingestion pipeline.

Recommended path:

1. Add PostgreSQL.
2. Create warehouse tables:
   - `sales_fact`
   - `inventory_fact`
   - `customer_fact`
   - `product_dim`
   - `location_dim`
   - `time_dim`
3. Store uploaded CSV rows in staging tables.
4. Validate and clean the data.
5. Move valid rows into warehouse tables.
6. Replace `sample_data.py` with database queries.
7. Train forecasting models using real historical sales.
8. Connect an LLM provider for real AI analysis.
9. Deploy with Docker or Kubernetes.
10. Add monitoring, logging, RBAC, backups, and security.

For a detailed company database connection plan, see:

```text
docs/COMPANY_DATABASE_ONBOARDING.md
```

## 12. One-Line Explanation

This software helps a retail company understand sales, predict demand, avoid stockouts, detect business problems, and get AI-style recommendations from retail data.
