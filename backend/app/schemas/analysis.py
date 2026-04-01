from pydantic import BaseModel
from typing import List, Dict, Optional, Any


class ColumnInfo(BaseModel):
    name: str
    dtype: str
    inferred_type: str
    missing_count: int
    missing_pct: float
    unique_count: int
    sample_values: List[Any]


class MissingValueResult(BaseModel):
    total_missing: int
    total_missing_pct: float
    columns: List[Dict[str, Any]]
    heatmap_data: List[List[int]]
    heatmap_columns: List[str]
    imputation_suggestions: Dict[str, str]


class OutlierResult(BaseModel):
    total_flagged_rows: int
    columns: List[Dict[str, Any]]
    flagged_row_indices: List[int]
    method: str


class ImbalanceResult(BaseModel):
    target_column: Optional[str]
    class_counts: Dict[str, int]
    class_pcts: Dict[str, float]
    imbalance_ratio: float
    is_imbalanced: bool
    recommendation: str


class FeatureImportanceItem(BaseModel):
    feature: str
    importance: float


class ShapResult(BaseModel):
    target_column: Optional[str]
    feature_importance: List[FeatureImportanceItem]
    model_accuracy: float
    note: str


class CorrelationResult(BaseModel):
    matrix: Dict[str, Dict[str, float]]
    high_correlation_pairs: List[Dict[str, Any]]
    columns: List[str]


class DistributionResult(BaseModel):
    columns: List[Dict[str, Any]]


class AnalysisResponse(BaseModel):
    session_id: str
    filename: str
    rows: int
    cols: int
    column_info: List[ColumnInfo]
    missing_values: MissingValueResult
    outliers: OutlierResult
    imbalance: ImbalanceResult
    shap: ShapResult
    correlation: CorrelationResult
    distribution: DistributionResult
    analysis_time_sec: float


class CleaningOptions(BaseModel):
    session_id: str
    drop_duplicates: bool = False
    drop_cols_missing_pct: Optional[float] = None   # e.g. 30.0 → drop cols with ≥30% missing
    impute_strategy: Optional[str] = None           # "median", "mean", "mode", or None
    cap_outliers: bool = False
    drop_remaining_missing_rows: bool = False


class CleaningLogEntry(BaseModel):
    operation: str
    description: str
    affected: int
    severity: str   # info | warning | success
    details: Optional[List[str]] = None


class CleaningResponse(BaseModel):
    original_rows: int
    original_cols: int
    cleaned_rows: int
    cleaned_cols: int
    missing_before: int
    missing_after: int
    log: List[CleaningLogEntry]
    download_token: str   # used to fetch the CSV
