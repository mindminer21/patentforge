import uuid
from datetime import datetime, timezone
from typing import Optional, List
from sqlmodel import SQLModel, Field, Column
from sqlalchemy import JSON


def _now():
    return datetime.now(timezone.utc)


def _uuid():
    return str(uuid.uuid4())


class InventionComponent(SQLModel, table=True):
    """Join table for inventions and their components."""
    invention_id: str = Field(foreign_key="invention.id", primary_key=True)
    component_id: str = Field(foreign_key="component.id", primary_key=True)
    order_index: int = 0


class InventionBase(SQLModel):
    name: str = Field(index=True)
    hashtags: List[str] = Field(default=[], sa_column=Column(JSON))
    component_relationships: Optional[dict] = Field(default=None, sa_column=Column(JSON))
    master_problem_solution_statement: Optional[str] = None
    inventive_departure: Optional[str] = None
    fallback_hierarchy: Optional[dict] = Field(default=None, sa_column=Column(JSON))
    status: str = Field(default="draft")  # draft, generating, review, finalized


class Invention(InventionBase, table=True):
    id: str = Field(default_factory=_uuid, primary_key=True)
    created_at: datetime = Field(default_factory=_now)
    updated_at: datetime = Field(default_factory=_now)


class InventionCreate(SQLModel):
    name: str
    hashtags: List[str] = []
    component_ids: List[str] = []
    component_relationships: Optional[dict] = None


class InventionUpdate(SQLModel):
    name: Optional[str] = None
    hashtags: Optional[List[str]] = None
    component_ids: Optional[List[str]] = None
    component_relationships: Optional[dict] = None
    master_problem_solution_statement: Optional[str] = None
    inventive_departure: Optional[str] = None
    fallback_hierarchy: Optional[dict] = None
    status: Optional[str] = None


class InventionRead(InventionBase):
    id: str
    created_at: datetime
    updated_at: datetime
    component_ids: List[str] = []
