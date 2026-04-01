from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.api.routes import analyze, report, health

app = FastAPI(
    title="Dataset Quality Checker API",
    version="1.0.0",
    description="Upload CSVs and get comprehensive data quality analysis.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router, tags=["Health"])
app.include_router(analyze.router, prefix="/api/v1", tags=["Analysis"])
app.include_router(report.router, prefix="/api/v1", tags=["Report"])
