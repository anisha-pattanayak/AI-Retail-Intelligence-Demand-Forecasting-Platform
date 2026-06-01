from __future__ import annotations

import csv
from io import StringIO

from fastapi import APIRouter, Depends, File, UploadFile

from app.api.deps import get_current_user
from app.models.schemas import UploadResult, UserProfile


router = APIRouter(prefix="/ingestion", tags=["ingestion"])

EXPECTED_COLUMNS = {
    "order_id",
    "order_date",
    "product_id",
    "region",
    "units_sold",
    "unit_price",
}


@router.post("/sales", response_model=UploadResult)
async def upload_sales(
    file: UploadFile = File(...),
    _: UserProfile = Depends(get_current_user),
) -> UploadResult:
    raw = await file.read()
    warnings: list[str] = []
    try:
        text = raw.decode("utf-8-sig")
        reader = csv.DictReader(StringIO(text))
        columns = set(reader.fieldnames or [])
        missing = sorted(EXPECTED_COLUMNS - columns)
        rows = list(reader)
    except UnicodeDecodeError:
        return UploadResult(
            filename=file.filename or "upload",
            accepted_rows=0,
            rejected_rows=0,
            schema_status="invalid",
            warnings=["Only UTF-8 CSV uploads are supported in the current build."],
        )

    if missing:
        return UploadResult(
            filename=file.filename or "upload",
            accepted_rows=0,
            rejected_rows=len(rows),
            schema_status="invalid",
            warnings=[f"Missing required columns: {', '.join(missing)}"],
        )

    rejected = 0
    for row in rows:
        try:
            int(row.get("units_sold", ""))
            float(row.get("unit_price", ""))
        except ValueError:
            rejected += 1
    if rejected:
        warnings.append(f"{rejected} rows failed numeric validation.")

    return UploadResult(
        filename=file.filename or "upload",
        accepted_rows=len(rows) - rejected,
        rejected_rows=rejected,
        schema_status="warnings" if warnings else "valid",
        warnings=warnings,
    )
