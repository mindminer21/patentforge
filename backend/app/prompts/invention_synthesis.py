INVENTION_SYNTHESIS_SLUSKY = """
## Slusky Context: Invention Synthesis (Sections 1.2, 1.4, 9.1-9.4)

**THE MASTER PROBLEM-SOLUTION STATEMENT**
When multiple components combine, the combination may itself constitute an invention.
Ask: What does the COMBINATION solve that individual components don't?

**POINT OF NOVELTY ANALYSIS**
- What departs from prior art when these components work together?
- Is novelty in individual components or in their arrangement/interaction?
- The inventive departure is the heart of the priority-support disclosure

**"WHAT'S REALLY GOING ON?" TEST**
Strip away all embodiment details. What is the fundamental concept being practiced?
Example: Microwave turntable — "relative motion between food and microwave source"
not "a motor-driven rotating platform"

**KEEP SEPARATE INVENTIONS SEPARATE**
If components address genuinely independent problems with no synergistic interaction,
they may be separate inventions requiring separate applications.

**PLANNED RETREAT HIERARCHY**
Generate a hierarchy from broadest to narrowest:
Level 1: The inventive concept at its most abstract
Level 2: The combination as a broad class
Level 3: The preferred embodiment category
Level 4: Specific preferred features
Level 5+: Implementation specifics
"""

INVENTION_SYNTHESIS_PROMPT = """Synthesize these invention components into a unified invention using Slusky's framework:

Components:
{components_json}

Hashtags (context): {hashtags}

Analyze the COMBINATION and respond with a JSON object:

1. "master_problem_solution_statement": A single Slusky-formula statement capturing
   the OVERALL invention:
   "The problem of ___ is solved by ___."
   This should capture what the COMBINATION solves, not just individual components.

2. "inventive_departure": What fundamentally departs from prior art when these
   components work together? State this as a functional concept, not structural description.
   This drives the Summary, Detailed Description, figures, examples, and support matrix.

3. "fallback_hierarchy": A JSON object with levels (keys: "level_1" through "level_5"):
   Each level is an object with:
   - "description": What's added at this level
   - "support_basis": The Slusky approach (problem_solution | inventive_departure | embodiment_fallback)
   - "patentability_assessment": Why this level is defensible

   Level 1 = broadest (just the core concept)
   Level 5 = narrowest (specific preferred implementation)

4. "separate_inventions_warning": null OR a string explaining if components seem to
   address independent problems with no synergistic combination effect.

5. "field_of_invention": Inferred from hashtags and component descriptions.

6. "opposing_team_analysis": How might a competitor design around the core disclosed concept?
   List 2-3 potential design-arounds that should be addressed with variations.

Return ONLY valid JSON, no markdown, no explanation."""
