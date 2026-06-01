from fastapi import APIRouter, Depends

from app.api.deps import get_current_user
from app.models.schemas import AIQuery, InsightResponse, UserProfile
from app.services.ai_insights import answer_business_question


router = APIRouter(prefix="/ai", tags=["ai insights"])


@router.post("/query", response_model=InsightResponse)
def query(payload: AIQuery, _: UserProfile = Depends(get_current_user)) -> InsightResponse:
    return answer_business_question(payload.question)
