# Architecture

```mermaid
flowchart TD
    UI["Next.js Dashboard"] --> API["FastAPI API Gateway"]
    API --> Auth["Auth + RBAC Boundary"]
    API --> Ingest["Ingestion Service"]
    API --> Analytics["Analytics Service"]
    API --> Forecast["Forecasting Service"]
    API --> Inventory["Inventory Optimization"]
    API --> Anomaly["Anomaly Detection"]
    API --> AI["AI Insights Engine"]
    Ingest --> Warehouse["Warehouse Layer"]
    Analytics --> Warehouse
    Forecast --> Warehouse
    Inventory --> Forecast
    Anomaly --> Warehouse
    AI --> Analytics
    AI --> Forecast
    AI --> Inventory
```

## Current Runtime

- `frontend`: Next.js App Router, TypeScript, Tailwind CSS, Recharts, lucide-react
- `backend`: FastAPI, Pydantic, deterministic synthetic data, JWT-compatible HMAC tokens
- `tests`: FastAPI TestClient coverage for auth, protected dashboard, and forecasting routes

## API Boundary

All business routes sit under `/api/v1`. Auth endpoints issue bearer tokens. Analytics, forecast, inventory, anomaly, ingestion, and AI routes require authentication.

## Data Model Direction

The current service uses synthetic in-memory records that mirror the future warehouse grain:

- `sales_fact`: product, region, store, date, units, revenue, profit, returns, promotions
- `inventory_fact`: product, region, current stock, lead time, safety stock
- `customer_fact`: customer, region, segment, activity, churn probability, lifetime value
- `product_dim`, `location_dim`, `customer_dim`, `time_dim`

## ML Direction

The first forecast model is an explainable seasonal moving-average baseline. It should be retained as a benchmark when heavier models are added:

- Prophet for business seasonality and holiday effects
- XGBoost for product-region demand features
- Isolation Forest for multidimensional anomaly detection
- MLflow for experiments and model registry

## Production Hardening Backlog

- PostgreSQL warehouse migrations and seed pipelines
- Redis caching for dashboard aggregates
- Background ingestion queue with retry metadata
- Fine-grained RBAC policy checks per route
- Audit logs for data uploads, AI questions, and admin actions
- OpenTelemetry traces and Prometheus metrics
