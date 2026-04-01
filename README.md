# Dataset Quality Checker

Drag-and-drop CSV profiler with missing value analysis, outlier detection,
class imbalance, SHAP feature importance, and PDF report export.

## Quick start (Docker)
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
docker compose up --build
# Open http://localhost
```

## Dev mode (no Docker)
```bash
bash scripts/dev.sh
# Backend: http://localhost:8000/docs
# Frontend: http://localhost:5173
```

## Generate test data
```bash
python scripts/seed_sample.py
# Creates sample_dirty.csv — upload this to test all features
```

## Stack
- **Frontend**: React 18 + Vite + TailwindCSS + Recharts + Zustand
- **Backend**: FastAPI + pandas + scikit-learn + SHAP + ReportLab
- **Infra**: Docker Compose + Nginx (same as Disease Prediction System)
