from __future__ import annotations

from collections import defaultdict
from datetime import datetime, timezone
import statistics
from uuid import uuid4

from app.models.schemas import Anomaly
from app.services.sample_data import store


def detect_anomalies() -> list[Anomaly]:
    anomalies: list[Anomaly] = []
    revenue_by_region_category: dict[tuple[str, str], list[tuple[object, float]]] = defaultdict(list)
    returns_by_region_category: dict[tuple[str, str], list[tuple[object, float]]] = defaultdict(list)

    for row in store.sales:
        key = (row["region"], row["category"])
        revenue_by_region_category[key].append((row["date"], row["revenue"]))
        returns_by_region_category[key].append((row["date"], float(row["returns"])))

    for key, values in revenue_by_region_category.items():
        anomalies.extend(_series_anomalies(key, values, "Revenue", "sales drop"))
    for key, values in returns_by_region_category.items():
        anomalies.extend(_series_anomalies(key, values, "Returns", "returns spike"))

    severity_order = {"high": 0, "medium": 1, "low": 2}
    return sorted(anomalies, key=lambda item: (severity_order[item.severity], -item.observed_value))[:18]


def _series_anomalies(
    key: tuple[str, str],
    values: list[tuple[object, float]],
    metric: str,
    anomaly_type: str,
) -> list[Anomaly]:
    region, category = key
    sorted_values = sorted(values, key=lambda item: item[0])
    recent = sorted_values[-14:]
    baseline = [value for _, value in sorted_values[-74:-14]]
    if len(baseline) < 14:
        return []
    mean = statistics.mean(baseline)
    stdev = statistics.stdev(baseline) or 1
    found: list[Anomaly] = []
    for _, observed in recent:
        z = (observed - mean) / stdev
        if metric == "Revenue" and z < -2.1:
            severity = "high" if z < -2.8 else "medium"
        elif metric == "Returns" and z > 2.3:
            severity = "high" if z > 3.0 else "medium"
        else:
            continue
        found.append(
            Anomaly(
                id=str(uuid4()),
                detected_at=datetime.now(timezone.utc),
                anomaly_type=anomaly_type,
                entity=f"{region} / {category}",
                metric=metric,
                observed_value=round(observed, 2),
                expected_value=round(mean, 2),
                severity=severity,  # type: ignore[arg-type]
                explanation=(
                    f"{metric} for {category} in {region} deviated "
                    f"{abs(z):.1f} standard deviations from the trailing baseline."
                ),
            )
        )
    return found
