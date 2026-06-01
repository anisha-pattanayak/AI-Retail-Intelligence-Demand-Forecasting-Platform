# AI Retail Intelligence & Demand Forecasting Platform

Production-shaped full-stack starter for an enterprise retail analytics system. The current build provides a working vertical slice across frontend, API, synthetic retail data, forecasting, inventory optimization, anomaly detection, CSV ingestion validation, and AI-style executive explanations.

## What Is Built

- Next.js command center with executive, forecast, inventory, data operations, anomaly, and AI insight workspaces
- Three.js immersive operations scene, Framer Motion transitions, scroll narrative, glass UI, illuminated controls, and action sounds
- FastAPI backend with JWT-style auth, protected routes, OpenAPI docs, and deterministic synthetic retail data
- Demand forecasting baseline with confidence bands
- Inventory reorder recommendations using forecast demand, lead time, and safety stock
- Statistical anomaly detection for revenue drops and return spikes
- CSV sales ingestion endpoint with schema and numeric validation
- Docker, Kubernetes, CI, tests, and architecture documentation

## Demo Login

- Email: `executive@retail.ai`
- Password: `retail-demo`

The frontend logs in automatically for demo API calls. If the backend is unavailable, it falls back to local mock data so the UI remains inspectable.

## Local Development

Backend:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Frontend:

```powershell
cd frontend
npm install
npm run dev
```

Open:

- Frontend: `http://localhost:3000`
- API docs: `http://localhost:8000/api/v1/docs`
- Health: `http://localhost:8000/api/v1/health`

## Verification

```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest
```

```powershell
cd frontend
npm run build
```

## Docker

```powershell
docker compose up --build
```

## Next Engineering Targets

1. Replace in-memory synthetic data with PostgreSQL warehouse tables and migration scripts.
2. Add async ingestion jobs for CSV, Excel, API, and simulated streaming events.
3. Add model registry hooks for XGBoost/Prophet experiments and MLflow tracking.
4. Connect an LLM provider for real SQL-grounded natural language analytics.
5. Add RBAC middleware, persistent users, audit logs, and rate limiting.

## Guides

- [Architecture](docs/ARCHITECTURE.md)
- [API Notes](docs/API.md)
- [Operations Guide](docs/OPERATIONS_GUIDE.md)
- [Working Manual](docs/WORKING_MANUAL.md)
- [Company Database Onboarding](docs/COMPANY_DATABASE_ONBOARDING.md)
