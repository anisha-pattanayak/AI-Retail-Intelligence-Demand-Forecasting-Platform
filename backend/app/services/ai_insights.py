from __future__ import annotations

from app.models.schemas import InsightResponse
from app.services.analytics import get_executive_dashboard
from app.services.anomalies import detect_anomalies
from app.services.inventory import get_inventory_alerts


def answer_business_question(question: str) -> InsightResponse:
    normalized = question.lower()
    dashboard = get_executive_dashboard()
    critical_alerts = [alert for alert in get_inventory_alerts() if alert.severity == "critical"]
    anomalies = detect_anomalies()
    top_region = dashboard.regional_performance[0]
    top_product = dashboard.top_products[0]
    revenue_kpi = next(kpi for kpi in dashboard.kpis if kpi.label == "Revenue")

    if "kolkata" in normalized or "sales decrease" in normalized or "decrease" in normalized:
        return InsightResponse(
            answer=(
                "Kolkata is showing the clearest drag in the latest period. The synthetic "
                "signal points to Electronics softness combined with elevated returns, which "
                "is why revenue growth trails the other large regions."
            ),
            confidence=0.82,
            supporting_metrics=[
                f"Revenue trend: {revenue_kpi.delta}% vs previous 30 days",
                f"Top anomaly: {anomalies[0].entity if anomalies else 'none detected'}",
                f"Critical inventory alerts: {len(critical_alerts)}",
            ],
            recommended_actions=[
                "Audit Kolkata Electronics returns by SKU and delivery partner.",
                "Pause broad discounting until return reasons are segmented.",
                "Rebalance inventory from low-risk regions only after service-level checks.",
            ],
        )

    if "inventory" in normalized or "restock" in normalized or "stock" in normalized:
        top_alerts = critical_alerts[:3]
        return InsightResponse(
            answer=(
                f"{len(critical_alerts)} product-region pairs need urgent replenishment. "
                "The highest-risk SKUs have fewer days of cover than their supplier lead times."
            ),
            confidence=0.86,
            supporting_metrics=[
                f"{alert.product_name} in {alert.region}: {alert.days_of_cover} days cover"
                for alert in top_alerts
            ],
            recommended_actions=[
                "Create purchase orders for critical alerts first.",
                "Increase safety stock for SKUs with volatile weekly demand.",
                "Send operations alerts for regions below lead-time coverage.",
            ],
        )

    if "product" in normalized or "underperform" in normalized:
        return InsightResponse(
            answer=(
                f"{top_product.product_name} is currently the strongest revenue contributor, "
                "while underperformance should be reviewed through margin and return-rate filters, "
                "not revenue alone."
            ),
            confidence=0.78,
            supporting_metrics=[
                f"Top product revenue: INR {top_product.revenue:,.0f}",
                f"Top product margin: {top_product.gross_margin}%",
                f"Top region: {top_region.region}",
            ],
            recommended_actions=[
                "Prioritize products with high revenue but deteriorating gross margin.",
                "Compare category return rates before changing promotions.",
                "Review SKU-level demand forecasts for the next 30 days.",
            ],
        )

    return InsightResponse(
        answer=(
            f"Revenue is {revenue_kpi.delta}% versus the previous 30 days, with "
            f"{top_region.region} leading regional performance. The strongest immediate "
            "decision area is inventory, because stockout risk can affect service levels quickly."
        ),
        confidence=0.8,
        supporting_metrics=[
            f"Revenue: INR {revenue_kpi.value:,.0f}",
            f"Best region: {top_region.region} at INR {top_region.revenue:,.0f}",
            f"Top product: {top_product.product_name}",
        ],
        recommended_actions=[
            "Review critical replenishment alerts daily.",
            "Track revenue anomalies by region and category.",
            "Use forecast confidence intervals for procurement planning.",
        ],
    )
