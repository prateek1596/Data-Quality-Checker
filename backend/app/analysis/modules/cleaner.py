import pandas as pd
import numpy as np
from typing import Dict, Any, List


def apply_cleaning(df: pd.DataFrame, options: Dict[str, Any]) -> tuple[pd.DataFrame, List[Dict]]:
    """
    Apply selected cleaning operations to df.
    Returns (cleaned_df, change_log).
    """
    cleaned = df.copy()
    log = []

    original_rows = len(cleaned)
    original_cols = list(cleaned.columns)

    # 1. Drop duplicate rows
    if options.get("drop_duplicates", False):
        before = len(cleaned)
        cleaned = cleaned.drop_duplicates()
        dropped = before - len(cleaned)
        if dropped > 0:
            log.append({
                "operation": "drop_duplicates",
                "description": f"Removed {dropped} duplicate rows",
                "affected": dropped,
                "severity": "info",
            })

    # 2. Drop columns with too many missing values
    drop_threshold = options.get("drop_cols_missing_pct", None)
    if drop_threshold is not None:
        cols_to_drop = [
            c for c in cleaned.columns
            if cleaned[c].isnull().mean() * 100 >= drop_threshold
        ]
        if cols_to_drop:
            cleaned = cleaned.drop(columns=cols_to_drop)
            log.append({
                "operation": "drop_high_missing_cols",
                "description": f"Dropped {len(cols_to_drop)} column(s) with ≥{drop_threshold}% missing: {', '.join(cols_to_drop)}",
                "affected": len(cols_to_drop),
                "severity": "warning",
            })

    # 3. Impute missing values
    impute_strategy = options.get("impute_strategy", None)  # "median", "mean", "mode"
    if impute_strategy:
        imputed_cols = []
        for col in cleaned.columns:
            missing = cleaned[col].isnull().sum()
            if missing == 0:
                continue

            if pd.api.types.is_numeric_dtype(cleaned[col]):
                if impute_strategy == "median":
                    fill_val = cleaned[col].median()
                elif impute_strategy == "mean":
                    fill_val = cleaned[col].mean()
                else:  # mode
                    mode = cleaned[col].mode()
                    fill_val = mode[0] if len(mode) > 0 else 0
                cleaned[col] = cleaned[col].fillna(fill_val)
                imputed_cols.append(f"{col} ({missing} cells → {impute_strategy}={round(float(fill_val), 3)})")
            else:
                # Categorical: always use mode
                mode = cleaned[col].mode()
                if len(mode) > 0:
                    cleaned[col] = cleaned[col].fillna(mode[0])
                    imputed_cols.append(f"{col} ({missing} cells → mode='{mode[0]}')")

        if imputed_cols:
            log.append({
                "operation": "impute_missing",
                "description": f"Imputed missing values in {len(imputed_cols)} column(s) using {impute_strategy}",
                "details": imputed_cols,
                "affected": len(imputed_cols),
                "severity": "info",
            })

    # 4. Cap outliers (IQR method — winsorize to [Q1-1.5*IQR, Q3+1.5*IQR])
    if options.get("cap_outliers", False):
        capped_cols = []
        for col in cleaned.columns:
            if not pd.api.types.is_numeric_dtype(cleaned[col]):
                continue
            Q1 = cleaned[col].quantile(0.25)
            Q3 = cleaned[col].quantile(0.75)
            IQR = Q3 - Q1
            lower = Q1 - 1.5 * IQR
            upper = Q3 + 1.5 * IQR
            before_outliers = ((cleaned[col] < lower) | (cleaned[col] > upper)).sum()
            if before_outliers > 0:
                cleaned[col] = cleaned[col].clip(lower=lower, upper=upper)
                capped_cols.append(f"{col} ({int(before_outliers)} values capped)")

        if capped_cols:
            log.append({
                "operation": "cap_outliers",
                "description": f"Capped outliers in {len(capped_cols)} column(s) using IQR method",
                "details": capped_cols,
                "affected": len(capped_cols),
                "severity": "info",
            })

    # 5. Drop rows with any remaining missing values
    if options.get("drop_remaining_missing_rows", False):
        before = len(cleaned)
        cleaned = cleaned.dropna()
        dropped = before - len(cleaned)
        if dropped > 0:
            log.append({
                "operation": "drop_missing_rows",
                "description": f"Dropped {dropped} rows with remaining missing values",
                "affected": dropped,
                "severity": "warning",
            })

    # Summary
    final_missing = int(cleaned.isnull().sum().sum())
    log.append({
        "operation": "summary",
        "description": f"Cleaning complete: {original_rows} → {len(cleaned)} rows, {len(original_cols)} → {len(cleaned.columns)} columns, {final_missing} missing cells remaining",
        "affected": original_rows - len(cleaned),
        "severity": "success",
    })

    return cleaned, log
