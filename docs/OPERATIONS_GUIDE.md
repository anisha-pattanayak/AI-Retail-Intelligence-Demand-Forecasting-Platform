# Operations Guide

## Existing Features

### Frontend

- Immersive Next.js command center with a full-screen Three.js retail operations scene
- Framer Motion transitions, scroll-driven operating narrative, glass panels, illuminated controls, and action sounds
- Live API/fallback status indicator
- Executive command dashboard with KPI cards, revenue/profit trends, regional performance, product leaderboard, and category mix
- Forecast workspace with demand forecast line, confidence bounds, model metadata, and planning notes
- Inventory workspace with reorder alerts, days-of-cover logic, severity badges, and anomaly feed
- Data Ops workspace with CSV upload, sample CSV generation, and ingestion validation results
- AI Desk with natural-language business questions, prompt chips, supporting metrics, and recommended actions

### Backend

- FastAPI application under `/api/v1`
- Demo JWT-style login and registration
- Protected analytics, forecasting, inventory, anomaly, ingestion, and AI routes
- Synthetic retail data generator for orders, products, regions, inventory, and customers
- Executive analytics aggregation
- Demand forecasting baseline with confidence intervals
- Inventory reorder recommendation logic
- Statistical anomaly detection for revenue drops and returns spikes
- CSV sales ingestion validation with accepted/rejected row reporting
- OpenAPI docs at `/api/v1/docs`
- Backend tests with FastAPI TestClient

### DevOps And Docs

- Dockerfiles for frontend and backend
- `docker-compose.yml`
- Kubernetes deployment/service manifests
- GitHub Actions CI
- Architecture and API documentation

## Local Run Procedure

### 1. Start Backend

```powershell
cd C:\Users\patta\Documents\Codex\2026-05-09\files-mentioned-by-the-user-ai\backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Backend URLs:

- Health: `http://127.0.0.1:8000/api/v1/health`
- API docs: `http://127.0.0.1:8000/api/v1/docs`

### 2. Start Frontend

Use a second terminal:

```powershell
cd C:\Users\patta\Documents\Codex\2026-05-09\files-mentioned-by-the-user-ai\frontend
npm install
npm run dev -- --hostname 127.0.0.1 --port 3000
```

Open:

```text
http://127.0.0.1:3000
```

### 3. Verify

```powershell
cd C:\Users\patta\Documents\Codex\2026-05-09\files-mentioned-by-the-user-ai\backend
.\.venv\Scripts\python.exe -m pytest
```

```powershell
cd C:\Users\patta\Documents\Codex\2026-05-09\files-mentioned-by-the-user-ai\frontend
npm run build
```

## Complete Demo Procedure

1. Open `http://127.0.0.1:3000`.
2. Start on `Command` and point out:
   - live API status,
   - revenue and top region,
   - risk queue,
   - 3D operations scene,
   - sound toggle.
3. Click `Forecast`.
   - Show demand forecast, confidence bounds, model name, and planning horizon.
4. Click `Inventory`.
   - Show critical/warning/healthy stock alerts.
   - Explain current stock, forecast daily demand, days of cover, and reorder quantity.
   - Show anomaly feed.
5. Click `Data Ops`.
   - Click `Run Sample`.
   - Show `sample_sales.csv`, accepted rows, schema status, and warnings if any.
   - Optionally use `Sample CSV`, edit it, and upload the changed file.
6. Click `AI Desk`.
   - Ask: `Why did sales decrease in Kolkata?`
   - Show answer, confidence, supporting metrics, and recommended actions.
   - Try prompt chips for restocking and regional profit.
7. Scroll down.
   - Show the operating narrative: ingestion, warehouse, forecasting, AI recommendations.
8. Open `http://127.0.0.1:8000/api/v1/docs`.
   - Show protected API endpoints and schemas.
9. Run tests/build commands to prove the project is not only visual.

## Hosting With Real Data

The current build is a production-shaped starter, but the backend data is synthetic and in-memory. For real data, complete these steps.

### 1. Add Persistent Storage

- Add PostgreSQL for app and warehouse tables.
- Create migrations for:
  - `sales_fact`
  - `inventory_fact`
  - `customer_fact`
  - `product_dim`
  - `location_dim`
  - `time_dim`
- Replace `backend/app/services/sample_data.py` reads with repository/database queries.

### 2. Add Real Ingestion

- Store uploaded CSV files in object storage.
- Parse and validate files in a background worker.
- Write accepted rows into staging tables.
- Promote validated rows into warehouse fact tables.
- Keep rejected rows and validation errors for audit.

### 3. Add Secrets And Environment

Required environment variables should include:

```text
DATABASE_URL=
JWT_SECRET=
CORS_ORIGINS=
NEXT_PUBLIC_API_URL=
OPENAI_API_KEY=
```

Use managed secret storage in production. Do not commit `.env` files.

### 4. Deploy

Simple Docker deployment:

```powershell
docker compose up --build
```

Production container path:

- Build backend image.
- Build frontend image.
- Run PostgreSQL and Redis as managed services.
- Set `NEXT_PUBLIC_API_URL` to the public backend URL.
- Set backend `CORS_ORIGINS` to the frontend domain.
- Use HTTPS at the load balancer or reverse proxy.

Kubernetes path:

- Build and push images to a registry.
- Apply secrets for `JWT_SECRET`, `DATABASE_URL`, and API keys.
- Update image names in `k8s/*.yaml`.
- Apply backend and frontend manifests.
- Add ingress, TLS, autoscaling, and monitoring.

### 5. Connect ML And AI

- Train forecasting models from warehouse history.
- Register model versions with MLflow.
- Serve forecasts through `/forecast/demand`.
- Connect an LLM provider in `/ai/query`.
- Ground AI answers in SQL/warehouse results instead of static explanations.

### 6. Production Hardening

- Add RBAC checks per endpoint.
- Add audit logs for uploads, AI questions, and admin actions.
- Add rate limits.
- Add monitoring with Prometheus/Grafana.
- Add structured logs.
- Add backup/restore for PostgreSQL and object storage.
