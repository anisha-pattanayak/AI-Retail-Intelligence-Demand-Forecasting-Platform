# Company Database Onboarding

## Goal

The enterprise version of this platform should work like this:

```text
Company database / warehouse
  -> read-only connector
  -> schema mapping
  -> canonical retail warehouse tables
  -> dashboards, forecasting, inventory alerts, anomalies, AI insights
```

The company should not rewrite the frontend or analytics screens. They only need to connect their data and map their own table columns once.

## What The Company Must Provide

The company must provide:

1. A read-only database connection.
2. The database type, for example PostgreSQL, BigQuery, Snowflake, ClickHouse, or MySQL.
3. Table names for orders, order items, products, stores, inventory, and customers.
4. Column mapping from their names to our canonical names.
5. Permission to run read queries.

Do not paste production credentials into chat. Use environment variables or a secret manager.

## What Codex Can Build Automatically

Codex can implement:

- database connector code,
- schema mapping files,
- canonical warehouse tables,
- ingestion jobs,
- data validation,
- dashboard API queries,
- forecast pipeline,
- deployment configs,
- documentation,
- tests.

## Where Human Intervention Is Needed

A human/company admin must provide:

- actual database credentials,
- network access or VPN access,
- table/column meaning,
- permission to query production data,
- business rules for profit, returns, cancellations, stockout definitions, and lead times.

Codex can prepare the system, but it cannot know a private company schema or credentials unless they are provided securely.

## Current Connector Files

Environment example:

```text
.env.example
```

Canonical warehouse schema:

```text
backend/warehouse/schema.sql
```

Mapping template:

```text
backend/config/source_mappings.example.yaml
```

Integration status API:

```text
GET /api/v1/integrations/status
```

## Canonical Retail Tables

The platform standardizes company data into these tables:

```text
sales_fact
inventory_fact
customer_fact
product_dim
location_dim
time_dim
```

After these tables are populated, the existing screens can work from real company data.

## Example Setup

### 1. Copy Environment File

```powershell
Copy-Item .env.example .env
```

Edit:

```text
DATABASE_URL=postgresql://readonly_user:password@host:5432/retail_db
SOURCE_DATABASE_TYPE=postgresql
SOURCE_SCHEMA_MAPPING_PATH=config/source_mappings.yaml
```

### 2. Copy Mapping Template

```powershell
Copy-Item backend\config\source_mappings.example.yaml backend\config\source_mappings.yaml
```

Then edit the source table and column names.

### 3. Create Warehouse Tables

Run:

```sql
\i backend/warehouse/schema.sql
```

or execute the SQL using your database tool.

### 4. Ingest Data

The next implementation step is to add an ingestion command that:

1. Reads the mapping file.
2. Queries company source tables.
3. Validates required fields.
4. Writes clean rows into canonical warehouse tables.
5. Records rejected rows.

### 5. Switch Analytics To Warehouse

After ingestion works, the services currently reading synthetic data should read from warehouse tables instead:

```text
backend/app/services/analytics.py
backend/app/services/forecasting.py
backend/app/services/inventory.py
backend/app/services/anomalies.py
```

## Recommended Security Rules

- Use read-only credentials for source systems.
- Never expose `DATABASE_URL` to the frontend.
- Store credentials in `.env`, Docker secrets, Kubernetes secrets, or a cloud secret manager.
- Use separate staging and production databases.
- Add audit logs for ingestion and AI queries.
- Do not run heavy analytics directly on the company OLTP database; replicate to a warehouse first.

## Best Production Architecture

```text
Company OLTP database
  -> read replica or export
  -> staging tables
  -> validation and transformations
  -> canonical warehouse
  -> analytics APIs
  -> dashboard and AI insights
```

This prevents the dashboard from slowing down the company's main production database.

## Practical Answer

Yes, companies can connect their database and get forecasts.

But the platform needs a connector and schema mapping layer because every company has different table names and column names. Once that mapping is configured, the software can generate dashboards and forecasts from their real data.

