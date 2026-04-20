import uuid
from datetime import datetime, timezone
from typing import Optional, List
from sqlmodel import SQLModel, Field, Column
from sqlalchemy import JSON


def _now():
    return datetime.now(timezone.utc)


def _uuid():
    return str(uuid.uuid4())


class FigureBase(SQLModel):
    application_id: str = Field(foreign_key="application.id", index=True)
    figure_number: int
    figure_type: str = "block_diagram"  # block_diagram, flowchart, detail_view, cross_section, exploded_view
    description: Optional[str] = None
    nano_banana_prompt: Optional[str] = None
    image_path: Optional[str] = None
    callouts: Optional[List[dict]] = Field(default=None, sa_column=Column(JSON))


class Figure(FigureBase, table=True):
    id: str = Field(default_factory=_uuid, primary_key=True)
    created_at: datetime = Field(default_factory=_now)
    updated_at: datetime = Field(default_factory=_now)


class FigureRead(FigureBase):
    id: str
    created_at: datetime
    updated_at: datetime


class FigureCreate(SQLModel):
    application_id: str
    figure_number: int
    figure_type: str = "block_diagram"
    description: Optional[str] = None
    nano_banana_prompt: Optional[str] = None
    callouts: Optional[List[dict]] = None
