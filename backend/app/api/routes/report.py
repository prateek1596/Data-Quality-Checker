from fastapi import APIRouter, HTTPException
from fastapi.responses import Response
from app.services.analysis_service import get_cached
from app.services.report_service import generate_pdf

router = APIRouter()

@router.get("/report/{session_id}")
async def download_report(session_id: str):
    result = get_cached(session_id)
    if not result:
        raise HTTPException(status_code=404, detail="Session not found. Please re-upload your CSV.")
    pdf_bytes = generate_pdf(result)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="dqc-report-{session_id[:8]}.pdf"'},
    )
