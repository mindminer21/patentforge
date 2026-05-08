FIGURE_PLANNING_SLUSKY = """
## Slusky Context: Figure Planning (Section 7.4.4)

**INVERTED PYRAMID PRINCIPLE**
- FIG. 1 is ALWAYS the high-level overview / system block diagram
- Subsequent figures add detail progressively
- The figure showing the INVENTIVE DEPARTURE gets the most callouts and detail

**FIGURE TYPES BY INVENTION TYPE**
- Block diagram: Always (FIG. 1 system overview)
- Flowchart: Method inventions (steps as diamonds/rectangles)
- Detail view: Where inventive departure lives
- Cross-section: Mechanical inventions
- Circuit diagram: Electrical inventions
- Network diagram: Distributed/IoT inventions

**CALLOUT NUMBERING (MPEP-COMPLIANT)**
- 100-series: Top-level system components (FIG. 1)
- 200-series: Sub-components of primary inventive element (FIG. 2)
- 300-series: Sub-components of secondary elements (FIG. 3)
- Steps in flowcharts: S100, S200, S300...
- EVEN numbers preferred (room for amendments)
- Same element = SAME number in every figure

**EVERY CALLOUT MUST APPEAR IN:**
1. Brief Description of Drawings
2. Detailed Description
"""

FIGURE_PLANNING_PROMPT = """Design the patent figure set for this priority-focused provisional application.

The application uses only one omnibus claim. Do not infer substantive claim
limitations from the claim text; use the disclosure and callout map to plan
figures that help enable the invention.

Omnibus Claim:
{claims_text}

Detailed Description excerpt:
{description_excerpt}

Figure Callout Map from spec:
{callout_map}

Hashtags: {hashtags}

Design the optimal figure set. Return a JSON object with a "figures" array.
Each figure object must have:
- "figure_number": integer
- "figure_type": "block_diagram" | "flowchart" | "detail_view" | "cross_section" | "exploded_view" | "network_diagram" | "circuit_diagram"
- "title": Short descriptive title (e.g., "System Overview" or "Temperature Control Module Detail")
- "description": Description for "Brief Description of Drawings" entry
  Format: "FIG. N is a [type] of [description] embodying the principles of the invention."
- "callouts": Array of callout objects, each with:
  - "number": string (e.g., "100", "102", "S100")
  - "name": element name
  - "description": what this element represents in context of invention
- "nano_banana_prompt": Complete Nano Banana Pro prompt for generating this figure.
  Must specify:
  * "Patent-style black and white technical line drawing."
  * The figure type and what it shows
  * All callout numbers and what they label
  * "Leader lines connecting numbers to corresponding elements."
  * "No shading, no color. White background. MPEP-compliant patent figure format."
- "shows_inventive_departure": boolean — true for the figure showing the core invention

RULES:
- FIG. 1 MUST be the system-level block diagram (inverted pyramid)
- Minimum 2 figures, maximum 4 for MVP
- The figure with shows_inventive_departure=true gets the most detailed callouts
- All callout numbers must be EVEN integers (100, 102, 104...) except flowchart steps (S100, S200...)
- Same element must use same callout number across all figures

Return ONLY valid JSON with a "figures" array, no markdown, no explanation."""
