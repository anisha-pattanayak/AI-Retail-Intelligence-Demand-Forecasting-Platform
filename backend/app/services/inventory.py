from __future__ import annotations

from datetime import date, timedelta

from app.models.schemas import InventoryAlert
from app.services.sample_data import store


def get_inventory_alerts() -> list[InventoryAlert]:
    alerts: list[InventoryAlert] = []
    for item in store.inventory:
        demand = _daily_demand(item["product_id"], item["region"])
        if demand == 0:
            continue
        days_of_cover = item["current_stock"] / demand
        reorder_point = item["safety_stock"] + demand * item["lead_time_days"]
        recommended = max(0, int(reorder_point * 1.45 - item["current_stock"]))
        severity = "healthy"
        reason = "Stock is within the target cover range."
        if days_of_cover < item["lead_time_days"]:
            severity = "critical"
            reason = "Projected demand will exceed stock before replenishment can arrive."
        elif days_of_cover < item["lead_time_days"] + 4:
            severity = "warning"
            reason = "Inventory is trending below the operating buffer."

        alerts.append(
            InventoryAlert(
                product_id=item["product_id"],
                product_name=item["product_name"],
                region=item["region"],
                current_stock=item["current_stock"],
                forecast_daily_demand=round(demand, 2),
                days_of_cover=round(days_of_cover, 1),
                recommended_reorder_quantity=recommended,
                severity=severity,  # type: ignore[arg-type]
                reason=reason,
            )
        )
    severity_order = {"critical": 0, "warning": 1, "healthy": 2}
    return sorted(alerts, key=lambda alert: (severity_order[alert.severity], alert.days_of_cover))[:24]


def _daily_demand(product_id: str, region: str) -> float:
    rows = [
        row
        for row in store.sales
        if row["product_id"] == product_id
        and row["region"] == region
        and row["date"] >= date.today() - timedelta(days=28)
    ]
    return sum(row["units_sold"] for row in rows) / 28 if rows else 0
