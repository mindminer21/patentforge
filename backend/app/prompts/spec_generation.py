SPEC_GENERATION_SLUSKY = """
## Slusky Context: Specification Writing (Section 7)

**BACKGROUND OF THE INVENTION (Section 7.2)**
- Begin with field of invention (from hashtags)
- Describe prior art shortcomings at HIGH LEVEL — conclusory, not detailed
- Create dramatic tension ("there's a problem")
- Keep short
- DO NOT reference drawings
- DO NOT give away inventor's discoveries (save for Summary)
- DO NOT include excessive prior art detail

**SUMMARY OF THE INVENTION (Section 7.3)**
- First sentence: one-sentence solution "In accordance with the invention, [solution]"
- Close the loop: explain how solution solves the problem
- Inverted pyramid: most important features first
- Qualify optional features: "may," "optionally," "if desired"
- NEVER call optional features "the invention"
- If inventor discovered the PROBLEM (not just solution): use creative lead-in

**DETAILED DESCRIPTION (Section 7.4)**
- Expand Background/Summary as a template
- Illustrate the problem (if possible, with figure references)
- Illustrate the solution — explicitly call out "In accordance with the invention..."
- Point out inventive departure explicitly
- Be detailed WHERE THE INVENTION LIVES (detail proportional to closeness to invention)
- Use inverted pyramid (high-level overview first, details later)
- Collect variations and alternatives at end
- EVERY reference numeral in drawings MUST be mentioned
- Paragraph numbering format: [0001], [0002], etc.

**ABSTRACT**
- One paragraph, <150 words
- Derived from Summary's one-sentence solution
- No legal phrases ("comprising," "said," etc.)
- Plain language description of the invention
"""

SPEC_GENERATION_PROMPT = """Generate a complete patent specification for this invention:

Master Problem-Solution Statement: {master_pss}
Inventive Departure: {inventive_departure}
Field of Invention: {field_of_invention}
Hashtags: {hashtags}

Claims Summary:
{claims_summary}

Analyzed Components:
{components_summary}

Generate the specification sections. Return a JSON object with:

1. "title": Descriptive title (not limiting, derived from master PSS, no narrowing language)

2. "background": Complete Background of the Invention section.
   - 2-4 paragraphs
   - Field of invention first
   - Prior art shortcomings (high-level, conclusory)
   - Dramatic tension building
   - NO inventor discoveries, NO drawing references, NO excessive prior art detail

3. "summary": Complete Summary of the Invention section.
   - First sentence: "In accordance with the invention, [one-sentence solution]"
   - Close the loop (how solution solves problem)
   - Optional/fallback features with "may," "optionally," "if desired"
   - NEVER call optional features "the invention"

4. "detailed_description": Complete Detailed Description section.
   - Use paragraph numbering: [0001], [0002], etc.
   - "Referring now to FIG. 1..." style figure references (use placeholder callouts like {{100}}, {{102}}, etc.)
   - Explicit "In accordance with the invention..." statements
   - Point out inventive departure
   - Alternatives and variations at end
   - Closing boilerplate paragraph

5. "abstract": One paragraph, <150 words, plain language, no legal phrases.

6. "figure_callout_map": A JSON object mapping callout numbers to element names.
   Use 100-series for FIG. 1 top-level elements, 200-series for FIG. 2 details, etc.
   Example: {{"100": "system overview", "102": "sensing module", "104": "control unit"}}
   Use EVEN numbers only (leaves room for amendments).

Return ONLY valid JSON, no markdown, no explanation."""
