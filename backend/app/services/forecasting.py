from __future__ import annotations

from collections import defaultdict
from datetime import date, timedelta
import statistics

from app.models.schemas import ForecastPoint, ForecastResponse
from app.services.sample_data import store


def get_demand_forecast(
    product_id: str | None = None,
    region: str | None = None,
    horizon_days: int = 30,
) -> ForecastResponse:
    product_id = product_id or "P-1001"
    rows = [
        row
        for row in store.sales
        if row["product_id"] == product_id and (region is None or row["region"] == region)
    ]
    if not rows:
        raise ValueError("No sales history found for selected forecast scope")

    daily = defaultdict(float)
    for row in rows:
        daily[row["date"]] += row["units_sold"]
    history_values = sorted(daily.items())[-90:]
    values = [value for _, value in history_values]
    recent = values[-28:]
    prior = values[-56:-28] or recent
    base = statistics.mean(recent)
    trend_per_day = (statistics.mean(recent) - statistics.mean(prior)) / 28
    volatility = statistics.stdev(recent) if len(recent) > 2 else max(base * 0.12, 1)
    weekday_factor = _weekday_factor(history_values)

    forecast: list[ForecastPoint] = []
    last_date = history_values[-1][0]
    for step in range(1, horizon_days + 1):
        next_date = last_date + timedelta(days=step)
        predicted = max(1, base + trend_per_day * step)
        predicted *= weekday_factor.get(next_date.weekday(), 1)
        margin = 1.42 * volatility * (1 + step / (horizon_days * 2))
        forecast.append(
            ForecastPoint(
                date=next_date,
                predicted_units=round(predicted, 2),
                lower_bound=round(max(0, predicted - margin), 2),
                upper_bound=round(predicted + margin, 2),
            )
        )

    history = [
        ForecastPoint(
            date=day,
            predicted_units=round(units, 2),
            lower_bound=round(units, 2),
            upper_bound=round(units, 2),
        )
        for day, units in history_values[-30:]
    ]
    return ForecastResponse(
        scope="product-region" if region else "product",
        product_id=product_id,
        region=region,
        horizon_days=horizon_days,
        model="seasonal-moving-average-v1",
        confidence=0.84,
        history=history,
        forecast=forecast,
    )


def _weekday_factor(history_values: list[tuple[date, float]]) -> dict[int, float]:
    overall = statistics.mean([value for _, value in history_values])
    by_weekday: dict[int, list[float]] = defaultdict(list)
    for day, value in history_values:
        by_weekday[day.weekday()].append(value)
    return {
        weekday: max(0.75, min(1.3, statistics.mean(values) / max(overall, 1)))
        for weekday, values in by_weekday.items()
    }
