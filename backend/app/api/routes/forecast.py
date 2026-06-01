from fastapi import APIRouter, Depends, HTTPException, Query, status

from app.api.deps import get_current_user
from app.models.schemas import ForecastResponse, UserProfile
from app.services.forecasting import get_demand_forecast


router = APIRouter(prefix="/forecast", tags=["forecasting"])


@router.get("/demand", response_model=ForecastResponse)
def demand_forecast(
    product_id: str | None = Query(default="P-1001"),
    region: str | None = Query(default=None),
    horizon_days: int = Query(default=30, ge=7, le=90),
    _: UserProfile = Depends(get_current_user),
) -> ForecastResponse:
    try:
        return get_demand_forecast(product_id=product_id, region=region, horizon_days=horizon_days)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc
