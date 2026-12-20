
from fastapi.middleware.cors import CORSMiddleware

from fastapi import FastAPI

from app.api.v1.endpoints import ai_insights

from app.core.config import settings

from app.api.v1.endpoints.auth import router as auth_router
from app.api.v1.endpoints.health_assessment import (
    router as health_assessment_router,
)
from app.api.v1.endpoints.assessment_history import (
    router as assessment_history_router,
)
from app.api.v1.endpoints.heart_prediction import (
    router as heart_prediction_router,
)
from app.api.v1.endpoints.heart_prediction_history import (
    router as heart_prediction_history_router,
)

from app.api.v1.endpoints import diabetes_prediction
from app.api.v1.endpoints import diabetes_prediction_history

from app.api.v1.endpoints import retinopathy_prediction
from app.api.v1.endpoints import retinopathy_prediction_history


app = FastAPI(
    title=settings.APP_NAME,
    version="2.0.0",
    description="AI-powered health assessment and prediction platform",
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Authentication
app.include_router(
    auth_router,
    prefix=settings.API_V1_PREFIX,
)

# General Health Assessment
app.include_router(
    health_assessment_router,
    prefix=settings.API_V1_PREFIX,
)

app.include_router(
    assessment_history_router,
    prefix=settings.API_V1_PREFIX,
)

# Heart Disease Prediction
app.include_router(
    heart_prediction_router,
    prefix=settings.API_V1_PREFIX,
)

app.include_router(
    heart_prediction_history_router,
    prefix=settings.API_V1_PREFIX,
)

# Diabetes Prediction
app.include_router(
    diabetes_prediction.router,
    prefix=settings.API_V1_PREFIX,
)

app.include_router(
    diabetes_prediction_history.router,
    prefix=settings.API_V1_PREFIX,
)

# Diabetic Retinopathy Prediction
app.include_router(
    retinopathy_prediction.router,
    prefix=settings.API_V1_PREFIX,
)

app.include_router(
    retinopathy_prediction_history.router,
    prefix=settings.API_V1_PREFIX,
)

# AI Insights
app.include_router(
    ai_insights.router,
    prefix=settings.API_V1_PREFIX,
)


@app.get("/health", tags=["System"])
def health_check():
    return {
        "status": "healthy",
        "app": settings.APP_NAME,
    }
