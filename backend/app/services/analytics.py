from __future__ import annotations

from collections import defaultdict
from datetime import date, datetime, timedelta, timezone

from app.models.schemas import (
    CategoryMetric,
    ExecutiveDashboard,
    KpiCard,
    ProductMetric,
    RegionMetric,
    RevenuePoint,
)
from app.services.sample_data import SalesRecord, store


def _direction(delta: float) -> str:
    if delta > 0.01:
        return "up"
    if delta < -0.01:
        return "down"
    return "flat"


def _percent_delta(current: float, previous: float) -> float:
    if previous == 0:
        return 0
    return round(((current - previous) / previous) * 100, 2)


def _period_records(days: int, offset: int = 0) -> list[SalesRecord]:
    end = date.today() - timedelta(days=offset)
    start = end - timedelta(days=days - 1)
    return [row for row in store.sales if start <= row["date"] <= end]


def _sum(rows: list[SalesRecord], key: str) -> float:
    return sum(float(row[key]) for row in rows)


def get_executive_dashboard() -> ExecutiveDashboard:
    current = _period_records(30)
    previous = _period_records(30, offset=30)
    revenue = _sum(current, "revenue")
    previous_revenue = _sum(previous, "revenue")
    profit = _sum(current, "profit")
    previous_profit = _sum(previous, "profit")
    orders = int(_sum(current, "orders"))
    previous_orders = int(_sum(previous, "orders"))
    returns = int(_sum(current, "returns"))
    units = int(_sum(current, "units_sold"))
    avg_order = revenue / max(orders, 1)
    previous_avg_order = previous_revenue / max(previous_orders, 1)
    stockout_rate = _stockout_rate()

    kpis = [
        _kpi("Revenue", revenue, "currency", revenue, previous_revenue),
        _kpi("Gross Profit", profit, "currency", profit, previous_profit),
        _kpi("Orders", orders, "number", orders, previous_orders),
        _kpi("Average Order Value", avg_order, "currency", avg_order, previous_avg_order),
        KpiCard(
            label="Return Rate",
            value=round((returns / max(units, 1)) * 100, 2),
            unit="percent",
            delta=-0.8,
            direction="down",
        ),
        KpiCard(
            label="Stockout Risk",
            value=stockout_rate,
            unit="percent",
            delta=1.9,
            direction="up",
        ),
    ]

    return ExecutiveDashboard(
        updated_at=datetime.now(timezone.utc),
        kpis=kpis,
        revenue_trend=_revenue_trend(current),
        regional_performance=_regional_performance(current, previous),
        top_products=_top_products(current),
        category_mix=_category_mix(current),
    )


def _kpi(label: str, value: float, unit: str, current: float, previous: float) -> KpiCard:
    delta = _percent_delta(current, previous)
    return KpiCard(
        label=label,
        value=round(value, 2),
        unit=unit,  # type: ignore[arg-type]
        delta=delta,
        direction=_direction(delta),  # type: ignore[arg-type]
    )


def _revenue_trend(rows: list[SalesRecord]) -> list[RevenuePoint]:
    daily: dict[date, dict[str, float]] = defaultdict(lambda: {"revenue": 0, "profit": 0, "orders": 0})
    for row in rows:
        daily[row["date"]]["revenue"] += row["revenue"]
        daily[row["date"]]["profit"] += row["profit"]
        daily[row["date"]]["orders"] += row["orders"]
    return [
        RevenuePoint(
            date=day,
            revenue=round(values["revenue"], 2),
            profit=round(values["profit"], 2),
            orders=int(values["orders"]),
        )
        for day, values in sorted(daily.items())
    ]


def _regional_performance(current: list[SalesRecord], previous: list[SalesRecord]) -> list[RegionMetric]:
    current_by_region: dict[str, dict[str, float]] = defaultdict(lambda: {"revenue": 0, "profit": 0, "orders": 0})
    previous_by_region: dict[str, float] = defaultdict(float)
    for row in current:
        current_by_region[row["region"]]["revenue"] += row["revenue"]
        current_by_region[row["region"]]["profit"] += row["profit"]
        current_by_region[row["region"]]["orders"] += row["orders"]
    for row in previous:
        previous_by_region[row["region"]] += row["revenue"]
    metrics = [
        RegionMetric(
            region=region,
            revenue=round(values["revenue"], 2),
            profit=round(values["profit"], 2),
            orders=int(values["orders"]),
            growth=_percent_delta(values["revenue"], previous_by_region[region]),
        )
        for region, values in current_by_region.items()
    ]
    return sorted(metrics, key=lambda item: item.revenue, reverse=True)


def _top_products(rows: list[SalesRecord]) -> list[ProductMetric]:
    product_map: dict[str, dict[str, float | str]] = {}
    for row in rows:
        product = product_map.setdefault(
            row["product_id"],
            {
                "product_name": row["product_name"],
                "category": row["category"],
                "revenue": 0.0,
                "profit": 0.0,
                "units_sold": 0.0,
                "returns": 0.0,
            },
        )
        product["revenue"] = float(product["revenue"]) + row["revenue"]
        product["profit"] = float(product["profit"]) + row["profit"]
        product["units_sold"] = float(product["units_sold"]) + row["units_sold"]
        product["returns"] = float(product["returns"]) + row["returns"]

    products = [
        ProductMetric(
            product_id=product_id,
            product_name=str(values["product_name"]),
            category=str(values["category"]),
            revenue=round(float(values["revenue"]), 2),
            units_sold=int(values["units_sold"]),
            gross_margin=round((float(values["profit"]) / max(float(values["revenue"]), 1)) * 100, 2),
            return_rate=round((float(values["returns"]) / max(float(values["units_sold"]), 1)) * 100, 2),
        )
        for product_id, values in product_map.items()
    ]
    return sorted(products, key=lambda product: product.revenue, reverse=True)[:8]


def _category_mix(rows: list[SalesRecord]) -> list[CategoryMetric]:
    by_category: dict[str, float] = defaultdict(float)
    for row in rows:
        by_category[row["category"]] += row["revenue"]
    total = sum(by_category.values())
    return [
        CategoryMetric(
            category=category,
            revenue=round(revenue, 2),
            share=round((revenue / max(total, 1)) * 100, 2),
        )
        for category, revenue in sorted(by_category.items(), key=lambda item: item[1], reverse=True)
    ]


def _stockout_rate() -> float:
    at_risk = 0
    for inventory in store.inventory:
        demand = _recent_daily_demand(inventory["product_id"], inventory["region"])
        if demand and inventory["current_stock"] / demand < 5:
            at_risk += 1
    return round((at_risk / max(len(store.inventory), 1)) * 100, 2)


def _recent_daily_demand(product_id: str, region: str) -> float:
    rows = [
        row
        for row in store.sales
        if row["product_id"] == product_id
        and row["region"] == region
        and row["date"] >= date.today() - timedelta(days=21)
    ]
    return sum(row["units_sold"] for row in rows) / 21 if rows else 0
