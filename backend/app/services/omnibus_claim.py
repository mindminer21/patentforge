"""Shared helpers for PatentForge's fixed omnibus-claim drafting mode."""
from typing import Any, Dict, Iterable, List


OMNIBUS_CLAIM_TEXT = "The invention as described herein."
OMNIBUS_CLAIM_NUMBERED = f"1. {OMNIBUS_CLAIM_TEXT}"


def is_omnibus_claim_text(claim_text: str) -> bool:
    """Return True only for the exact unnumbered omnibus claim text."""
    return claim_text.strip() == OMNIBUS_CLAIM_TEXT


def build_omnibus_claim_data(
    synthesis: Dict[str, Any] | None = None,
    components: Iterable[Any] | None = None,
    hashtags: List[str] | None = None,
) -> Dict[str, Any]:
    """Build the deterministic claim payload used by the generation pipeline."""
    synthesis = synthesis or {}
    components = list(components or [])
    hashtags = hashtags or []
    component_names = [getattr(component, "name", "") for component in components]

    return {
        "claiming_mode": "single_omnibus_priority_claim",
        "required_claim_text": OMNIBUS_CLAIM_TEXT,
        "claims": [
            {
                "claim_number": 1,
                "claim_type": "omnibus",
                "statutory_class": "omnibus",
                "parent_claim_number": None,
                "claim_text": OMNIBUS_CLAIM_TEXT,
                "slusky_basis": "priority_disclosure_support",
                "planned_retreat_level": 0,
                "drafting_notes": (
                    "Fixed omnibus claim. Slusky analysis is used to drive "
                    "written-description, enablement, alternatives, examples, "
                    "and figure support rather than a substantive claim set."
                ),
            }
        ],
        "priority_support_plan": {
            "master_problem_solution_statement": synthesis.get(
                "master_problem_solution_statement", ""
            ),
            "inventive_departure": synthesis.get("inventive_departure", ""),
            "fallback_hierarchy": synthesis.get("fallback_hierarchy", {}),
            "component_names": component_names,
            "hashtags": hashtags,
            "future_claim_categories_to_support": [
                "apparatus/system",
                "method/process",
                "computer-readable medium when software is involved",
                "composition/manufacture when supported by the invention type",
                "fallback embodiments and alternatives",
            ],
        },
    }
