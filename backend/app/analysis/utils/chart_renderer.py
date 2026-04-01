import pandas as pd
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import seaborn as sns
import io
import base64
from typing import Optional


def fig_to_base64(fig) -> str:
    buf = io.BytesIO()
    fig.savefig(buf, format="png", dpi=100, bbox_inches="tight", facecolor="white")
    buf.seek(0)
    img_b64 = base64.b64encode(buf.read()).decode("utf-8")
    plt.close(fig)
    return img_b64


def render_missing_heatmap(df: pd.DataFrame, max_cols: int = 20, max_rows: int = 100) -> str:
    sample = df.iloc[:max_rows, :max_cols]
    fig, ax = plt.subplots(figsize=(12, 5))
    mask_data = sample.isnull().astype(int)
    sns.heatmap(mask_data, ax=ax, cmap=["#e8f4f8", "#e74c3c"], cbar=False,
                xticklabels=True, yticklabels=False)
    ax.set_title("Missing Value Heatmap (red = missing)", fontsize=12, pad=10)
    ax.set_xlabel("Columns")
    plt.xticks(rotation=45, ha="right", fontsize=8)
    return fig_to_base64(fig)


def render_correlation_heatmap(corr_matrix: dict, columns: list) -> str:
    import pandas as pd
    corr_df = pd.DataFrame(corr_matrix, index=columns, columns=columns)
    size = max(6, len(columns) * 0.7)
    fig, ax = plt.subplots(figsize=(size, size))
    mask = np.triu(np.ones_like(corr_df, dtype=bool))
    sns.heatmap(corr_df, ax=ax, annot=len(columns) <= 15, fmt=".2f",
                cmap="coolwarm", vmin=-1, vmax=1, mask=mask,
                square=True, linewidths=0.5)
    ax.set_title("Pearson Correlation Matrix", fontsize=12, pad=10)
    plt.xticks(rotation=45, ha="right", fontsize=9)
    plt.yticks(rotation=0, fontsize=9)
    return fig_to_base64(fig)


def render_shap_bar(feature_importance: list) -> str:
    if not feature_importance:
        return ""
    features = [f["feature"] for f in feature_importance][:15]
    importances = [f["importance"] for f in feature_importance][:15]
    fig, ax = plt.subplots(figsize=(9, max(4, len(features) * 0.45)))
    colors = ["#2ecc71" if i == 0 else "#3498db" if i < 3 else "#95a5a6"
              for i in range(len(features))]
    ax.barh(features[::-1], importances[::-1], color=colors[::-1])
    ax.set_xlabel("Mean |SHAP value|")
    ax.set_title("Feature Importance (SHAP)", fontsize=12)
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    return fig_to_base64(fig)


def render_class_distribution(class_counts: dict, target_col: str) -> str:
    labels = list(class_counts.keys())
    values = list(class_counts.values())
    fig, ax = plt.subplots(figsize=(6, 6))
    colors = ["#3498db", "#e74c3c", "#2ecc71", "#f39c12", "#9b59b6"][:len(labels)]
    wedges, texts, autotexts = ax.pie(
        values, labels=labels, autopct="%1.1f%%",
        colors=colors, startangle=90
    )
    for t in autotexts:
        t.set_fontsize(11)
    ax.set_title(f"Class Distribution: {target_col}", fontsize=12)
    return fig_to_base64(fig)
