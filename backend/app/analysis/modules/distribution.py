import pandas as pd
import numpy as np
from app.schemas.analysis import DistributionResult
from app.analysis.utils.dtype_utils import get_numeric_columns


def analyze_distribution(df: pd.DataFrame) -> DistributionResult:
    numeric_cols = get_numeric_columns(df)
    columns = []

    for col in numeric_cols:
        series = df[col].dropna()
        if len(series) < 3:
            continue

        # Histogram bins (up to 30 bins)
        counts, bin_edges = np.histogram(series, bins=min(30, len(series.unique())))
        bins = [
            {"x0": round(float(bin_edges[i]), 4), "x1": round(float(bin_edges[i + 1]), 4), "count": int(counts[i])}
            for i in range(len(counts))
        ]

        skewness = round(float(series.skew()), 4)
        kurtosis = round(float(series.kurtosis()), 4)

        # Normality label
        if abs(skewness) < 0.5:
            shape = "approximately normal"
        elif skewness > 1:
            shape = "right-skewed (positive)"
        elif skewness < -1:
            shape = "left-skewed (negative)"
        else:
            shape = "slightly skewed"

        columns.append({
            "name": col,
            "bins": bins,
            "skewness": skewness,
            "kurtosis": kurtosis,
            "shape": shape,
            "mean": round(float(series.mean()), 4),
            "std": round(float(series.std()), 4),
            "min": round(float(series.min()), 4),
            "max": round(float(series.max()), 4),
            "count": int(len(series)),
        })

    return DistributionResult(columns=columns)
