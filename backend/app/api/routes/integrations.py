from fastapi import APIRouter, Depends

from app.api.deps import get_current_user
from app.models.schemas import IntegrationStatus, UserProfile
from app.services.integrations import get_integration_status


router = APIRouter(prefix="/integrations", tags=["integrations"])


@router.get("/status", response_model=IntegrationStatus)
def integration_status(_: UserProfile = Depends(get_current_user)) -> IntegrationStatus:
    return get_integration_status()
