from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlmodel import Session, select
from pathlib import Path

from app.db import get_session
from app.models.figure import Figure, FigureRead

router = APIRouter(prefix="/api/applications", tags=["figures"])


@router.get("/{application_id}/figures", response_model=list[FigureRead])
def list_figures(application_id: str, session: Session = Depends(get_session)):
    figures = session.exec(
        select(Figure)
        .where(Figure.application_id == application_id)
        .order_by(Figure.figure_number)
    ).all()
    return figures


@router.post("/{application_id}/figures/plan")
async def plan_figures(application_id: str, session: Session = Depends(get_session)):
    from app.models.application import Application
    from app.models.claim import Claim
    from app.services.ai_orchestrator import plan_figures_ai

    app = session.get(Application, application_id)
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")
    claims = session.exec(select(Claim).where(Claim.application_id == application_id)).all()
    plan = await plan_figures_ai(
        [c.claim_text for c in claims],
        app.detailed_description or "",
        app.claims_json or {},
    )
    return plan


@router.post("/{application_id}/figures/generate")
async def generate_figures(application_id: str, session: Session = Depends(get_session)):
    from app.models.application import Application
    from app.services.ai_orchestrator import generate_figures_for_application

    app = session.get(Application, application_id)
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")
    result = await generate_figures_for_application(application_id, session)
    return result


@router.post("/{application_id}/figures/{fig_num}/regenerate")
async def regenerate_figure(
    application_id: str, fig_num: int, session: Session = Depends(get_session)
):
    from app.services.figure_generator import generate_figure
    from app.config import OUTPUT_DIR

    fig = session.exec(
        select(Figure)
        .where(Figure.application_id == application_id)
        .where(Figure.figure_number == fig_num)
    ).first()
    if not fig:
        raise HTTPException(status_code=404, detail="Figure not found")
    output_dir = OUTPUT_DIR / application_id / "figures"
    filename = f"FIG-{fig_num:02d}-regen.png"
    path = await generate_figure(fig.nano_banana_prompt or "", filename, output_dir)
    fig.image_path = path
    session.add(fig)
    session.commit()
    return FigureRead.model_validate(fig)


@router.get("/{application_id}/figures/{fig_num}/image")
def get_figure_image(
    application_id: str, fig_num: int, session: Session = Depends(get_session)
):
    fig = session.exec(
        select(Figure)
        .where(Figure.application_id == application_id)
        .where(Figure.figure_number == fig_num)
    ).first()
    if not fig or not fig.image_path:
        raise HTTPException(status_code=404, detail="Figure image not found")
    p = Path(fig.image_path)
    if not p.exists():
        raise HTTPException(status_code=404, detail="Image file not found on disk")
    return FileResponse(str(p), media_type="image/png")
