from fastapi import APIRouter, Depends

from app.api.deps import get_current_user
from app.models.schemas import Anomaly, UserProfile
from app.services.anomalies import detect_anomalies


router = APIRouter(prefix="/anomalies", tags=["anomalies"])


@router.get("", response_model=list[Anomaly])
def anomalies(_: UserProfile = Depends(get_current_user)) -> list[Anomaly]:
    return detect_anomalies()
