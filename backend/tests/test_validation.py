"""Tests for Slusky rule-based claim validation."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent.parent))

from app.services.slusky_validator import (
    validate_claims,
    check_antecedent_basis,
    check_suspicious_modifiers,
    check_explaining_language,
)


def test_antecedent_basis_ok():
    """Valid antecedent basis should produce no issues."""
    claim = "A beverage container comprising a temperature sensor, wherein the temperature sensor is coupled to a processor."
    issues = check_antecedent_basis(claim)
    assert len(issues) == 0


def test_suspicious_modifier():
    """Suspicious modifiers should be flagged."""
    claim = "A rapidly rotating high-speed motor for driving a beverage container."
    issues = check_suspicious_modifiers(claim)
    assert any("high-speed" in i["location"] or "rapidly" in i["location"] for i in issues)


def test_explaining_language():
    """Explaining language patterns should be flagged."""
    claim = "A device adapted for use with a temperature sensor to maintain beverage temperature."
    issues = check_explaining_language(claim)
    assert len(issues) > 0
    assert issues[0]["category"] == "explaining_not_defining"


def test_comprising_check():
    """Multi-sentence claims should be flagged as critical."""
    claim = "A beverage container. The container comprises a temperature sensor."
    report = validate_claims([claim], "")
    critical_issues = [i for i in report["issues"] if i["severity"] == "critical"]
    assert len(critical_issues) > 0


def test_the_invention_flag():
    """'the invention' in claims should be flagged."""
    from app.services.slusky_validator import check_the_invention_misuse
    claim = "In accordance with the invention, a beverage container comprising a sensor."
    issues = check_the_invention_misuse(claim)
    assert len(issues) > 0


def test_validate_claims_report_structure():
    """validate_claims returns properly structured report."""
    claims = [
        "A beverage container comprising a temperature sensor, wherein the temperature sensor maintains temperature.",
        "The apparatus of claim 1, further comprising a display.",
    ]
    report = validate_claims(claims, "The problem of temperature maintenance is solved by a sensor system.")
    assert "issues" in report
    assert "summary" in report
    assert "total_issues" in report["summary"]
    assert "overall_assessment" in report["summary"]
