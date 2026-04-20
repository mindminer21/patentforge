"""Tests for application generation pipeline (mocked AI)."""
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
