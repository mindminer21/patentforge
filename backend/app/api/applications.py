from datetime import datetime, timezone
from typing import List
from fastapi import APIRouter, Depends, HTTPException, Response
from sqlmodel import Session, select

from app.db import get_session
from app.models.application import Application, ApplicationRead, ApplicationUpdate

router = APIRouter(prefix="/api/applications", tags=["applications"])


@router.get("/{application_id}", response_model=ApplicationRead)
def get_application(application_id: str, session: Session = Depends(get_session)):
    app = session.get(Application, application_id)
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")
    return app


@router.get("/{application_id}/status")
def get_application_status(application_id: str, session: Session = Depends(get_session)):
    app = session.get(Application, application_id)
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")
    log = app.generation_log or {}
    return {
        "application_id": application_id,
        "status": app.status,
        "generation_step": app.generation_step,
        "total_steps": 10,
        "current_step_name": log.get("current_step", ""),
        "steps_completed": log.get("steps_completed", []),
    }


@router.put("/{application_id}/sections/{section}", response_model=ApplicationRead)
def update_section(
    application_id: str,
    section: str,
    body: dict,
    session: Session = Depends(get_session),
):
    app = session.get(Application, application_id)
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")
    allowed = {"title", "background", "summary", "detailed_description", "abstract",
               "brief_description_of_drawings"}
    if section not in allowed:
        raise HTTPException(status_code=400, detail=f"Unknown section: {section}")
    setattr(app, section, body.get("content", ""))
    app.updated_at = datetime.now(timezone.utc)
    session.add(app)
    session.commit()
    session.refresh(app)
    return app


@router.post("/{application_id}/validate")
async def validate_application(application_id: str, session: Session = Depends(get_session)):
    from app.models.claim import Claim
    from app.services.slusky_validator import validate_priority_disclosure

    app = session.get(Application, application_id)
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")
    claims = session.exec(select(Claim).where(Claim.application_id == application_id)).all()
    master_pss = ""
    inv = session.get(__import__("app.models.invention", fromlist=["Invention"]).Invention,
                      app.invention_id)
    if inv:
        master_pss = inv.master_problem_solution_statement or ""
    report = validate_priority_disclosure(app, [c.claim_text for c in claims], master_pss)
    app.validation_report = report
    app.updated_at = datetime.now(timezone.utc)
    session.add(app)
    session.commit()
    return report


@router.post("/{application_id}/export")
async def export_application(
    application_id: str,
    body: dict = {},
    session: Session = Depends(get_session),
):
    from app.models.claim import Claim
    from app.models.figure import Figure
    from app.services.export_service import export_to_docx

    app = session.get(Application, application_id)
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")
    claims = session.exec(
        select(Claim).where(Claim.application_id == application_id).order_by(Claim.claim_number)
    ).all()
    figures = session.exec(
        select(Figure).where(Figure.application_id == application_id).order_by(Figure.figure_number)
    ).all()
    docx_bytes = export_to_docx(app, claims, figures)
    filename = f"patent-application-{application_id[:8]}.docx"
    return Response(
        content=docx_bytes,
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
