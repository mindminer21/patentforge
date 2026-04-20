"""
Automated Slusky compliance validation using regex and rule-based checks.
Does NOT rely on AI — purely programmatic validation.
"""
import re
from typing import List, Dict, Any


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


def validate_claims(claim_texts: List[str], master_pss: str = "") -> Dict[str, Any]:
    """
    Run all automated Slusky compliance checks on a list of claim texts.
    Returns a validation report dict.
    """
    all_issues = []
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

    critical = [i for i in all_issues if i["severity"] == "critical"]
    warnings = [i for i in all_issues if i["severity"] == "warning"]
    suggestions = [i for i in all_issues if i["severity"] == "suggestion"]

    overall = "pass"
    if critical:
        overall = "critical_issues"
    elif warnings:
        overall = "needs_revision"

    return {
        "issues": all_issues,
        "summary": {
            "total_issues": len(all_issues),
            "critical_count": len(critical),
            "warning_count": len(warnings),
            "suggestion_count": len(suggestions),
            "overall_assessment": overall,
            "has_critical_issues": len(critical) > 0,
        }
    }
