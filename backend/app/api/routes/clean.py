from fastapi import APIRouter, HTTPException
from fastapi.responses import Response
from app.schemas.analysis import CleaningOptions, CleaningResponse
from app.services.cleaning_service import run_cleaning, get_cleaned_csv

router = APIRouter()


@router.post("/clean", response_model=CleaningResponse)
async def clean_dataset(options: CleaningOptions):
    try:
        result = run_cleaning(options)
        return result
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get("/clean/download/{download_token}")
async def download_cleaned_csv(download_token: str):
    csv_bytes = get_cleaned_csv(download_token)
    if not csv_bytes:
        raise HTTPException(status_code=404, detail="Download token not found or expired.")
    return Response(
        content=csv_bytes,
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="cleaned_{download_token[:8]}.csv"'},
    )
