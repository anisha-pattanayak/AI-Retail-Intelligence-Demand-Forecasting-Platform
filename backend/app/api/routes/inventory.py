from fastapi import APIRouter, Depends

from app.api.deps import get_current_user
from app.models.schemas import InventoryAlert, UserProfile
from app.services.inventory import get_inventory_alerts


router = APIRouter(prefix="/inventory", tags=["inventory"])


@router.get("/alerts", response_model=list[InventoryAlert])
def inventory_alerts(_: UserProfile = Depends(get_current_user)) -> list[InventoryAlert]:
    return get_inventory_alerts()
