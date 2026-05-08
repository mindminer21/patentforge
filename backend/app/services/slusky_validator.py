"""
Automated Slusky and priority-disclosure validation using rule-based checks.
Does NOT rely on AI — purely programmatic validation.
"""
import re
from typing import List, Dict, Any

from app.services.omnibus_claim import OMNIBUS_CLAIM_TEXT, is_omnibus_claim_text


SUSPICIOUS_MODIFIERS = [
    "high-resolution", "high resolution", "low-resolution", "rapidly", "quickly",
    "efficiently", "automobile", "automotive", "high-speed", "high speed",
    "low-power", "low power", "precisely", "accurately", "real-time",
    "optimally", "maximally", "minimally",
]

EXPLAINING_PATTERNS = [
    (r"adapted for use with", "explaining_not_defining"),
    (r"wherein the advantage is", "explaining_not_defining"),
    (r"for improving", "explaining_not_defining"),
    (r"of a type applicable for", "explaining_not_defining"),
    (r"in order to improve", "explaining_not_defining"),
    (r"so as to provide", "explaining_not_defining"),
    (r"thereby (improving|enhancing|reducing|increasing)", "explaining_not_defining"),
]


def check_antecedent_basis(claim_text: str) -> List[Dict[str, Any]]:
    """Check that every 'the X' or 'said X' has a prior 'a X' or 'an X'."""
    issues = []
    # Tokenize: find all noun phrases introduced with a/an and referenced with the/said
    introduced = set()
    text_lower = claim_text.lower()

    # Extract noun phrases after "a" or "an"
    intro_matches = re.finditer(r'\b(?:a|an)\s+([a-z][a-z\s\-]*?)(?:\s+comprising|\s+configured|\s+coupled|\s+connected|\s*[,;]|\s+that\b|\s+which\b|\s+for\b)', text_lower)
    for m in intro_matches:
        noun = m.group(1).strip().split()[0]  # first word of noun phrase
        introduced.add(noun)

    # Find "the X" or "said X" references
    ref_matches = re.finditer(r'\b(?:the|said)\s+([a-z][a-z\s\-]*?)(?:\s+comprising|\s+configured|\s+coupled|\s+connected|\s*[,;]|\s+that\b|\s+which\b|\s+for\b|\s+is\b|\s+are\b|\s*$)', text_lower)
    for m in ref_matches:
        noun = m.group(1).strip().split()[0]
        # Skip common non-noun uses
        if noun in {"invention", "method", "system", "apparatus", "claim", "above", "following", "present"}:
            continue
        if noun not in introduced:
            issues.append({
                "severity": "critical",
                "category": "antecedent_basis",
                "location": m.group(0).strip(),
                "slusky_principle": "Antecedent Basis — every 'the/said' must have prior 'a/an'",
                "description": f"'{m.group(0).strip()}' appears without prior introduction with 'a' or 'an'",
                "suggested_fix": f"Add 'a {noun}' earlier in the claim, or change to 'a {noun}' if this is the first reference",
            })
    return issues


def check_suspicious_modifiers(claim_text: str) -> List[Dict[str, Any]]:
    """Flag adjectives/adverbs that may be unnecessary narrowing."""
    issues = []
    text_lower = claim_text.lower()
    for modifier in SUSPICIOUS_MODIFIERS:
        if modifier in text_lower:
            issues.append({
                "severity": "warning",
                "category": "unnecessary_modifier",
                "location": modifier,
                "slusky_principle": "Scrutinize Every Modifier — remove if doesn't add patentability",
                "description": f"Potentially unnecessary modifier: '{modifier}'",
                "suggested_fix": f"Consider removing '{modifier}' or defining it precisely if it distinguishes from prior art",
            })
    return issues


def check_explaining_language(claim_text: str) -> List[Dict[str, Any]]:
    """Flag explaining-rather-than-defining patterns."""
    issues = []
    text_lower = claim_text.lower()
    for pattern, category in EXPLAINING_PATTERNS:
        m = re.search(pattern, text_lower)
        if m:
            issues.append({
                "severity": "warning",
                "category": category,
                "location": m.group(0),
                "slusky_principle": "Define, Don't Explain — claims define boundaries, not operation",
                "description": f"Explaining language detected: '{m.group(0)}'",
                "suggested_fix": "Replace with a structural or functional definition of what the element IS, not what it's for",
            })
    return issues


def check_the_invention_misuse(claim_text: str, is_spec: bool = False) -> List[Dict[str, Any]]:
    """Flag 'the invention' misuse."""
    issues = []
    if is_omnibus_claim_text(claim_text):
        return issues
    text_lower = claim_text.lower()
    if "the invention" in text_lower:
        issues.append({
            "severity": "warning",
            "category": "invention_misuse",
            "location": "the invention",
            "slusky_principle": "Don't Call Something 'The Invention' When It's Not",
            "description": "Claims/spec should not reference 'the invention' to describe optional features or specific embodiments",
            "suggested_fix": "Use 'an embodiment' or 'one aspect' or qualify with 'optionally'",
        })
    return issues


def check_transitional_phrase(claim_text: str, claim_type: str = "independent") -> List[Dict[str, Any]]:
    """Check that 'comprising' is used unless there's a reason otherwise."""
    issues = []
    if claim_type == "independent":
        text_lower = claim_text.lower()
        if "consisting of" in text_lower and "comprising" not in text_lower:
            issues.append({
                "severity": "warning",
                "category": "transitional_phrase",
                "location": "consisting of",
                "slusky_principle": "Use 'comprising' as default — 'consisting of' is closed-ended and narrowing",
                "description": "Independent claim uses 'consisting of' (closed-ended). This limits claim scope significantly.",
                "suggested_fix": "Change to 'comprising' unless 'consisting of' is specifically needed to distinguish prior art",
            })
    return issues


def check_multiparty(claim_text: str) -> List[Dict[str, Any]]:
    """Basic check for multiparty infringement scenarios."""
    issues = []
    text_lower = claim_text.lower()
    # Simple heuristic: multiple actors in a method claim
    actor_patterns = [
        r"(?:user|customer|server|client|provider|recipient|sender)\s+(?:receives|sends|transmits|performs|executes)",
    ]
    for pattern in actor_patterns:
        if re.search(pattern, text_lower):
            issues.append({
                "severity": "warning",
                "category": "multiparty",
                "location": re.search(pattern, text_lower).group(0),
                "slusky_principle": "Single-Party Infringement — all steps must be performable by one party",
                "description": "Potential multiparty infringement: different actors may perform different steps",
                "suggested_fix": "Restructure claim so a single party performs all steps, or convert to system claim",
            })
    return issues


def _build_summary(issues: List[Dict[str, Any]]) -> Dict[str, Any]:
    """Build the validation report summary shared by claim/disclosure checks."""
    critical = [i for i in issues if i["severity"] == "critical"]
    warnings = [i for i in issues if i["severity"] == "warning"]
    suggestions = [i for i in issues if i["severity"] == "suggestion"]

    overall = "pass"
    if critical:
        overall = "critical_issues"
    elif warnings:
        overall = "needs_revision"

    return {
        "total_issues": len(issues),
        "critical_count": len(critical),
        "warning_count": len(warnings),
        "suggestion_count": len(suggestions),
        "overall_assessment": overall,
        "has_critical_issues": len(critical) > 0,
    }


def validate_omnibus_claim_policy(claim_texts: List[str]) -> Dict[str, Any]:
    """Validate the mandatory one-claim omnibus policy."""
    issues: List[Dict[str, Any]] = []

    if len(claim_texts) != 1:
        issues.append({
            "severity": "critical",
            "category": "omnibus_claim_policy",
            "claim_number": None,
            "location": "claims",
            "slusky_principle": "Priority-first provisional mode — one fixed omnibus claim only",
            "description": (
                f"Application must contain exactly one claim; found {len(claim_texts)}."
            ),
            "suggested_fix": f"Remove all claims except: 1. {OMNIBUS_CLAIM_TEXT}",
        })

    if claim_texts:
        first_claim = claim_texts[0].strip()
        if first_claim != OMNIBUS_CLAIM_TEXT:
            issues.append({
                "severity": "critical",
                "category": "omnibus_claim_text",
                "claim_number": 1,
                "location": first_claim,
                "slusky_principle": "Required claim text is exact and deterministic",
                "description": (
                    "Claim 1 must be exactly 'The invention as described herein.'"
                ),
                "suggested_fix": OMNIBUS_CLAIM_TEXT,
            })

    for extra_index, extra_claim in enumerate(claim_texts[1:], start=2):
        issues.append({
            "severity": "critical",
            "category": "additional_claim_not_allowed",
            "claim_number": extra_index,
            "location": extra_claim[:120],
            "slusky_principle": "Priority-first provisional mode — no substantive claim set",
            "description": "Additional claims are not allowed in omnibus-claim mode.",
            "suggested_fix": "Delete this claim and put any useful technical detail in the specification.",
        })

    return {
        "mode": "single_omnibus_priority_claim",
        "issues": issues,
        "summary": _build_summary(issues),
    }


def validate_claims(claim_texts: List[str], master_pss: str = "") -> Dict[str, Any]:
    """
    Validate PatentForge's single fixed omnibus claim policy.

    The old multi-claim Slusky checks remain available as helper functions for
    targeted diagnostics, but generated applications now intentionally use one
    omnibus claim and rely on the specification for priority support.
    Returns a validation report dict.
    """
    policy_report = validate_omnibus_claim_policy(claim_texts)
    if policy_report["summary"]["overall_assessment"] == "pass":
        return policy_report

    all_issues = []
    all_issues.extend(policy_report["issues"])
    for i, claim_text in enumerate(claim_texts, start=1):
        claim_issues = []
        # Determine type heuristically
        claim_type = "dependent" if f"claim {i-1}" in claim_text.lower() or "the apparatus of" in claim_text.lower() or "the method of" in claim_text.lower() or "the system of" in claim_text.lower() else "independent"

        claim_issues += check_antecedent_basis(claim_text)
        claim_issues += check_suspicious_modifiers(claim_text)
        claim_issues += check_explaining_language(claim_text)
        claim_issues += check_the_invention_misuse(claim_text)
        claim_issues += check_transitional_phrase(claim_text, claim_type)
        claim_issues += check_multiparty(claim_text)

        # Single-sentence check
        # Count sentence-ending punctuation (excluding the final period)
        text_stripped = claim_text.strip().rstrip(".")
        if ". " in text_stripped:
            claim_issues.append({
                "severity": "critical",
                "category": "single_sentence",
                "location": "entire claim",
                "slusky_principle": "USPTO Rule — each claim must be a single sentence",
                "description": "Claim contains multiple sentences",
                "suggested_fix": "Rewrite as a single sentence using semicolons and commas",
            })

        for issue in claim_issues:
            issue["claim_number"] = i

        all_issues.extend(claim_issues)

    return {
        "mode": "single_omnibus_priority_claim",
        "issues": all_issues,
        "summary": _build_summary(all_issues),
    }


def _section_text(application, section: str) -> str:
    return (getattr(application, section, None) or "").strip()


def _word_count(text: str) -> int:
    return len(re.findall(r"\b\w+\b", text))


def _has_any(text: str, terms: List[str]) -> bool:
    text_lower = text.lower()
    return any(term in text_lower for term in terms)


def validate_priority_disclosure(
    application,
    claim_texts: List[str],
    master_pss: str = "",
) -> Dict[str, Any]:
    """
    Validate the final provisional package for omnibus-claim policy and
    specification signals that support priority, written description, and
    enablement review.
    """
    claim_report = validate_claims(claim_texts, master_pss)
    issues: List[Dict[str, Any]] = list(claim_report["issues"])

    title = _section_text(application, "title")
    background = _section_text(application, "background")
    summary = _section_text(application, "summary")
    detailed = _section_text(application, "detailed_description")
    abstract = _section_text(application, "abstract")
    drawings = _section_text(application, "brief_description_of_drawings")
    full_spec = "\n\n".join([background, summary, detailed, abstract])

    required_sections = {
        "title": title,
        "background": background,
        "summary": summary,
        "detailed_description": detailed,
        "abstract": abstract,
    }
    for section, text in required_sections.items():
        if not text:
            severity = "critical" if section in {"summary", "detailed_description"} else "warning"
            issues.append({
                "severity": severity,
                "category": "missing_specification_section",
                "claim_number": None,
                "location": section,
                "slusky_principle": "The specification carries priority support in omnibus-claim mode",
                "description": f"The {section.replace('_', ' ')} section is missing.",
                "suggested_fix": "Generate or draft this section before filing.",
            })

    detailed_words = _word_count(detailed)
    if detailed and detailed_words < 800:
        issues.append({
            "severity": "warning",
            "category": "thin_detailed_description",
            "claim_number": None,
            "location": "detailed_description",
            "slusky_principle": "Enablement requires enough guidance to make and use the invention",
            "description": (
                f"Detailed Description is {detailed_words} words; priority-focused drafts "
                "should usually include substantial implementation detail."
            ),
            "suggested_fix": "Add architecture, components, operation flow, examples, and alternatives.",
        })

    if detailed and not _has_any(detailed, ["make", "build", "construct", "assemble", "implement", "configure", "form"]):
        issues.append({
            "severity": "warning",
            "category": "make_support",
            "claim_number": None,
            "location": "detailed_description",
            "slusky_principle": "Enablement requires teaching how to make the invention",
            "description": "Detailed Description may lack explicit make/implementation support.",
            "suggested_fix": "Explain components, configuration, assembly, algorithms, materials, or architecture.",
        })

    if detailed and not _has_any(detailed, ["use", "operate", "operation", "workflow", "process", "step", "receive", "generate"]):
        issues.append({
            "severity": "warning",
            "category": "use_support",
            "claim_number": None,
            "location": "detailed_description",
            "slusky_principle": "Enablement requires teaching how to use the invention",
            "description": "Detailed Description may lack explicit operation/use support.",
            "suggested_fix": "Add a step-by-step operating workflow and at least one use example.",
        })

    if full_spec and not _has_any(full_spec, ["embodiment", "example", "implementation"]):
        issues.append({
            "severity": "warning",
            "category": "missing_examples",
            "claim_number": None,
            "location": "specification",
            "slusky_principle": "Written description shows possession through embodiments and examples",
            "description": "Specification does not appear to include concrete embodiments or examples.",
            "suggested_fix": "Add at least one concrete embodiment with enough detail for a skilled person.",
        })

    if full_spec and not _has_any(full_spec, ["alternative", "variation", "optionally", "may include", "in some embodiments"]):
        issues.append({
            "severity": "warning",
            "category": "missing_variations",
            "claim_number": None,
            "location": "specification",
            "slusky_principle": "Slusky planned retreat becomes fallback disclosure in omnibus mode",
            "description": "Specification may lack alternatives and fallback variations.",
            "suggested_fix": "Add variations for important elements, parameters, modules, and workflows.",
        })

    if drawings and detailed and "fig." in drawings.lower() and "fig." not in detailed.lower():
        issues.append({
            "severity": "warning",
            "category": "figure_integration",
            "claim_number": None,
            "location": "detailed_description",
            "slusky_principle": "Figures should be tied to the Detailed Description with reference numerals",
            "description": "Brief Description references figures, but Detailed Description may not integrate them.",
            "suggested_fix": "Describe each figure and its reference numerals in the Detailed Description.",
        })

    return {
        "mode": "priority_disclosure_validation",
        "issues": issues,
        "summary": _build_summary(issues),
    }
