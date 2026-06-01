from __future__ import annotations

from dataclasses import dataclass
from datetime import date, datetime, timedelta, timezone
import math
import random
from typing import TypedDict


class SalesRecord(TypedDict):
    date: date
    product_id: str
    product_name: str
    category: str
    region: str
    store_id: str
    units_sold: int
    unit_price: float
    revenue: float
    profit: float
    orders: int
    returns: int
    promotion: bool


class InventoryRecord(TypedDict):
    product_id: str
    product_name: str
    category: str
    region: str
    current_stock: int
    lead_time_days: int
    safety_stock: int


class CustomerRecord(TypedDict):
    customer_id: str
    region: str
    segment: str
    orders_90d: int
    days_since_last_order: int
    return_rate: float
    churn_probability: float
    lifetime_value: float


PRODUCTS = [
    ("P-1001", "AeroFit Smart Watch", "Electronics", 4999, 0.31),
    ("P-1002", "Nimbus Wireless Earbuds", "Electronics", 2799, 0.34),
    ("P-2001", "DailyFresh Basmati Rice 5kg", "Grocery", 640, 0.16),
    ("P-2002", "Urban Basket Cooking Oil 1L", "Grocery", 185, 0.14),
    ("P-3001", "TrailPro Running Shoes", "Fashion", 3499, 0.38),
    ("P-3002", "CottonCloud T-Shirts Pack", "Fashion", 899, 0.42),
    ("P-4001", "HomeEase Detergent 2kg", "Household", 310, 0.21),
    ("P-4002", "Sparkle Dishwash Gel", "Household", 175, 0.19),
    ("P-5001", "GlowCare Vitamin C Serum", "Beauty", 799, 0.46),
    ("P-5002", "HerbalShield Shampoo", "Beauty", 360, 0.32),
    ("P-6001", "QuickBite Protein Bars", "Health", 120, 0.27),
    ("P-6002", "NutriMax Multivitamins", "Health", 560, 0.35),
]

REGIONS = [
    ("Bengaluru", 1.16),
    ("Delhi NCR", 1.12),
    ("Mumbai", 1.18),
    ("Kolkata", 0.86),
    ("Hyderabad", 1.04),
    ("Chennai", 0.98),
    ("Pune", 1.01),
    ("Ahmedabad", 0.92),
]


@dataclass
class RetailDataStore:
    days: int = 180
    seed: int = 42

    def __post_init__(self) -> None:
        self._random = random.Random(self.seed)
        self._sales = self._build_sales()
        self._inventory = self._build_inventory()
        self._customers = self._build_customers()

    @property
    def sales(self) -> list[SalesRecord]:
        return self._sales

    @property
    def inventory(self) -> list[InventoryRecord]:
        return self._inventory

    @property
    def customers(self) -> list[CustomerRecord]:
        return self._customers

    def _build_sales(self) -> list[SalesRecord]:
        today = date.today()
        start = today - timedelta(days=self.days - 1)
        records: list[SalesRecord] = []

        category_base = {
            "Electronics": 34,
            "Grocery": 96,
            "Fashion": 42,
            "Household": 68,
            "Beauty": 51,
            "Health": 58,
        }

        for day_index in range(self.days):
            current = start + timedelta(days=day_index)
            weekday_boost = 1.14 if current.weekday() in (5, 6) else 1.0
            seasonality = 1 + 0.14 * math.sin((day_index / 30) * math.pi)
            trend = 1 + (day_index / self.days) * 0.12

            for product_id, product_name, category, unit_price, margin in PRODUCTS:
                for region, region_factor in REGIONS:
                    promotion = self._is_promotion(day_index, category)
                    promo_boost = 1.25 if promotion else 1
                    kolkata_shock = (
                        0.74
                        if region == "Kolkata"
                        and category == "Electronics"
                        and day_index > self.days - 35
                        else 1
                    )
                    base = category_base[category] * region_factor * weekday_boost
                    mean_units = base * seasonality * trend * promo_boost * kolkata_shock
                    noise = self._random.gauss(0, mean_units * 0.16)
                    units = max(1, int(mean_units + noise))
                    return_rate = 0.018 + (0.035 if category == "Fashion" else 0)
                    if region == "Kolkata" and category == "Electronics" and day_index > self.days - 35:
                        return_rate += 0.028
                    returns = max(0, int(units * return_rate + self._random.random() * 2))
                    discount = 0.91 if promotion else 1.0
                    revenue = units * unit_price * discount
                    profit = revenue * margin - returns * unit_price * 0.42
                    orders = max(1, int(units / (1.2 + self._random.random() * 0.9)))
                    records.append(
                        SalesRecord(
                            date=current,
                            product_id=product_id,
                            product_name=product_name,
                            category=category,
                            region=region,
                            store_id=f"{region[:3].upper()}-{self._random.randint(1, 7):02d}",
                            units_sold=units,
                            unit_price=float(unit_price),
                            revenue=round(revenue, 2),
                            profit=round(profit, 2),
                            orders=orders,
                            returns=returns,
                            promotion=promotion,
                        )
                    )
        return records

    def _build_inventory(self) -> list[InventoryRecord]:
        recent_sales = [row for row in self._sales if row["date"] >= date.today() - timedelta(days=21)]
        demand_by_key: dict[tuple[str, str], float] = {}
        names: dict[str, tuple[str, str]] = {}
        for row in recent_sales:
            key = (row["product_id"], row["region"])
            demand_by_key[key] = demand_by_key.get(key, 0) + row["units_sold"] / 21
            names[row["product_id"]] = (row["product_name"], row["category"])

        inventory: list[InventoryRecord] = []
        for product_id, region in sorted(demand_by_key):
            product_name, category = names[product_id]
            daily_demand = demand_by_key[(product_id, region)]
            lead_time = self._random.randint(3, 9)
            coverage = self._random.choice([3.8, 5.2, 8.5, 13.5, 19.0, 27.0])
            stock = max(0, int(daily_demand * coverage + self._random.gauss(0, daily_demand * 0.8)))
            safety_stock = int(daily_demand * max(lead_time * 0.65, 3))
            inventory.append(
                InventoryRecord(
                    product_id=product_id,
                    product_name=product_name,
                    category=category,
                    region=region,
                    current_stock=stock,
                    lead_time_days=lead_time,
                    safety_stock=safety_stock,
                )
            )
        return inventory

    def _build_customers(self) -> list[CustomerRecord]:
        segments = ["Loyal", "High Value", "Discount Driven", "At Risk", "New"]
        customers: list[CustomerRecord] = []
        for index in range(1, 1201):
            region = self._random.choice([region for region, _ in REGIONS])
            segment = self._random.choices(
                segments,
                weights=[28, 14, 25, 17, 16],
                k=1,
            )[0]
            orders = max(0, int(self._random.gauss(7, 4)))
            inactivity = max(1, int(self._random.expovariate(1 / 22)))
            return_rate = min(0.45, max(0, self._random.gauss(0.045, 0.035)))
            churn = min(
                0.97,
                max(
                    0.03,
                    0.18
                    + inactivity / 150
                    + return_rate * 0.9
                    - min(orders, 15) * 0.018
                    + (0.18 if segment == "At Risk" else 0),
                ),
            )
            customers.append(
                CustomerRecord(
                    customer_id=f"C-{index:05d}",
                    region=region,
                    segment=segment,
                    orders_90d=orders,
                    days_since_last_order=inactivity,
                    return_rate=round(return_rate, 3),
                    churn_probability=round(churn, 3),
                    lifetime_value=round(self._random.uniform(1800, 82000) * (1 + orders / 20), 2),
                )
            )
        return customers

    def _is_promotion(self, day_index: int, category: str) -> bool:
        if category in {"Electronics", "Fashion"} and day_index % 45 in range(4, 11):
            return True
        if category == "Grocery" and day_index % 30 in range(0, 4):
            return True
        return False


store = RetailDataStore()
