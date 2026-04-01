import pandas as pd
import numpy as np
from typing import Dict, Any
from app.schemas.analysis import MissingValueResult


def analyze_missing_values(df: pd.DataFrame) -> MissingValueResult:
    total_cells = df.shape[0] * df.shape[1]
    total_missing = int(df.isnull().sum().sum())
    total_missing_pct = round(total_missing / max(total_cells, 1) * 100, 2)

    columns = []
    for col in df.columns:
        missing_count = int(df[col].isnull().sum())
        missing_pct = round(missing_count / len(df) * 100, 2)
        columns.append({
            "name": col,
            "missing_count": missing_count,
            "missing_pct": missing_pct,
            "dtype": str(df[col].dtype),
        })

    # Heatmap: binary matrix (1=missing) for first 100 rows, up to 20 cols
    sample_df = df.iloc[:100, :20]
    heatmap_data = sample_df.isnull().astype(int).values.tolist()
    heatmap_columns = list(sample_df.columns)

    # Imputation suggestions
    suggestions = {}
    for col in df.columns:
        missing_pct = df[col].isnull().mean() * 100
        if missing_pct == 0:
            continue
        if pd.api.types.is_numeric_dtype(df[col]):
            skew = abs(df[col].skew()) if df[col].notna().sum() > 0 else 0
            if missing_pct < 5:
                suggestions[col] = "median" if skew > 1 else "mean"
            elif missing_pct < 30:
                suggestions[col] = "KNN imputation"
            else:
                suggestions[col] = "drop column (>30% missing)"
        else:
            suggestions[col] = "mode" if missing_pct < 20 else "drop column"

    return MissingValueResult(
        total_missing=total_missing,
        total_missing_pct=total_missing_pct,
        columns=columns,
        heatmap_data=heatmap_data,
        heatmap_columns=heatmap_columns,
        imputation_suggestions=suggestions,
    )
