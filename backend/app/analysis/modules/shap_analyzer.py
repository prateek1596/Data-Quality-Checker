import pandas as pd
import numpy as np
from app.schemas.analysis import ShapResult, FeatureImportanceItem
from app.analysis.utils.dtype_utils import get_target_column, get_numeric_columns


def analyze_shap(df: pd.DataFrame) -> ShapResult:
    try:
        import shap
        from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
        from sklearn.preprocessing import LabelEncoder
        from sklearn.model_selection import train_test_split
        from sklearn.metrics import accuracy_score, r2_score

        target_col = get_target_column(df)
        numeric_cols = get_numeric_columns(df)

        if target_col is None or len(numeric_cols) < 2:
            return ShapResult(
                target_column=target_col, feature_importance=[],
                model_accuracy=0.0,
                note="Need a target column and >= 2 numeric features for SHAP analysis.",
            )

        feature_cols = [c for c in numeric_cols if c != target_col]
        if not feature_cols:
            return ShapResult(
                target_column=target_col, feature_importance=[],
                model_accuracy=0.0, note="No numeric feature columns found.",
            )

        X = df[feature_cols].copy()
        y = df[target_col].copy()
        mask = X.notna().all(axis=1) & y.notna()
        X, y = X[mask].reset_index(drop=True), y[mask].reset_index(drop=True)

        if len(X) < 20:
            return ShapResult(
                target_column=target_col, feature_importance=[],
                model_accuracy=0.0, note="Not enough clean rows (need >= 20).",
            )

        is_classification = y.nunique() <= 20
        if is_classification and y.dtype == object:
            y = LabelEncoder().fit_transform(y)
            y = pd.Series(y)

        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

        if is_classification:
            model = RandomForestClassifier(n_estimators=50, random_state=42, n_jobs=-1)
            model.fit(X_train, y_train)
            score = round(float(accuracy_score(y_test, model.predict(X_test))), 4)
            metric = "accuracy"
        else:
            model = RandomForestRegressor(n_estimators=50, random_state=42, n_jobs=-1)
            model.fit(X_train, y_train)
            score = round(float(r2_score(y_test, model.predict(X_test))), 4)
            metric = "r2"

        # Try SHAP, fall back to MDI
        try:
            explainer = shap.TreeExplainer(model)
            raw = explainer.shap_values(X_test.iloc[:min(100, len(X_test))])
            if isinstance(raw, list):
                sv = raw[1] if len(raw) > 1 else raw[0]
            elif isinstance(raw, np.ndarray) and raw.ndim == 3:
                sv = raw[:, :, 1]
            else:
                sv = np.array(raw)
            used = np.abs(sv).mean(axis=0)
            if used.ndim > 1:
                used = used.mean(axis=-1)
        except Exception:
            used = model.feature_importances_

        importance = [
            FeatureImportanceItem(feature=col, importance=round(float(imp), 6))
            for col, imp in sorted(zip(feature_cols, used), key=lambda x: x[1], reverse=True)
        ]

        return ShapResult(
            target_column=target_col,
            feature_importance=importance,
            model_accuracy=score,
            note=f"RandomForest on {len(X_train)} rows. {metric}={score}",
        )

    except Exception as e:
        return ShapResult(
            target_column=None, feature_importance=[],
            model_accuracy=0.0, note=f"SHAP skipped: {str(e)}",
        )
