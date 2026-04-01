import pandas as pd
import numpy as np
from app.schemas.analysis import OutlierResult
from app.analysis.utils.dtype_utils import get_numeric_columns


def detect_outliers(df: pd.DataFrame) -> OutlierResult:
    numeric_cols = get_numeric_columns(df)
    flagged_set = set()
    column_stats = []

    for col in numeric_cols:
        series = df[col].dropna()
        if len(series) < 4:
            continue

        # IQR method
        Q1 = series.quantile(0.25)
        Q3 = series.quantile(0.75)
        IQR = Q3 - Q1
        lower_iqr = Q1 - 1.5 * IQR
        upper_iqr = Q3 + 1.5 * IQR

        # Z-score method
        mean, std = series.mean(), series.std()
        z_lower = mean - 3 * std
        z_upper = mean + 3 * std

        # Union of both methods
        iqr_mask = (df[col] < lower_iqr) | (df[col] > upper_iqr)
        z_mask = (df[col] < z_lower) | (df[col] > z_upper)
        combined_mask = iqr_mask | z_mask

        flagged_indices = df.index[combined_mask & df[col].notna()].tolist()
        flagged_set.update(flagged_indices)

        # Boxplot data
        column_stats.append({
            "name": col,
            "flagged_count": int(combined_mask.sum()),
            "flagged_pct": round(combined_mask.mean() * 100, 2),
            "iqr_lower": round(float(lower_iqr), 4),
            "iqr_upper": round(float(upper_iqr), 4),
            "z_lower": round(float(z_lower), 4),
            "z_upper": round(float(z_upper), 4),
            "min": round(float(df[col].min()), 4),
            "max": round(float(df[col].max()), 4),
            "q1": round(float(Q1), 4),
            "q3": round(float(Q3), 4),
            "median": round(float(series.median()), 4),
            "mean": round(float(mean), 4),
        })

    return OutlierResult(
        total_flagged_rows=len(flagged_set),
        columns=column_stats,
        flagged_row_indices=sorted(list(flagged_set))[:500],  # cap at 500
        method="IQR (1.5x) + Z-score (3σ) union",
    )
