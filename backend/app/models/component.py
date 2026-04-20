import uuid
from datetime import datetime, timezone
from typing import Optional
from sqlmodel import SQLModel, Field


def _now():
    return datetime.now(timezone.utc)


def _uuid():
    return str(uuid.uuid4())


class ComponentBase(SQLModel):
    name: str = Field(index=True)
    problem: str
    solution: str
    problem_solution_statement: Optional[str] = None
    what_analysis: Optional[str] = None
    how_analysis: Optional[str] = None
    prior_art_notes: Optional[str] = None
    embodiment_details: Optional[str] = None


class Component(ComponentBase, table=True):
    id: str = Field(default_factory=_uuid, primary_key=True)
    created_at: datetime = Field(default_factory=_now)
    updated_at: datetime = Field(default_factory=_now)


class ComponentCreate(ComponentBase):
    pass


class ComponentUpdate(SQLModel):
    name: Optional[str] = None
    problem: Optional[str] = None
    solution: Optional[str] = None
    problem_solution_statement: Optional[str] = None
    what_analysis: Optional[str] = None
    how_analysis: Optional[str] = None
    prior_art_notes: Optional[str] = None
    embodiment_details: Optional[str] = None


class ComponentRead(ComponentBase):
    id: str
    created_at: datetime
    updated_at: datetime
