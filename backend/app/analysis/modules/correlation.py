import pandas as pd
import numpy as np
from app.schemas.analysis import CorrelationResult
from app.analysis.utils.dtype_utils import get_numeric_columns


def analyze_correlation(df: pd.DataFrame) -> CorrelationResult:
    numeric_cols = get_numeric_columns(df)

    if len(numeric_cols) < 2:
        return CorrelationResult(matrix={}, high_correlation_pairs=[], columns=[])

    corr_df = df[numeric_cols].corr(method="pearson")
    corr_df = corr_df.round(4)

    # Replace NaN with 0
    corr_df = corr_df.fillna(0)

    matrix = {col: corr_df[col].to_dict() for col in corr_df.columns}

    # Find high correlation pairs (|r| > 0.85, excluding self)
    high_pairs = []
    seen = set()
    for i, col1 in enumerate(numeric_cols):
        for col2 in numeric_cols[i + 1:]:
            corr_val = corr_df.loc[col1, col2]
            if abs(corr_val) >= 0.85:
                key = tuple(sorted([col1, col2]))
                if key not in seen:
                    seen.add(key)
                    high_pairs.append({
                        "col1": col1,
                        "col2": col2,
                        "correlation": round(float(corr_val), 4),
                        "strength": "very strong" if abs(corr_val) > 0.95 else "strong",
                    })

    return CorrelationResult(
        matrix=matrix,
        high_correlation_pairs=sorted(high_pairs, key=lambda x: abs(x["correlation"]), reverse=True),
        columns=numeric_cols,
    )
