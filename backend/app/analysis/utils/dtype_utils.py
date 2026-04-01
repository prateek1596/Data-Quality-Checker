import pandas as pd
import numpy as np


def infer_column_type(series: pd.Series) -> str:
    """Infer semantic type: numeric, categorical, datetime, text, id."""
    if pd.api.types.is_datetime64_any_dtype(series):
        return "datetime"

    non_null = series.dropna()
    if len(non_null) == 0:
        return "unknown"

    # Try parsing as datetime if object
    if series.dtype == object:
        try:
            pd.to_datetime(non_null.head(20), infer_datetime_format=True)
            return "datetime"
        except Exception:
            pass

    if pd.api.types.is_numeric_dtype(series):
        n_unique = series.nunique()
        n_total = len(series.dropna())

        # True ID: integer-like, all unique, no decimals
        if (series.dtype in [int, 'int64', 'int32'] and
                n_unique == n_total and n_total > 50):
            return "id"

        # Float continuous column → numeric (even if all unique)
        if pd.api.types.is_float_dtype(series):
            # Low cardinality float (like 0.0/1.0) → categorical
            if n_unique <= 10:
                return "categorical"
            return "numeric"

        # Integer with low cardinality → categorical
        if n_unique <= 10:
            return "categorical"

        # Integer with moderate cardinality
        unique_ratio = n_unique / max(n_total, 1)
        if unique_ratio > 0.95 and n_total > 50:
            return "id"

        return "numeric"

    # Object dtype
    unique_ratio = series.nunique() / max(len(series), 1)
    avg_len = non_null.astype(str).str.len().mean()

    if unique_ratio > 0.9 and avg_len > 30:
        return "text"
    if series.nunique() <= 50:
        return "categorical"
    return "text"


def get_numeric_columns(df: pd.DataFrame) -> list:
    return [c for c in df.columns if infer_column_type(df[c]) == "numeric"]


def get_categorical_columns(df: pd.DataFrame) -> list:
    return [c for c in df.columns if infer_column_type(df[c]) == "categorical"]


def get_target_column(df: pd.DataFrame) -> str | None:
    """Heuristically detect a binary/categorical target column."""
    candidates = ["target", "label", "outcome", "class", "y", "diagnosis",
                  "result", "status", "disease", "prediction"]
    lower_cols = {c.lower(): c for c in df.columns}
    for cand in candidates:
        if cand in lower_cols:
            return lower_cols[cand]

    # Fall back: last column if low cardinality
    last = df.columns[-1]
    if df[last].nunique() <= 20:
        return last
    return None
