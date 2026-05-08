import uuid
from datetime import datetime, timezone
from typing import Optional
from sqlmodel import SQLModel, Field, Column
from sqlalchemy import JSON


def _now():
    return datetime.now(timezone.utc)


def _uuid():
    return str(uuid.uuid4())


class ClaimBase(SQLModel):
    application_id: str = Field(foreign_key="application.id", index=True)
    claim_number: int
    claim_type: str = "omnibus"  # omnibus in current single-claim mode
    statutory_class: str = "omnibus"  # omnibus, method, apparatus, system, composition, crm
    parent_claim_id: Optional[str] = Field(default=None, foreign_key="claim.id")
    claim_text: str
    slusky_basis: Optional[str] = None  # problem_solution, inventive_departure, enforced_format
    planned_retreat_level: int = 0
    validation_flags: Optional[dict] = Field(default=None, sa_column=Column(JSON))


class Claim(ClaimBase, table=True):
    id: str = Field(default_factory=_uuid, primary_key=True)
    created_at: datetime = Field(default_factory=_now)


class ClaimRead(ClaimBase):
    id: str
    created_at: datetime


class ClaimUpdate(SQLModel):
    claim_text: Optional[str] = None
    claim_type: Optional[str] = None
    statutory_class: Optional[str] = None
    parent_claim_id: Optional[str] = None
    slusky_basis: Optional[str] = None
    planned_retreat_level: Optional[int] = None
    validation_flags: Optional[dict] = None
