import uuid
import pandas as pd
import io
from typing import Dict, Tuple, Any

from app.schemas.analysis import CleaningOptions, CleaningResponse, CleaningLogEntry
from app.services.analysis_service import get_cached
from app.analysis.modules.cleaner import apply_cleaning

# In-memory store for cleaned DataFrames (keyed by download_token)
_cleaned_store: Dict[str, bytes] = {}


def run_cleaning(options: CleaningOptions) -> CleaningResponse:
    result = get_cached(options.session_id)
    if result is None:
        raise ValueError("Session not found. Please re-upload your CSV.")

    # Rebuild DataFrame from the cached analysis result
    # We store raw DF data alongside analysis — but since we don't cache raw df,
    # we reconstruct from column info (limited). Instead store raw df in analysis_service.
    from app.services.analysis_service import get_cached_df
    df = get_cached_df(options.session_id)
    if df is None:
        raise ValueError("Raw data not found. Please re-upload your CSV.")

    missing_before = int(df.isnull().sum().sum())
    original_rows, original_cols = df.shape

    cleaned_df, log_entries = apply_cleaning(df, options.model_dump())

    missing_after = int(cleaned_df.isnull().sum().sum())

    # Serialize cleaned CSV to bytes and store
    buf = io.StringIO()
    cleaned_df.to_csv(buf, index=False)
    csv_bytes = buf.getvalue().encode("utf-8")

    download_token = str(uuid.uuid4())
    _cleaned_store[download_token] = csv_bytes

    log = [CleaningLogEntry(**e) for e in log_entries]

    return CleaningResponse(
        original_rows=original_rows,
        original_cols=original_cols,
        cleaned_rows=len(cleaned_df),
        cleaned_cols=len(cleaned_df.columns),
        missing_before=missing_before,
        missing_after=missing_after,
        log=log,
        download_token=download_token,
    )


def get_cleaned_csv(download_token: str) -> bytes | None:
    return _cleaned_store.get(download_token)
