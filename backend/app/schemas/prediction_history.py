
from datetime import datetime
from pydantic import BaseModel


class PredictionHistoryItem(BaseModel):
    id: str
    model_type: str
    input_data: dict
    prediction_result: dict
    model_version: str
    created_at: datetime


class PredictionHistoryResponse(BaseModel):
    total: int
    page: int
    page_size: int
    predictions: list[PredictionHistoryItem]
