
from datetime import datetime, timedelta, timezone
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import AIInsight, HealthAssessment, PredictionRecord


def create_insight(
    db: Session,
    user_id: UUID,
    title: str,
    insight_type: str,
    content: str,
):
    cutoff = datetime.now(timezone.utc) - timedelta(hours=24)

    existing = db.scalar(
        select(AIInsight).where(
            AIInsight.user_id == user_id,
            AIInsight.title == title,
            AIInsight.content == content,
            AIInsight.created_at >= cutoff,
        )
    )

    if existing:
        return None

    insight = AIInsight(
        user_id=user_id,
        title=title,
        insight_type=insight_type,
        content=content,
        severity="info",
        is_read=False,
    )

    db.add(insight)
    return insight


def generate_ai_insights(db: Session, user_id: UUID) -> list[AIInsight]:
    generated = []

    try:
        # Latest General Health Assessment
        assessment = db.scalar(
            select(HealthAssessment)
            .where(HealthAssessment.user_id == user_id)
            .order_by(HealthAssessment.created_at.desc())
            .limit(1)
        )

        if assessment:
            data = assessment.assessment_data or {}

            details = [
                f"{key.replace('_', ' ').title()}: {value}"
                for key, value in data.items()
                if value is not None
            ]

            content = (
                "Your latest General Health Assessment has been recorded. "
                + "; ".join(details)
                + ". These measurements provide general health context "
                "and are not a medical diagnosis."
            )

            insight = create_insight(
                db,
                user_id,
                "Your latest Health Assessment",
                "health",
                content,
            )

            if insight:
                generated.append(insight)

        # Latest prediction for each ML module
        modules = [
            ("heart_disease", "Heart Disease"),
            ("diabetes", "Diabetes"),
            ("retinopathy", "Diabetic Retinopathy"),
        ]

        for model_type, module_name in modules:
            record = db.scalar(
                select(PredictionRecord)
                .where(
                    PredictionRecord.user_id == user_id,
                    PredictionRecord.model_type == model_type,
                )
                .order_by(PredictionRecord.created_at.desc())
                .limit(1)
            )

            if not record:
                continue

            result = record.prediction_result or {}

            if model_type == "heart_disease":
                summary = result.get(
                    "result",
                    "A heart disease model prediction was recorded.",
                )

            elif model_type == "diabetes":
                summary = result.get(
                    "result",
                    "A diabetes screening prediction was recorded.",
                )

            else:
                summary = (
                    "Retinopathy model grade: "
                    + str(result.get("grade", "Not available"))
                )

            content = (
                f"The latest {module_name} model returned: {summary}. "
                "This is an AI research screening result, not a clinical "
                "diagnosis or individual medical risk estimate. "
                "Discuss health concerns with a qualified healthcare professional."
            )

            insight = create_insight(
                db,
                user_id,
                f"Latest {module_name} Prediction",
                model_type,
                content,
            )

            if insight:
                generated.append(insight)

        db.commit()

        for insight in generated:
            db.refresh(insight)

        return generated

    except Exception:
        db.rollback()
        raise
