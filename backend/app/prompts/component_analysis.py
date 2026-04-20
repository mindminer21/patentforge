COMPONENT_ANALYSIS_SLUSKY = """
## Slusky Context: Component Analysis (Sections 1.1-1.5)

**BEGIN FROM THE PROBLEM, NOT THE EMBODIMENT**
- Embodiment-based analysis captures HOW
- Problem-solution analysis captures WHAT and WHY
- Classic mistake: The Konaclip missed the Gem clip because it focused on structure, not function

**SEPARATE WHAT FROM HOW**
- WHAT = the element(s) that solve the problem (claim this)
- HOW = implementation details that could be swapped out (don't claim this)
- Example: Ball solves writing problem (WHAT) | Ink regulation implements (HOW)

**FAR-FETCHED EMBODIMENT TEST**
- Imagine an outlandish alternative that still solves the problem
- What limitations are absent from this alternative?
- Those absent limitations are NOT essential to the solution
- This reveals the true breadth of the WHAT

**PROBLEM-SOLUTION STATEMENT FORMAT**
"The problem of [PROBLEM] is solved by [SOLUTION_CONCEPT]."
- Use functional, not structural language
- The solution should be as broad as possible while still solving the problem
"""

COMPONENT_ANALYSIS_PROMPT = """Analyze this invention component using Slusky's framework:

Problem: {problem}
Solution: {solution}

Respond with a JSON object containing:

1. "problem_solution_statement": The Slusky formula statement:
   "The problem of ___ is solved by ___."
   Use functional/conceptual language. Be as broad as possible while accurate.

2. "what_analysis": The WHAT — the essential concept that solves the problem.
   This is what should be claimed. Express functionally, not structurally.

3. "how_analysis": The HOW — implementation details that could be swapped out.
   These are embodiment details that should go in dependent claims or spec, not independent claims.

4. "far_fetched_alternative": An outlandish alternative implementation that still solves
   the same problem. This reveals what's truly essential (WHAT) vs. incidental (HOW).

5. "breadth_rating": "too_broad" | "appropriate" | "too_narrow" — assessment of
   whether the problem-solution statement is at the right level of abstraction.

6. "broadening_suggestions": List of 1-3 ways the claim scope could be broadened
   while still solving the stated problem.

Return ONLY valid JSON, no markdown, no explanation."""
