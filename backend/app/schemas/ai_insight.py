
from datetime import datetime

from pydantic import BaseModel, Field


class AIInsightResponse(BaseModel):
    id: str
    title: str
    insight_type: str
    content: str
    severity: str
    is_read: bool
    created_at: datetime


class AIInsightListResponse(BaseModel):
    total: int
    page: int
    page_size: int
    insights: list[AIInsightResponse]


class AIInsightGenerationResponse(BaseModel):
    message: str
    generated_count: int
    insights: list[AIInsightResponse]


class AIInsightReadUpdate(BaseModel):
    is_read: bool = Field(default=True)
