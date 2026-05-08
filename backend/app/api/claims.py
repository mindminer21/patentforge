from datetime import datetime, timezone
from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from app.db import get_session
from app.models.claim import Claim, ClaimRead, ClaimUpdate
from app.services.omnibus_claim import OMNIBUS_CLAIM_TEXT
from app.services.slusky_validator import validate_claims

router = APIRouter(prefix="/api/applications", tags=["claims"])


@router.get("/{application_id}/claims", response_model=List[ClaimRead])
def get_claims(application_id: str, session: Session = Depends(get_session)):
    claims = session.exec(
        select(Claim)
        .where(Claim.application_id == application_id)
        .order_by(Claim.claim_number)
    ).all()
    return claims


@router.put("/{application_id}/claims/{claim_num}", response_model=ClaimRead)
def update_claim(
    application_id: str,
    claim_num: int,
    update: ClaimUpdate,
    session: Session = Depends(get_session),
):
    claim = session.exec(
        select(Claim)
        .where(Claim.application_id == application_id)
        .where(Claim.claim_number == claim_num)
    ).first()
    if not claim:
        raise HTTPException(status_code=404, detail="Claim not found")
    update_data = update.model_dump(exclude_unset=True)
    if "claim_text" in update_data and update_data["claim_text"] != OMNIBUS_CLAIM_TEXT:
        raise HTTPException(
            status_code=400,
            detail=f"Claim 1 must remain exactly: {OMNIBUS_CLAIM_TEXT}",
        )
    if "claim_type" in update_data and update_data["claim_type"] != "omnibus":
        raise HTTPException(
            status_code=400,
            detail="Claim type must remain 'omnibus' in single-claim mode",
        )
    for key, value in update_data.items():
        setattr(claim, key, value)
    session.add(claim)
    session.commit()
    session.refresh(claim)
    return claim


@router.post("/{application_id}/claims/validate")
def validate_claims_endpoint(application_id: str, session: Session = Depends(get_session)):
    from app.models.application import Application

    app = session.get(Application, application_id)
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")
    claims = session.exec(
        select(Claim)
        .where(Claim.application_id == application_id)
        .order_by(Claim.claim_number)
    ).all()
    inv = None
    try:
        from app.models.invention import Invention
        inv = session.get(Invention, app.invention_id)
    except Exception:
        pass
    master_pss = (inv.master_problem_solution_statement or "") if inv else ""
    report = validate_claims([c.claim_text for c in claims], master_pss)
    return report


@router.get("/{application_id}/claims/tree")
def get_claim_tree(application_id: str, session: Session = Depends(get_session)):
    claims = session.exec(
        select(Claim)
        .where(Claim.application_id == application_id)
        .order_by(Claim.claim_number)
    ).all()
    tree = []
    for c in claims:
        if c.parent_claim_id is None or c.claim_type in {"independent", "omnibus"}:
            node = {
                "id": c.id,
                "claim_number": c.claim_number,
                "claim_type": c.claim_type,
                "statutory_class": c.statutory_class,
                "claim_text": c.claim_text,
                "slusky_basis": c.slusky_basis,
                "planned_retreat_level": c.planned_retreat_level,
                "validation_flags": c.validation_flags,
                "children": [],
            }
            for dep in claims:
                if dep.parent_claim_id == c.id:
                    node["children"].append({
                        "id": dep.id,
                        "claim_number": dep.claim_number,
                        "claim_type": dep.claim_type,
                        "statutory_class": dep.statutory_class,
                        "claim_text": dep.claim_text,
                        "slusky_basis": dep.slusky_basis,
                        "planned_retreat_level": dep.planned_retreat_level,
                        "validation_flags": dep.validation_flags,
                    })
            tree.append(node)
    return tree
