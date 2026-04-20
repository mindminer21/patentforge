from datetime import datetime, timezone
from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from app.db import get_session
from app.models.component import Component, ComponentCreate, ComponentRead, ComponentUpdate
from app.services.ai_orchestrator import analyze_component_ai

router = APIRouter(prefix="/api/components", tags=["components"])


@router.post("", response_model=ComponentRead)
def create_component(component: ComponentCreate, session: Session = Depends(get_session)):
    db_component = Component.model_validate(component)
    session.add(db_component)
    session.commit()
    session.refresh(db_component)
    return db_component


@router.get("", response_model=List[ComponentRead])
def list_components(session: Session = Depends(get_session)):
    components = session.exec(select(Component)).all()
    return components


@router.get("/{component_id}", response_model=ComponentRead)
def get_component(component_id: str, session: Session = Depends(get_session)):
    component = session.get(Component, component_id)
    if not component:
        raise HTTPException(status_code=404, detail="Component not found")
    return component


@router.put("/{component_id}", response_model=ComponentRead)
def update_component(
    component_id: str, update: ComponentUpdate, session: Session = Depends(get_session)
):
    component = session.get(Component, component_id)
    if not component:
        raise HTTPException(status_code=404, detail="Component not found")
    update_data = update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(component, key, value)
    component.updated_at = datetime.now(timezone.utc)
    session.add(component)
    session.commit()
    session.refresh(component)
    return component


@router.delete("/{component_id}")
def delete_component(component_id: str, session: Session = Depends(get_session)):
    component = session.get(Component, component_id)
    if not component:
        raise HTTPException(status_code=404, detail="Component not found")
    session.delete(component)
    session.commit()
    return {"ok": True}


@router.post("/{component_id}/analyze", response_model=ComponentRead)
async def analyze_component(component_id: str, session: Session = Depends(get_session)):
    component = session.get(Component, component_id)
    if not component:
        raise HTTPException(status_code=404, detail="Component not found")
    result = await analyze_component_ai(component)
    component.problem_solution_statement = result.get("problem_solution_statement")
    component.what_analysis = result.get("what_analysis")
    component.how_analysis = result.get("how_analysis")
    component.updated_at = datetime.now(timezone.utc)
    session.add(component)
    session.commit()
    session.refresh(component)
    return component
