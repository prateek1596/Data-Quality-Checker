from app.analysis.modules.outlier_detector import detect_outliers


def test_detects_outliers(dirty_df):
    result = detect_outliers(dirty_df)
    assert result.total_flagged_rows > 0
    glucose_col = next((c for c in result.columns if c["name"] == "glucose"), None)
    assert glucose_col is not None
    assert glucose_col["flagged_count"] >= 3  # we injected 3 extreme values


def test_clean_df_few_outliers(clean_df):
    result = detect_outliers(clean_df)
    # Normal distribution: expect very few flagged by 3-sigma
    assert result.total_flagged_rows < 15
