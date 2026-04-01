import time
import uuid
import pandas as pd
from typing import Dict, Any

from app.schemas.analysis import AnalysisResponse, ColumnInfo
from app.analysis.modules.missing_values import analyze_missing_values
from app.analysis.modules.outlier_detector import detect_outliers
from app.analysis.modules.class_imbalance import analyze_imbalance
from app.analysis.modules.shap_analyzer import analyze_shap
from app.analysis.modules.correlation import analyze_correlation
from app.analysis.modules.distribution import analyze_distribution
from app.analysis.utils.dtype_utils import infer_column_type

# In-memory session cache
_cache: Dict[str, AnalysisResponse] = {}


def get_cached(session_id: str) -> AnalysisResponse | None:
    return _cache.get(session_id)


def run_analysis(df: pd.DataFrame, filename: str) -> AnalysisResponse:
    start = time.time()
    session_id = str(uuid.uuid4())

    # Column info
    column_info = []
    for col in df.columns:
        series = df[col]
        sample_values = series.dropna().head(5).tolist()
        # Make JSON-safe
        sample_values = [str(v) if not isinstance(v, (int, float, bool, type(None))) else v
                         for v in sample_values]
        column_info.append(ColumnInfo(
            name=col,
            dtype=str(series.dtype),
            inferred_type=infer_column_type(series),
            missing_count=int(series.isnull().sum()),
            missing_pct=round(series.isnull().mean() * 100, 2),
            unique_count=int(series.nunique()),
            sample_values=sample_values,
        ))

    missing = analyze_missing_values(df)
    outliers = detect_outliers(df)
    imbalance = analyze_imbalance(df)
    shap = analyze_shap(df)
    correlation = analyze_correlation(df)
    distribution = analyze_distribution(df)

    elapsed = round(time.time() - start, 2)

    result = AnalysisResponse(
        session_id=session_id,
        filename=filename,
        rows=len(df),
        cols=len(df.columns),
        column_info=column_info,
        missing_values=missing,
        outliers=outliers,
        imbalance=imbalance,
        shap=shap,
        correlation=correlation,
        distribution=distribution,
        analysis_time_sec=elapsed,
    )

    _cache[session_id] = result
    return result
