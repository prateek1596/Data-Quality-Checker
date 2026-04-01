from fastapi import APIRouter, UploadFile, File, Depends
from app.core.dependencies import validate_csv_upload
from app.services.csv_service import parse_csv
from app.services.analysis_service import run_analysis
from app.schemas.analysis import AnalysisResponse

router = APIRouter()

@router.post("/analyze", response_model=AnalysisResponse)
async def analyze_csv(file: UploadFile = File(...)):
    validated = await validate_csv_upload(file)
    df = await parse_csv(validated)
    result = run_analysis(df, file.filename)
    return result
