import uuid
from datetime import datetime, timezone
from typing import Optional
from sqlmodel import SQLModel, Field, Column
from sqlalchemy import JSON


def _now():
    return datetime.now(timezone.utc)


def _uuid():
    return str(uuid.uuid4())


class ApplicationBase(SQLModel):
    invention_id: str = Field(foreign_key="invention.id", index=True)
    title: Optional[str] = None
    background: Optional[str] = None
    summary: Optional[str] = None
    detailed_description: Optional[str] = None
    claims_json: Optional[dict] = Field(default=None, sa_column=Column(JSON))
    abstract: Optional[str] = None
    brief_description_of_drawings: Optional[str] = None
    generation_log: Optional[dict] = Field(default=None, sa_column=Column(JSON))
    validation_report: Optional[dict] = Field(default=None, sa_column=Column(JSON))
    generation_step: int = Field(default=0)
    status: str = Field(default="generating")  # generating, draft, reviewed, exported


class Application(ApplicationBase, table=True):
    id: str = Field(default_factory=_uuid, primary_key=True)
    created_at: datetime = Field(default_factory=_now)
    updated_at: datetime = Field(default_factory=_now)


class ApplicationRead(ApplicationBase):
    id: str
    created_at: datetime
    updated_at: datetime


class ApplicationUpdate(SQLModel):
    title: Optional[str] = None
    background: Optional[str] = None
    summary: Optional[str] = None
    detailed_description: Optional[str] = None
    claims_json: Optional[dict] = None
    abstract: Optional[str] = None
    brief_description_of_drawings: Optional[str] = None
    status: Optional[str] = None
