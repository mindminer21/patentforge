CLAIM_GENERATION_SLUSKY = """
## Slusky Context: Omnibus-Claim Provisional Mode

PatentForge no longer generates a substantive provisional claim set. Slusky's
problem-solution and inventive-departure analysis is used to identify what the
specification must support, not to output apparatus/method/system/dependent
claims in the provisional deliverable.

**MANDATORY CLAIM OUTPUT**
- Exactly one claim.
- Claim 1 text must be exactly: "The invention as described herein."
- No dependent claims.
- No substantive apparatus, method, system, composition, or CRM claims.

**HOW SLUSKY IS STILL USED**
- Master problem-solution statement defines the core disclosure.
- WHAT/HOW separation identifies broad concept vs. implementation detail.
- Planned Retreat becomes fallback disclosure, examples, alternatives, and
  embodiments in the specification.
- Claim-quality discipline becomes a support-matrix discipline: future claim
  concepts must be traceable to enabling written description.
"""

CLAIM_GENERATION_PROMPT = """Create the deterministic omnibus claim payload for this invention.

Master Problem-Solution Statement: {master_pss}
Inventive Departure: {inventive_departure}
Fallback Hierarchy: {fallback_hierarchy}
Context Hashtags: {hashtags}
Field: {field_of_invention}

Analyzed Components:
{components_summary}

Return ONLY valid JSON with this exact shape:

{{
  "claiming_mode": "single_omnibus_priority_claim",
  "required_claim_text": "The invention as described herein.",
  "claims": [
    {{
      "claim_number": 1,
      "claim_type": "omnibus",
      "statutory_class": "omnibus",
      "parent_claim_number": null,
      "claim_text": "The invention as described herein.",
      "slusky_basis": "priority_disclosure_support",
      "planned_retreat_level": 0,
      "drafting_notes": "Fixed omnibus claim; substantive claim drafting is deferred."
    }}
  ],
  "priority_support_plan": {{
    "future_claim_categories_to_support": [],
    "fallback_disclosure_targets": [],
    "attorney_review_notes": []
  }}
}}"""
