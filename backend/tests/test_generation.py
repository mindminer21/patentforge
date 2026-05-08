"""Tests for application generation pipeline (mocked AI)."""
import io
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent.parent))

import pytest
from unittest.mock import AsyncMock, patch


def test_slusky_validator_import():
    """Ensure validator imports correctly."""
    from app.services.slusky_validator import validate_claims
    report = validate_claims(["A widget comprising a sensor."], "")
    assert "summary" in report


def test_export_service_import():
    """Ensure export service imports correctly."""
    from app.services.export_service import export_to_docx
    assert callable(export_to_docx)


def test_export_service_forces_single_omnibus_claim():
    """DOCX export should contain only the fixed omnibus claim."""
    from docx import Document
    from app.services.export_service import export_to_docx
    from app.services.omnibus_claim import OMNIBUS_CLAIM_TEXT

    class App:
        title = "TEST APPLICATION"
        background = ""
        summary = ""
        brief_description_of_drawings = ""
        detailed_description = ""
        abstract = ""

    class Claim:
        claim_number = 1
        claim_type = "independent"
        claim_text = "A stale substantive claim that should not export."

    docx_bytes = export_to_docx(App(), [Claim()], [])
    doc = Document(io.BytesIO(docx_bytes))
    text = "\n".join(paragraph.text for paragraph in doc.paragraphs)
    assert f"1. {OMNIBUS_CLAIM_TEXT}" in text
    assert "A stale substantive claim" not in text


def test_figure_generator_import():
    """Ensure figure generator imports correctly."""
    from app.services.figure_generator import generate_figure, FigureGenerationError
    assert callable(generate_figure)


def test_ai_orchestrator_import():
    """Ensure AI orchestrator imports correctly."""
    from app.services.ai_orchestrator import (
        analyze_component_ai,
        synthesize_invention_ai,
        generate_claims_ai,
    )
    assert callable(analyze_component_ai)
