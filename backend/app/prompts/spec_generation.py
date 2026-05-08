SPEC_GENERATION_SLUSKY = """
## Slusky Context: Specification Writing for Omnibus-Claim Provisionals

The application will contain only this claim:

"The invention as described herein."

Therefore, the specification carries the priority-support burden. Apply Slusky
to discover and explain the invention, not to output a claim hierarchy.

**BACKGROUND OF THE INVENTION**
- Begin with the technical field/context from the hashtags and components.
- Describe prior approaches and shortcomings at a high level.
- Create problem-focused dramatic tension.
- Avoid admissions that unnecessary details are prior art.
- Do not disclose the inventor's solution in the Background.

**SUMMARY OF THE INVENTION**
- Tell the invention story in readable prose.
- Start with the broad solution or, if the problem discovery is the core value,
  start with that discovery and then the solution.
- Close the loop: explain how the solution solves the identified problem.
- Preserve breadth with "in some embodiments," "may," "optionally," and
  "for example" for nonessential details.
- Do not include numbered claims or claim-style lists.

**DETAILED DESCRIPTION**
- Expand the Summary into an enabling technical disclosure.
- Point out the inventive departure explicitly.
- Be detailed where the invention lives.
- Include structure, function, interactions, operation flow, implementation
  details, parameters/ranges when useful, and at least one concrete example.
- Include best-mode style disclosure when preferred implementation details are
  provided by the user.
- Include alternatives and variations for important features so later claim
  drafting has fallback support.
- For software/AI inventions, disclose architecture, data structures, inputs,
  outputs, algorithms/workflows, training/inference details when applicable,
  and computing environment.
- Use paragraph numbering format: [0001], [0002], etc.

**FIGURES**
- Use figure callouts to support enablement.
- Every reference numeral in the figure_callout_map must be described in the
  Detailed Description.
- Use even reference numerals and consistent terminology.

**ABSTRACT**
- One paragraph, fewer than 150 words.
- Technical summary only; avoid legal phrases and marketing language.
"""

SPEC_GENERATION_PROMPT = """Generate a complete priority-focused provisional patent specification.

The exported application will contain exactly one claim:
{claims_summary}

Master Problem-Solution Statement: {master_pss}
Inventive Departure: {inventive_departure}
Field of Invention: {field_of_invention}
Hashtags: {hashtags}

Priority Support Plan:
{priority_support_plan}

Analyzed Components:
{components_summary}

Generate specification sections that would help support later substantive
apparatus, system, method, composition, and/or computer-readable-medium claims
where those categories fit the technology. Do not write those claims. Put the
technical support into the Summary, Detailed Description, examples, variations,
and figure-backed disclosure.

Return a JSON object with:

1. "title": Descriptive title, broad but accurate.

2. "background": Complete Background of the Invention section.
   - 2-4 paragraphs.
   - Technical field first.
   - Prior-art shortcomings at a high level.
   - No solution details, no drawing references, no unnecessary admissions.

3. "summary": Complete Summary of the Invention section.
   - Readable story-telling summary, not a claim restatement.
   - Broad solution first unless problem discovery should lead.
   - Optional/fallback features clearly qualified.
   - Mention different implementation categories only as embodiments, not claims.

4. "detailed_description": Complete Detailed Description section.
   - Use paragraph numbering: [0001], [0002], etc.
   - Minimum 1,200 words unless the invention is genuinely simple.
   - Include: overview, architecture/components, operation workflow, detailed
     implementation, example embodiment, alternatives/variations, best-mode
     style preferred implementation when available, and closing nonlimiting
     boilerplate.
   - Use figure references and placeholder callouts like {{100}}, {{102}}, etc.
   - Explicitly connect the inventive departure to the problem being solved.
   - Teach how to make/implement and how to use/operate the invention.

5. "abstract": One paragraph, fewer than 150 words, plain technical language.

6. "figure_callout_map": JSON object mapping callout numbers to element names.
   Use 100-series for FIG. 1 top-level elements, 200-series for FIG. 2 details,
   and even numbers only.

7. "priority_support_matrix": Array of objects, each with:
   - "future_claim_target": e.g. "system", "method", "software medium",
     "apparatus", "fallback embodiment"
   - "support_location": paragraph numbers or section names
   - "support_type": "structure" | "function" | "operation" | "example" |
     "variation" | "figure" | "best_mode"
   - "support_summary": concise explanation
   - "review_note": attorney review issue or empty string

8. "enablement_checklist": Object with:
   - "make_support": string
   - "use_support": string
   - "written_description_support": string
   - "variations_support": string
   - "known_gaps": array of strings

9. "attorney_review_notes": Array of concise notes about assumptions, missing
   inventor detail, or issues to confirm before filing.

Return ONLY valid JSON, no markdown, no explanation."""
