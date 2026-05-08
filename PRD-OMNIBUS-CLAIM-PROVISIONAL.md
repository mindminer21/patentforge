# PatentForge PRD: Priority-First Provisional Applications With One Omnibus Claim

## 1. Product Summary

PatentForge will generate priority-focused U.S. provisional patent application drafts that are technically robust, enable future claim drafting, and always include exactly one claim:

```text
1. The invention as described herein.
```

The product no longer drafts a substantive claim set for the provisional deliverable. Instead, it uses Slusky problem-solution analysis, written-description discipline, enablement checks, and figure-backed disclosure practices to make the specification carry the priority-support burden for later U.S. nonprovisional, PCT, and national-phase claim drafting.

## 2. Governing Inputs

### Local Methodology Sources

- `Whiz/patent-tools/SLUSKY-REFERENCE-GUIDE.md`
- `Whiz/patent-tools/SLUSKY-QUICK-REFERENCE.md`
- `Whiz/MindMiner/modules/patent-drafter/SLUSKY-PRINCIPLES.md`
- `Whiz/patent-tools/PATENT-DRAFTING-BEST-PRACTICES.md`
- `Whiz/patent-tools/extracted-content/Invention Analysis and Claiming Slusky.txt`

### Primary Legal/Practice Sources

- USPTO provisional guidance: provisional filing date requires a written description satisfying 35 U.S.C. 112(a); drawings necessary to understand the invention should be filed because new matter cannot be added later.
- USPTO MPEP 601.01(d): provisional applications do not require claims, but the specification must comply with 35 U.S.C. 112(a).
- USPTO MPEP 2161: written description, enablement, and best mode are separate disclosure requirements.
- USPTO MPEP 2173.05(r)/2175: omnibus claims are indefinite in U.S. utility examination, so this product must label the single omnibus claim as a provisional/PCT placeholder rather than a prosecutable U.S. utility claim strategy.
- PCT Article 3: an international application must contain one or more claims.
- PCT Article 6: claims must define the matter for which protection is sought, be clear and concise, and be fully supported by the description.
- PCT Rule 6.2 and 6.3: PCT claims generally should not rely on references to the description/drawings except where absolutely necessary, and should define the invention in terms of technical features.
- WIPO Patent Drafting Manual: the description should enable a skilled person to make and use the invention without undue burden, and support should scale with claim breadth.

## 3. Key Product Decision

PatentForge will intentionally separate:

1. **Priority disclosure quality**, handled by the specification, figures, examples, alternatives, and support matrix.
2. **Claim placeholder compliance**, handled by exactly one omnibus claim in the provisional deliverable.

This is not a statement that the omnibus claim is a best final claim for U.S. examination. It is a controlled drafting mode for provisional delivery and downstream PCT priority planning. The generated specification must be strong enough that later substantive claims can be drafted from the disclosure without adding new matter.

## 4. User Problem

Inventors and patent teams often want a fast provisional filing that preserves priority for a technically meaningful invention, while postponing expensive substantive claim drafting until a PCT or nonprovisional filing. Existing PatentForge behavior spent core generation effort on multi-claim Slusky claim sets. The new workflow should redirect that effort into enabling disclosure, implementation detail, fallback disclosure, and clear support for future claim types.

## 5. Goals

- Always generate exactly one claim with the exact text `The invention as described herein.`
- Generate technically solid specification sections that support later apparatus, system, method, composition, and computer-readable-medium claims where applicable.
- Preserve Slusky's invention-analysis strengths without outputting a claim hierarchy.
- Include alternatives, variations, fallback embodiments, examples, and best-mode style disclosure in the Detailed Description.
- Generate figures and callout-supported descriptions that help enable the invention.
- Validate the deliverable for omnibus-claim policy and priority-disclosure completeness.
- Update UI and docs so users understand the app is producing a priority-focused provisional, not a substantive claim set.

## 6. Non-Goals

- No multi-claim generation.
- No dependent claims.
- No apparatus/method/system/CRM claims in the exported Claims section.
- No claim tree as a dependency hierarchy.
- No guarantee that the omnibus claim itself will be accepted in any later national or regional examination.

## 7. Functional Requirements

### FR1: Deterministic Omnibus Claim

- The backend must create one and only one claim record per generated application.
- The claim text stored in the database must be exactly:

```text
The invention as described herein.
```

- Export must always render:

```text
1. The invention as described herein.
```

- API claim editing must reject attempts to change the claim text away from the required text.

### FR2: Specification-First Drafting

The specification generator must include:

- Broad technical field framing.
- Problem-solution narrative consistent with Slusky.
- A readable Summary that tells the invention story rather than restating claims.
- Detailed structural and functional descriptions.
- At least one concrete embodiment.
- Operation/use workflow.
- Implementation details for software, AI, mechanical, electrical, chemical, or distributed-system contexts as indicated by input hashtags/components.
- Variations and alternatives for important features.
- Best-mode style disclosure where the input provides preferred implementation detail.
- Explicit support for future claim categories where applicable.

### FR3: Priority Support Matrix

The AI generation output should include a structured support matrix in `claims_json` identifying:

- Future claim target/category.
- Supporting specification section or paragraph references.
- Support type: structure, function, operation, alternative, example, figure, or best mode.
- Known disclosure gaps or attorney-review notes.

### FR4: Figure Planning for Enablement

Figures must be planned from the invention disclosure, not from substantive claims. Figure prompts should focus on:

- High-level architecture.
- Inventive departure.
- Operation flow.
- Implementation details that help a skilled person make and use the invention.

### FR5: Validation

Validation must report:

- Whether exactly one omnibus claim is present.
- Whether the claim text is exact.
- Whether core specification sections are present.
- Whether the Detailed Description appears to include make/use support.
- Whether variations/alternatives and examples are present.
- Whether figure references/callouts are integrated where figures exist.

Validation is a drafting QA tool, not a legal opinion.

### FR6: UI/Copy

The frontend must stop describing the output as a claim tree or dual-track claim set. It should describe:

- Single omnibus claim.
- Priority support.
- Slusky disclosure analysis.
- Specification, figure, validation, and export workflow.

## 8. Generation Pipeline

1. Analyze components using Slusky problem-solution and WHAT/HOW separation.
2. Synthesize the invention: master problem-solution statement, inventive departure, fallback disclosure map.
3. Create the deterministic omnibus claim.
4. Validate omnibus-claim policy.
5. Generate the specification with a priority-support matrix.
6. Plan figures from the disclosure-support needs.
7. Generate figure prompts.
8. Generate figures.
9. Integrate figures and callouts into the specification.
10. Run final priority-disclosure validation.

## 9. Acceptance Criteria

- A generated application has exactly one claim row.
- `/api/applications/{id}/claims` returns exactly one claim with the required text.
- `/api/applications/{id}/claims/validate` passes only when the single claim is exact.
- DOCX exports contain only one numbered claim.
- No prompt asks the AI to draft dependent claims or a substantive claim set.
- Frontend generation progress says "Creating omnibus claim" rather than "Generating claims."
- Tests cover the exact omnibus claim validator and export behavior.

## 10. Risks and Attorney Review Notes

- PCT and many national/regional claim rules expect claims to define technical features and may object to omnibus claim language. The generated provisional should therefore be treated as a priority-disclosure artifact, not as the final claim strategy.
- U.S. utility examination rejects omnibus claims as indefinite. The system must not describe this as a U.S. utility claim best practice.
- Priority ultimately depends on whether later claims are fully supported and enabled by the provisional disclosure. The Detailed Description and figures are therefore the highest-risk, highest-value parts of the output.
