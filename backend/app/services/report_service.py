import io
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import cm
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
)
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from app.schemas.analysis import AnalysisResponse


def generate_pdf(result: AnalysisResponse) -> bytes:
    buf = io.BytesIO()
    doc = SimpleDocTemplate(buf, pagesize=A4,
                            leftMargin=2*cm, rightMargin=2*cm,
                            topMargin=2*cm, bottomMargin=2*cm)

    styles = getSampleStyleSheet()
    title_style = ParagraphStyle("Title", parent=styles["Title"],
                                 fontSize=20, textColor=colors.HexColor("#0f6e56"),
                                 spaceAfter=6)
    h2_style = ParagraphStyle("H2", parent=styles["Heading2"],
                              fontSize=14, textColor=colors.HexColor("#1a1a2e"),
                              spaceBefore=14, spaceAfter=6)
    body = styles["Normal"]
    body.fontSize = 10

    elements = []

    # Title
    elements.append(Paragraph("Dataset Quality Report", title_style))
    elements.append(Paragraph(f"File: <b>{result.filename}</b>", body))
    elements.append(Paragraph(f"Shape: {result.rows} rows × {result.cols} columns", body))
    elements.append(Paragraph(f"Analysis time: {result.analysis_time_sec}s", body))
    elements.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor("#0f6e56")))
    elements.append(Spacer(1, 0.4*cm))

    # Overview table
    elements.append(Paragraph("Overview", h2_style))
    overview_data = [
        ["Metric", "Value"],
        ["Total rows", str(result.rows)],
        ["Total columns", str(result.cols)],
        ["Missing cells", f"{result.missing_values.total_missing} ({result.missing_values.total_missing_pct}%)"],
        ["Outlier rows", str(result.outliers.total_flagged_rows)],
        ["Target column", result.imbalance.target_column or "Not detected"],
        ["Imbalance ratio", str(result.imbalance.imbalance_ratio)],
    ]
    t = Table(overview_data, colWidths=[7*cm, 9*cm])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#0f6e56")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.HexColor("#f0faf6"), colors.white]),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#cccccc")),
        ("FONTSIZE", (0, 0), (-1, -1), 10),
        ("PADDING", (0, 0), (-1, -1), 6),
    ]))
    elements.append(t)
    elements.append(Spacer(1, 0.5*cm))

    # Missing values section
    elements.append(Paragraph("Missing Values", h2_style))
    elements.append(Paragraph(result.imbalance.recommendation, body))
    elements.append(Spacer(1, 0.2*cm))

    missing_cols = [c for c in result.missing_values.columns if c["missing_count"] > 0]
    if missing_cols:
        mv_data = [["Column", "Missing Count", "Missing %", "Suggestion"]]
        for col in missing_cols:
            sugg = result.missing_values.imputation_suggestions.get(col["name"], "-")
            mv_data.append([col["name"], str(col["missing_count"]),
                             f'{col["missing_pct"]}%', sugg])
        t2 = Table(mv_data, colWidths=[5*cm, 3*cm, 3*cm, 6*cm])
        t2.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#2c3e50")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.HexColor("#f9f9f9"), colors.white]),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#cccccc")),
            ("FONTSIZE", (0, 0), (-1, -1), 9),
            ("PADDING", (0, 0), (-1, -1), 5),
        ]))
        elements.append(t2)
    else:
        elements.append(Paragraph("✓ No missing values detected.", body))

    elements.append(Spacer(1, 0.5*cm))

    # Outliers section
    elements.append(Paragraph("Outlier Detection", h2_style))
    elements.append(Paragraph(f"Method: {result.outliers.method}", body))
    elements.append(Paragraph(f"Total flagged rows: {result.outliers.total_flagged_rows}", body))
    elements.append(Spacer(1, 0.2*cm))

    if result.outliers.columns:
        out_data = [["Column", "Flagged Count", "Flagged %", "IQR Range"]]
        for col in result.outliers.columns[:15]:
            out_data.append([
                col["name"],
                str(col["flagged_count"]),
                f'{col["flagged_pct"]}%',
                f'{col["iqr_lower"]} – {col["iqr_upper"]}',
            ])
        t3 = Table(out_data, colWidths=[5*cm, 3*cm, 3*cm, 6*cm])
        t3.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#c0392b")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.HexColor("#fff5f5"), colors.white]),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#cccccc")),
            ("FONTSIZE", (0, 0), (-1, -1), 9),
            ("PADDING", (0, 0), (-1, -1), 5),
        ]))
        elements.append(t3)

    elements.append(Spacer(1, 0.5*cm))

    # SHAP section
    elements.append(Paragraph("Feature Importance (SHAP)", h2_style))
    elements.append(Paragraph(result.shap.note, body))
    if result.shap.feature_importance:
        shap_data = [["Feature", "Mean |SHAP|"]]
        for f in result.shap.feature_importance[:10]:
            shap_data.append([f.feature, f'{f.importance:.6f}'])
        t4 = Table(shap_data, colWidths=[10*cm, 7*cm])
        t4.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#8e44ad")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.HexColor("#faf5ff"), colors.white]),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#cccccc")),
            ("FONTSIZE", (0, 0), (-1, -1), 9),
            ("PADDING", (0, 0), (-1, -1), 5),
        ]))
        elements.append(t4)

    elements.append(Spacer(1, 0.5*cm))

    # High correlation pairs
    if result.correlation.high_correlation_pairs:
        elements.append(Paragraph("High Correlation Pairs (|r| ≥ 0.85)", h2_style))
        corr_data = [["Feature 1", "Feature 2", "Correlation", "Strength"]]
        for pair in result.correlation.high_correlation_pairs:
            corr_data.append([pair["col1"], pair["col2"],
                               str(pair["correlation"]), pair["strength"]])
        t5 = Table(corr_data, colWidths=[5*cm, 5*cm, 3*cm, 4*cm])
        t5.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#2980b9")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.HexColor("#f0f7ff"), colors.white]),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#cccccc")),
            ("FONTSIZE", (0, 0), (-1, -1), 9),
            ("PADDING", (0, 0), (-1, -1), 5),
        ]))
        elements.append(t5)

    # Footer
    elements.append(Spacer(1, 1*cm))
    elements.append(HRFlowable(width="100%", thickness=0.5, color=colors.grey))
    elements.append(Paragraph("Generated by Dataset Quality Checker", body))

    doc.build(elements)
    buf.seek(0)
    return buf.read()
