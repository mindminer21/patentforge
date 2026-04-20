from datetime import datetime, timezone
from typing import List
from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlmodel import Session, select

from app.db import get_session
from app.models.invention import Invention, InventionComponent, InventionCreate, InventionRead, InventionUpdate
from app.models.component import Component
from app.services.ai_orchestrator import synthesize_invention_ai

router = APIRouter(prefix="/api/inventions", tags=["inventions"])


def _get_component_ids(invention_id: str, session: Session) -> List[str]:
    rows = session.exec(
        select(InventionComponent)
        .where(InventionComponent.invention_id == invention_id)
        .order_by(InventionComponent.order_index)
    ).all()
    return [r.component_id for r in rows]


@router.post("", response_model=InventionRead)
def create_invention(invention: InventionCreate, session: Session = Depends(get_session)):
    db_inv = Invention(
        name=invention.name,
        hashtags=invention.hashtags,
        component_relationships=invention.component_relationships,
        status="draft",
    )
    session.add(db_inv)
    session.commit()
    session.refresh(db_inv)
    for idx, cid in enumerate(invention.component_ids):
        link = InventionComponent(invention_id=db_inv.id, component_id=cid, order_index=idx)
        session.add(link)
    session.commit()
    result = InventionRead.model_validate(db_inv)
    result.component_ids = invention.component_ids
    return result


@router.get("", response_model=List[InventionRead])
def list_inventions(session: Session = Depends(get_session)):
    inventions = session.exec(select(Invention)).all()
    result = []
    for inv in inventions:
        r = InventionRead.model_validate(inv)
        r.component_ids = _get_component_ids(inv.id, session)
        result.append(r)
    return result


@router.get("/{invention_id}", response_model=InventionRead)
def get_invention(invention_id: str, session: Session = Depends(get_session)):
    inv = session.get(Invention, invention_id)
    if not inv:
        raise HTTPException(status_code=404, detail="Invention not found")
    r = InventionRead.model_validate(inv)
    r.component_ids = _get_component_ids(invention_id, session)
    return r


@router.put("/{invention_id}", response_model=InventionRead)
def update_invention(
    invention_id: str, update: InventionUpdate, session: Session = Depends(get_session)
):
    inv = session.get(Invention, invention_id)
    if not inv:
        raise HTTPException(status_code=404, detail="Invention not found")
    update_data = update.model_dump(exclude_unset=True)
    component_ids = update_data.pop("component_ids", None)
    for key, value in update_data.items():
        setattr(inv, key, value)
    inv.updated_at = datetime.now(timezone.utc)
    session.add(inv)
    if component_ids is not None:
        existing = session.exec(
            select(InventionComponent).where(InventionComponent.invention_id == invention_id)
        ).all()
        for e in existing:
            session.delete(e)
        for idx, cid in enumerate(component_ids):
            link = InventionComponent(invention_id=invention_id, component_id=cid, order_index=idx)
            session.add(link)
    session.commit()
    session.refresh(inv)
    r = InventionRead.model_validate(inv)
    r.component_ids = _get_component_ids(invention_id, session)
    return r


@router.delete("/{invention_id}")
def delete_invention(invention_id: str, session: Session = Depends(get_session)):
    inv = session.get(Invention, invention_id)
    if not inv:
        raise HTTPException(status_code=404, detail="Invention not found")
    links = session.exec(
        select(InventionComponent).where(InventionComponent.invention_id == invention_id)
    ).all()
    for link in links:
        session.delete(link)
    session.delete(inv)
    session.commit()
    return {"ok": True}


@router.post("/{invention_id}/synthesize", response_model=InventionRead)
async def synthesize_invention(invention_id: str, session: Session = Depends(get_session)):
    inv = session.get(Invention, invention_id)
    if not inv:
        raise HTTPException(status_code=404, detail="Invention not found")
    component_ids = _get_component_ids(invention_id, session)
    components = [session.get(Component, cid) for cid in component_ids]
    components = [c for c in components if c is not None]
    result = await synthesize_invention_ai(components, inv.hashtags)
    inv.master_problem_solution_statement = result.get("master_problem_solution_statement")
    inv.inventive_departure = result.get("inventive_departure")
    inv.fallback_hierarchy = result.get("fallback_hierarchy")
    inv.updated_at = datetime.now(timezone.utc)
    session.add(inv)
    session.commit()
    session.refresh(inv)
    r = InventionRead.model_validate(inv)
    r.component_ids = component_ids
    return r


@router.post("/{invention_id}/generate")
async def generate_application(
    invention_id: str,
    background_tasks: BackgroundTasks,
    session: Session = Depends(get_session),
):
    from app.models.application import Application
    from app.services.ai_orchestrator import generate_application_async

    inv = session.get(Invention, invention_id)
    if not inv:
        raise HTTPException(status_code=404, detail="Invention not found")

    app_record = Application(invention_id=invention_id, status="generating", generation_step=0)
    session.add(app_record)
    session.commit()
    session.refresh(app_record)
    app_id = app_record.id

    background_tasks.add_task(generate_application_async, app_id, invention_id)
    return {"application_id": app_id, "status": "generating"}
