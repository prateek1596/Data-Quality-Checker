import pandas as pd
from app.schemas.analysis import ImbalanceResult
from app.analysis.utils.dtype_utils import get_target_column


def analyze_imbalance(df: pd.DataFrame) -> ImbalanceResult:
    target_col = get_target_column(df)

    if target_col is None:
        return ImbalanceResult(
            target_column=None,
            class_counts={},
            class_pcts={},
            imbalance_ratio=1.0,
            is_imbalanced=False,
            recommendation="No target column detected. Manually specify one.",
        )

    counts = df[target_col].value_counts()
    total = len(df[target_col].dropna())
    pcts = (counts / total * 100).round(2)

    class_counts = {str(k): int(v) for k, v in counts.items()}
    class_pcts = {str(k): float(v) for k, v in pcts.items()}

    max_count = counts.max()
    min_count = counts.min()
    ratio = round(max_count / max(min_count, 1), 2)
    is_imbalanced = ratio > 1.5

    if ratio <= 1.5:
        recommendation = "Dataset is balanced. No resampling needed."
    elif ratio <= 3:
        recommendation = "Mild imbalance. Consider class_weight='balanced' in your model."
    elif ratio <= 10:
        recommendation = "Moderate imbalance. Use SMOTE oversampling on the minority class."
    else:
        recommendation = f"Severe imbalance ({ratio:.1f}:1). Use SMOTE + Tomek Links or collect more minority samples."

    return ImbalanceResult(
        target_column=target_col,
        class_counts=class_counts,
        class_pcts=class_pcts,
        imbalance_ratio=ratio,
        is_imbalanced=is_imbalanced,
        recommendation=recommendation,
    )
