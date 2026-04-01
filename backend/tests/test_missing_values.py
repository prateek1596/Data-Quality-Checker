from app.analysis.modules.missing_values import analyze_missing_values


def test_no_missing(clean_df):
    result = analyze_missing_values(clean_df)
    assert result.total_missing == 0
    assert result.total_missing_pct == 0.0


def test_detects_missing(dirty_df):
    result = analyze_missing_values(dirty_df)
    assert result.total_missing > 0
    bmi_col = next(c for c in result.columns if c["name"] == "bmi")
    assert bmi_col["missing_pct"] > 0
    assert "bmi" in result.imputation_suggestions


def test_heatmap_shape(dirty_df):
    result = analyze_missing_values(dirty_df)
    assert len(result.heatmap_data) <= 100
    assert len(result.heatmap_columns) <= 20
