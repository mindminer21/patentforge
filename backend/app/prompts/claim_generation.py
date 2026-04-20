CLAIM_GENERATION_SLUSKY = """
## Slusky Context: Claim Generation (Sections 2.1-2.3, 3.1-3.4, 5.1-5.4)

**DUAL CLAIMING TRACKS**

Track 1 — Problem-Solution Based Claiming (PSB):
1. Remove problem language from master PSS (keep context)
2. Stitch into claim form with minimal words
3. Compare to original statement — verify nothing lost

Track 2 — Inventive-Departure Based Claiming (IDB):
1. Write inventive departure as final (key) limitation
2. Work backward — add only what's needed for antecedent support + context
3. Compare to problem-solution statement as benchmark

**CLAIM SET REQUIREMENTS**
- 1 independent apparatus claim (broadest — uses PSB or IDB)
- 1 independent method claim (broadest)
- 1 independent system claim (if applicable)
- 3-5 dependent claims per independent (Planned Retreat hierarchy)
- 1-2 definition claims for potentially vague terms
- 1 Beauregard claim if software invention (indicated by hashtags)

**CLAIM DRAFTING RULES**
- Each claim MUST be a single sentence
- Default transitional: "comprising" (open-ended, broader)
- "consisting of" = closed-ended (use only if critical to distinguish prior art)
- Every "the X" or "said X" needs prior "a X" or "an X" (antecedent basis)
- No multiparty infringement (single actor must perform all steps)
- Functional language preferred over structural where possible
- No unnecessary modifiers
- No HOW limitations in independent claims
- No explaining language ("adapted for use with", "wherein the advantage is")

**PLANNED RETREAT IN DEPENDENT CLAIMS**
Dependent claims implement fallback positions:
Claim 2: Narrows broadest independent by first fallback feature
Claim 3: Narrows claim 2 by second fallback feature
...and so on through the hierarchy
"""

CLAIM_GENERATION_PROMPT = """Generate patent claims for this invention using Slusky's dual-track method:

Master Problem-Solution Statement: {master_pss}
Inventive Departure: {inventive_departure}
Fallback Hierarchy: {fallback_hierarchy}
Context Hashtags: {hashtags}
Field: {field_of_invention}

Analyzed Components:
{components_summary}

Generate a complete claim set. Return a JSON object with a "claims" array.
Each claim object must have:
- "claim_number": integer (consecutive from 1)
- "claim_type": "independent" | "dependent"
- "statutory_class": "apparatus" | "method" | "system" | "composition" | "crm"
- "parent_claim_number": null (independent) or integer (dependent)
- "claim_text": The complete claim text (SINGLE SENTENCE, proper patent format)
- "slusky_basis": "problem_solution" | "inventive_departure" | "enforced_format"
- "planned_retreat_level": integer 0 (broadest) through 5 (narrowest)
- "drafting_notes": Brief explanation of claim strategy

REQUIRED CLAIMS:
1. Independent apparatus claim — broadest possible (use PSB or IDB, whichever is broader)
2. Independent method claim — broadest possible
3. Independent system claim — if hashtags indicate distributed/IoT/network invention
4. 3-5 dependent apparatus claims — implementing fallback hierarchy levels 1-5
5. 2-3 dependent method claims — implementing key fallback positions
6. 1-2 definition/claim-differentiation claims — clarify potentially vague terms
7. Beauregard (CRM) claim — if #machine-learning, #iot, #software, or similar hashtags present

VALIDATION before outputting each claim:
✓ Is it a single sentence?
✓ Does every "the X" / "said X" have prior "a X" / "an X"?
✓ Is "comprising" used unless there's a specific reason otherwise?
✓ Are there any unnecessary modifiers?
✓ Is there any HOW language in independent claims?
✓ Could a single party infringe this?
✓ Is the claim aligned with the problem-solution statement?

Return ONLY valid JSON with a "claims" array, no markdown, no explanation."""
