from fastapi import APIRouter, Depends

from app.api.deps import get_current_user
from app.models.schemas import ExecutiveDashboard, UserProfile
from app.services.analytics import get_executive_dashboard


router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("/executive", response_model=ExecutiveDashboard)
def executive_dashboard(_: UserProfile = Depends(get_current_user)) -> ExecutiveDashboard:
    return get_executive_dashboard()
