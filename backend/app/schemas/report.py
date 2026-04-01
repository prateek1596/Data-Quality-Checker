from pydantic import BaseModel
from typing import List, Optional


class ReportSection(BaseModel):
    title: str
    include: bool = True


class ReportConfig(BaseModel):
    session_id: str
    sections: List[ReportSection] = [
        ReportSection(title="Overview"),
        ReportSection(title="Missing Values"),
        ReportSection(title="Outliers"),
        ReportSection(title="Class Imbalance"),
        ReportSection(title="Feature Importance"),
        ReportSection(title="Correlations"),
    ]
