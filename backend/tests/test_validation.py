"""Tests for Slusky rule-based claim validation."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent.parent))

from app.services.slusky_validator import (
    validate_claims,
    validate_priority_disclosure,
    check_antecedent_basis,
    check_suspicious_modifiers,
    check_explaining_language,
)
from app.services.omnibus_claim import OMNIBUS_CLAIM_TEXT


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


def test_exact_omnibus_claim_passes_policy():
    """The required omnibus claim is the only claim that passes policy."""
    report = validate_claims([OMNIBUS_CLAIM_TEXT], "")
    assert report["summary"]["overall_assessment"] == "pass"
    assert report["issues"] == []


def test_extra_claim_rejected_in_omnibus_mode():
    """Additional claims are not allowed in single-claim mode."""
    report = validate_claims([
        OMNIBUS_CLAIM_TEXT,
        "A beverage container comprising a temperature sensor.",
    ], "")
    categories = {issue["category"] for issue in report["issues"]}
    assert "omnibus_claim_policy" in categories
    assert "additional_claim_not_allowed" in categories
    assert report["summary"]["overall_assessment"] == "critical_issues"


def test_priority_disclosure_validation_shape():
    """Whole-application validation combines claim policy with disclosure checks."""
    class App:
        title = "Temperature Management System"
        background = "Beverages can lose desirable temperature during use."
        summary = "A temperature management system addresses this problem."
        detailed_description = (
            "[0001] In some embodiments, the system may include a container, "
            "a temperature sensor, a controller, and a heating element. "
            "The controller is configured to receive temperature data, operate "
            "the heating element, and generate control signals. A user may use "
            "the system by placing a beverage in the container and activating "
            "a temperature maintenance workflow. Alternative implementations "
            "may use cooling elements, insulation, or different sensor types. "
            "An example implementation includes assembling the sensor adjacent "
            "to the container wall and coupling the sensor to the controller."
        )
        abstract = "A temperature management system maintains beverage temperature."
        brief_description_of_drawings = ""

    report = validate_priority_disclosure(App(), [OMNIBUS_CLAIM_TEXT], "")
    assert "summary" in report
    assert report["mode"] == "priority_disclosure_validation"
