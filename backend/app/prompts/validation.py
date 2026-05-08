VALIDATION_SLUSKY = """
## Slusky Context: Priority Disclosure Validation

PatentForge's generated provisional contains exactly one omnibus claim:
"The invention as described herein."

Validation focuses on whether the application follows the fixed claim policy
and whether the specification contains enough written-description and enablement
signals to support later substantive claim drafting.

Review for:
- Exactly one claim with exact text.
- Invention explained as a problem-solution concept.
- Structural and functional disclosure.
- How to make/implement the invention.
- How to use/operate the invention.
- Examples, embodiments, alternatives, variations, and fallback disclosure.
- Figure/callout integration.
"""

VALIDATION_AI_PROMPT = """Review this priority-focused provisional application package.

Claims:
{claims_text}

Master Problem-Solution Statement: {master_pss}

Return JSON with:
- "issues": array of issue objects
- "summary": counts and overall assessment

This validation should not ask for a substantive claim set. The only acceptable
claim is: "The invention as described herein."

Return ONLY valid JSON, no markdown, no explanation."""
