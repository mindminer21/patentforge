VALIDATION_SLUSKY = """
## Slusky Context: Claim Validation (Section 6 — Common Pitfalls)

**CRITICAL ISSUES (must fix before filing)**
1. Missing antecedent basis — "the X" or "said X" without prior "a X" or "an X"
2. Multiparty infringement — claim requires actions by multiple parties
3. Non-statutory subject matter (for software — no technical effect)

**WARNINGS (should fix)**
1. EXPLAINING instead of DEFINING
   - "adapted for use with" — why is this there?
   - "wherein the advantage is" — advantages don't define
   - "for improving" — purpose statements narrow without defining
   - "of a type applicable for" — meaningless limitation
2. UNNECESSARY MODIFIERS
   - High-speed, rapidly, efficiently, automobile, quickly
   - Any adjective/adverb that doesn't distinguish from prior art
3. HOW instead of WHAT in independent claims
   - Specific implementation details that could be replaced
4. INVENTION-SETTING BOUNDARY violations
   - Generating inputs outside the invention setting
   - Consumer action required for infringement
5. "The invention" misuse
   - Calling optional features "the invention"

**SUGGESTIONS (consider)**
1. Claims that could be broadened (unnecessary limitations)
2. Missing claim types (method claim for apparatus invention, etc.)
3. Terms that may be indefinite
"""

VALIDATION_AI_PROMPT = """Review these patent claims against Slusky's common pitfalls checklist:

Claims:
{claims_text}

Master Problem-Solution Statement: {master_pss}

For each issue found, classify by claim number and type. Return a JSON object with:

"issues": array of issue objects, each with:
- "claim_number": integer (or null if applies to all)
- "severity": "critical" | "warning" | "suggestion"
- "category": one of:
  "antecedent_basis" | "multiparty" | "explaining_not_defining" |
  "unnecessary_modifier" | "how_not_what" | "setting_boundary" |
  "invention_misuse" | "indefinite_term" | "broadening_opportunity"
- "location": quote the problematic text
- "slusky_principle": which principle is violated
- "description": explanation of the issue
- "suggested_fix": how to fix it

"summary":
- "total_issues": integer
- "critical_count": integer
- "warning_count": integer
- "suggestion_count": integer
- "overall_assessment": "pass" | "needs_revision" | "critical_issues"
- "pss_alignment": "aligned" | "broader_than_pss" | "narrower_than_pss" | "misaligned"

Return ONLY valid JSON, no markdown, no explanation."""
