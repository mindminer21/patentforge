# Product Requirements Document: AI Patent Application Generator

> **Current product direction:** PatentForge now follows the priority-first
> omnibus-claim workflow described in
> `PRD-OMNIBUS-CLAIM-PROVISIONAL.md`. Older references in this historical PRD to
> multi-claim generation, dependent claims, dual-track claim drafting, or claim
> trees are superseded by the single required claim:
> `1. The invention as described herein.`

**Version:** 1.0
**Date:** 2026-04-19
**Author:** Jeff Schell / Claude
**Status:** Draft

---

## 1. Problem Statement

### The Pain
Drafting a provisional patent application is a labor-intensive process requiring deep expertise in patent law, claim drafting methodology, and technical writing. Even experienced patent attorneys spend 10-40+ hours per application. The biggest risk is not time—it's *quality*: most first drafts suffer from embodiment-fixation, missing fallback positions, and claims that fail to capture the true inventive concept.

### The Insight
Ronald Slusky's "Invention Analysis and Claiming" provides a rigorous, systematic methodology for identifying inventive concepts and drafting claims that capture them at the right level of abstraction. This methodology is rule-based enough to be operationalized by AI.

### The Opportunity
An AI system that:
1. Structures invention intake around *components* (solutions to specific problems)
2. Lets users compose inventions by combining components
3. Applies Slusky's problem-solution methodology algorithmically
4. Generates complete provisional applications with proper claim hierarchies
5. Produces MPEP-compliant patent figures with numerical callouts

...would dramatically reduce drafting time while *increasing* claim quality by enforcing best practices that even experienced practitioners sometimes skip.

### Vision
**One-sentence:** Users combine solution-components into inventions and receive complete, Slusky-compliant provisional patent applications with AI-generated figures—ready for attorney review and filing.

---

## 2. User Stories

### Primary User: Patent Attorney (Jeff)
- As a patent attorney, I want to define invention components as problem-solution pairs so that my claims are rooted in Slusky's problem-solution paradigm from the start.
- As a patent attorney, I want to combine multiple components into a single invention so that I can capture combination inventions where the novelty is in the arrangement.
- As a patent attorney, I want the AI to infer the overall inventive concept from my components so that I don't have to manually synthesize the problem-solution statement.
- As a patent attorney, I want a complete provisional application generated following Slusky's methodology so that I have a high-quality starting draft.
- As a patent attorney, I want patent figures generated automatically with proper callouts so that my application is visually complete.
- As a patent attorney, I want to review and edit every generated section before finalizing so that I maintain control over the application.

### Secondary User: Inventor
- As an inventor, I want to describe my solutions to problems in plain language so that I don't need to know patent terminology.
- As an inventor, I want to tag my invention with context hashtags so that the AI understands the field and application.
- As an inventor, I want to see the generated application and figures so that I can verify accuracy.

### System User: AI Agent
- As the AI agent, I need structured input (components + hashtags) so that I can apply Slusky's framework systematically.
- As the AI agent, I need access to Nano Banana Pro so that I can generate patent figures with numerical callouts.
- As the AI agent, I need the Slusky reference guides loaded as context so that my outputs follow the methodology.

---

## 3. Detailed Feature Requirements

### 3.1 Component Definition System

**What:** Users define "components"—each is a problem-solution pair that forms a building block of the invention.

**Data per component:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | yes | Short name (e.g., "Temperature Feedback Loop") |
| `problem` | string | yes | The problem this component solves |
| `solution` | string | yes | How this component solves the problem |
| `problem_solution_statement` | string | auto-generated | Slusky formula: "The problem of ___ is solved by ___" |
| `what_vs_how` | object | auto-generated | AI separation of WHAT (to claim) vs HOW (implementation detail) |
| `prior_art_notes` | string | optional | Known prior art relevant to this component |
| `embodiment_details` | string | optional | Specific implementation details |

**Slusky Principle Applied:** *Begin from the Problem, Not the Embodiment* (Section 1.3). Each component is structured problem-first. The system enforces this by requiring problem before solution.

**Slusky Principle Applied:** *Separate WHAT from HOW* (Section 2.2). The AI automatically analyzes each solution to distinguish what solves the problem from how it's implemented.

### 3.2 Invention Composition

**What:** Users select and combine components into an invention.

**Composition interface:**
- Drag-and-drop component selection
- Ordering/grouping of components
- Relationship definition between components (how they interact)
- Hashtag input for invention context

**Hashtag system:**
- Freeform tags representing field, application, industry, technology
- Examples: `#medical-device`, `#iot`, `#wearable`, `#real-time`, `#machine-learning`
- Used by AI to infer field of invention, relevant prior art landscape, and appropriate terminology

**AI inference step:**
Once components and hashtags are submitted, the AI:
1. Analyzes the combination to identify what's novel about *the combination itself* (not just individual components)
2. Generates a master problem-solution statement for the overall invention
3. Identifies the inventive departure—what departs from prior art when these components work together
4. Applies the "What's Really Going On?" test (Slusky Section 5.3) to find the essence

**Slusky Principle Applied:** *Keep Separate Inventions Separate* (Section 1.5). If the AI detects that components address genuinely independent problems, it flags this and recommends separate applications.

### 3.3 Provisional Patent Application Generation

**What:** AI generates a complete provisional patent application following Slusky's methodology and structure.

#### 3.3.1 Title
- Descriptive but not limiting
- Derived from master problem-solution statement
- Avoids narrowing language

#### 3.3.2 Cross-Reference to Related Applications
- Placeholder section for attorney to fill

#### 3.3.3 Background of the Invention

**Slusky Requirements (Section 7.2):**
- Begin with field of invention (derived from hashtags)
- Describe known approaches and their shortcomings at a high level
- Create dramatic tension—reader should think "there's a problem"
- Keep it short and conclusory
- DO NOT reference drawings
- DO NOT give away inventor's discoveries (save for Summary)
- DO NOT include excessive prior art detail

**AI Implementation:**
- For each component's problem, generate a high-level description of prior art shortcomings
- Synthesize into a coherent narrative arc
- End with a concluding statement emphasizing the overall problem

#### 3.3.4 Summary of the Invention

**Slusky Requirements (Section 7.3):**
- One-sentence solution first: "In accordance with the invention, [solution]"
- Close the loop: explain how solution solves the problem
- Inverted pyramid style: most important features first
- Qualify optional features: "may," "optionally," "if desired"
- NEVER call optional features "the invention"

**AI Implementation:**
- Generate one-sentence solution from master problem-solution statement
- Add explanation of how the combination solves the problem
- List fallback features with proper qualification language
- If inventor discovered the problem itself, use creative lead-in (Section 7.3.4)

#### 3.3.5 Brief Description of the Drawings

- Generated after figures are created
- References each figure by number
- Uses language like "an apparatus embodying the principles of the invention" (not "the invention")

**Slusky Principle Applied:** *Don't Call Something "The Invention" When It's Not* (Section 6.3.1)

#### 3.3.6 Detailed Description of Preferred Embodiments

**Slusky Requirements (Section 7.4):**
- Expand Background/Summary as a template
- Illustrate the problem with figure references
- Illustrate the solution, explicitly calling out "In accordance with the invention..."
- Point out inventive departure explicitly
- Be detailed where the invention lives (detail proportional to closeness to invention)
- Use inverted pyramid (high-level block diagrams first, component details later)
- Collect variations and alternatives at end
- Every reference numeral in drawings must be mentioned

**AI Implementation:**
- Generate description that follows each figure
- Reference all numerical callouts from generated figures
- Describe embodiment with proper Slusky hierarchy
- Add alternatives and variations section
- Include boilerplate closing paragraph

#### 3.3.7 Claims

**Generation Strategy (applying Slusky's dual-track approach):**

**Track 1: Problem-Solution-Based Claims (Section 2.1)**
1. Take master problem-solution statement
2. Remove problem language (retain context)
3. Stitch into claim form with minimal added words
4. Compare to problem-solution statement for accuracy

**Track 2: Inventive-Departure-Based Claims (Section 2.2)**
1. Identify inventive departure
2. Write inventive departure as claim limitation first
3. Work backward, adding only what's needed for antecedent support and context
4. Compare to problem-solution statement as benchmark

**Claim Set Structure (Section 3.3):**

| Claim Category | Count | Purpose |
|---------------|-------|---------|
| Independent apparatus claim (broadest) | 1 | Captures inventive concept structurally |
| Independent method claim (broadest) | 1 | Captures inventive concept as process |
| Independent system claim | 1 | Captures combination/distributed embodiment |
| Dependent fallback claims | 3-5 per independent | Planned Retreat positions |
| Definition claims | 1-2 | Clarify potentially indefinite terms |
| Claim differentiation claims | 1-2 | Support broad interpretation of parent |
| Computer-readable medium claim | 1 (if software) | Beauregard claim for software inventions |

**Claim Quality Checks (automated):**

Per Slusky's prescriptions:
- [ ] Every limitation necessary? (Pack Only What You Need)
- [ ] Any HOW instead of WHAT? (Separate What from How)
- [ ] Modifiers scrutinized? (Scrutinize Every Modifier)
- [ ] Functional language used where possible? (Use Functional Recitations)
- [ ] Inputs assumed to exist? (Assume Inputs Exist)
- [ ] Single-party infringement? (no multiparty scenarios)
- [ ] Invention-setting boundaries respected?
- [ ] Antecedent basis complete? (every "the"/"said" has prior "a"/"an")
- [ ] Transitional phrase is "comprising"? (unless reason otherwise)
- [ ] Problem-solution statement alignment verified?

**Planned Retreat Hierarchy:**
- AI generates a fallback hierarchy (like Slusky's chair example, Section 8.1)
- Each level represents a narrower view of the invention
- Dependent claims implement this hierarchy

#### 3.3.8 Abstract
- One paragraph, <150 words
- Derived from Summary's one-sentence solution
- No legal phrases ("comprising," "said," etc.)

### 3.4 Patent Figure Generation Pipeline

**What:** AI generates patent-style figures with numerical callouts, following MPEP rules and Slusky's specification writing best practices.

#### 3.4.1 Figure Planning

**AI generates a figure plan before image generation:**

| Figure | Type | Purpose | Key Callouts |
|--------|------|---------|-------------|
| FIG. 1 | System block diagram | High-level architecture | Major components (100-level) |
| FIG. 2 | Detailed view of inventive departure | Show where invention lives | Detailed elements (200-level) |
| FIG. 3 | Flowchart (if method invention) | Method steps | Process steps |
| FIG. 4+ | Alternative embodiments | Show variations | Variant elements |

**Slusky Principle Applied:** *Use Inverted Pyramid* (Section 7.4.4). Figure 1 is always the high-level overview. Subsequent figures add detail progressively.

**Slusky Principle Applied:** *Be Detailed Where the Invention Lives* (Section 7.4.2). The figure showing the inventive departure gets the most callouts and detail.

#### 3.4.2 Numerical Callout System

**MPEP-compliant numbering:**
- Reference numerals are consistent across all figures
- Same element = same number in every figure
- Numbering scheme:
  - 100-series: Top-level system components (FIG. 1)
  - 200-series: Sub-components of primary inventive element
  - 300-series: Sub-components of secondary elements
  - Steps in flowcharts: S100, S200, S300...
- Even numbers preferred (leaves room for amendments adding intermediate elements)
- Each numeral appears in Brief Description of Drawings AND Detailed Description

#### 3.4.3 Nano Banana Pro Integration

**Image generation pipeline:**

```
Step 1: AI generates figure plan (type, layout, callouts)
                    ↓
Step 2: AI crafts Nano Banana Pro prompt for each figure
                    ↓
Step 3: Execute generation via Nano Banana Pro CLI:
        uv run /opt/homebrew/lib/node_modules/openclaw/skills/nano-banana-pro/scripts/generate_image.py \
          --prompt "[PATENT_FIGURE_PROMPT]" \
          --filename "FIG-[N]-[description].png" \
          --resolution 2K \
          --aspect-ratio 4:3
                    ↓
Step 4: AI reviews generated image description
                    ↓
Step 5: AI generates matching callout legend
                    ↓
Step 6: Callout references incorporated into Detailed Description
```

**Patent figure prompt engineering:**

Each Nano Banana Pro prompt must specify:
- Black and white line art style (patent convention)
- Clean technical illustration aesthetic
- Numbered callout labels (e.g., "102", "204") placed adjacent to each element
- Leader lines from callout numbers to elements
- No shading or color (MPEP standard for utility patents)
- Professional patent drawing style
- Specific layout (block diagram, flowchart, cross-section, exploded view, etc.)

**Prompt template:**
```
Patent-style black and white technical line drawing. [FIGURE_TYPE] showing
[DESCRIPTION]. Clean, professional patent illustration style with numbered
reference callouts. Elements labeled: [CALLOUT_1_NUMBER] [CALLOUT_1_NAME],
[CALLOUT_2_NUMBER] [CALLOUT_2_NAME], ... Leader lines connecting numbers
to corresponding elements. No shading, no color. White background.
MPEP-compliant patent figure format.
```

**Output:**
- PNG files at 2K resolution
- Filename format: `FIG-01-system-overview.png`, `FIG-02-inventive-detail.png`, etc.
- Stored in application output directory alongside patent text

#### 3.4.4 Figure Description Generation

After figures are generated, AI produces:
1. **Brief Description of Drawings** entries for each figure
2. **Detailed Description** paragraphs referencing every callout numeral
3. **Callout legend** mapping numeral → element name → description

### 3.5 Hashtag Context System

**What:** Hashtags provide the AI with invention context without requiring formal field-of-invention classification.

**Hashtag categories (implicit, not exposed to user):**
| Category | Example Tags | AI Use |
|----------|-------------|--------|
| Industry | `#medical`, `#automotive`, `#fintech` | Terminology, prior art landscape |
| Technology | `#machine-learning`, `#iot`, `#blockchain` | Claim type selection, Beauregard claims |
| Application | `#wearable`, `#cloud`, `#embedded` | Invention setting, infringement scenarios |
| Attribute | `#real-time`, `#low-power`, `#portable` | Claim language, feature prioritization |

**AI uses hashtags to:**
- Select appropriate field-of-invention language
- Choose terminology consistent with the art
- Decide whether software-specific claim types are needed (Beauregard, CRM)
- Inform the "Opposing Team" analysis (who would infringe?)
- Guide figure type selection (circuit diagrams vs. flowcharts vs. mechanical drawings)

### 3.6 Review and Edit Interface

**What:** Attorney reviews and can edit every section of the generated application before export.

**Features:**
- Side-by-side view: generated text + Slusky principle that drove it
- Inline editing with auto-revalidation of Slusky compliance
- Claim dependency visualization (tree view)
- Problem-solution statement alignment checker
- "Opposing Team" analysis panel (potential design-arounds for each claim)
- Figure re-generation with modified prompts
- Export to DOCX (USPTO format) and PDF

---

## 4. Technical Architecture

### 4.1 System Overview

```
┌─────────────────────────────────────────────────────┐
│                   Frontend (Web UI)                   │
│  Component Editor │ Composition View │ Review/Edit   │
└─────────────────────────┬───────────────────────────┘
                          │ REST API
┌─────────────────────────┴───────────────────────────┐
│                   Backend Server                      │
│                                                       │
│  ┌─────────────┐  ┌──────────────┐  ┌─────────────┐ │
│  │ Component    │  │ Invention    │  │ Application │ │
│  │ Service      │  │ Composer     │  │ Generator   │ │
│  └──────┬──────┘  └──────┬───────┘  └──────┬──────┘ │
│         │                │                  │         │
│  ┌──────┴────────────────┴──────────────────┴──────┐ │
│  │              AI Orchestration Layer              │ │
│  │  (Claude API — prompt chains & validation)       │ │
│  └──────────────────────┬──────────────────────────┘ │
│                         │                             │
│  ┌──────────────────────┴──────────────────────────┐ │
│  │           Figure Generation Pipeline             │ │
│  │  (Nano Banana Pro — Gemini 3 Pro Image)          │ │
│  └─────────────────────────────────────────────────┘ │
│                                                       │
│  ┌─────────────────────────────────────────────────┐ │
│  │              Data Store (SQLite/Postgres)        │ │
│  └─────────────────────────────────────────────────┘ │
└───────────────────────────────────────────────────────┘
```

### 4.2 Technology Stack

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| Frontend | Next.js + React | Rich editing UI, SSR for initial load |
| Backend | Python (FastAPI) | Native access to Nano Banana Pro scripts, Claude SDK |
| AI | Claude API (Anthropic SDK) | Primary LLM for all text generation |
| Image Gen | Nano Banana Pro (Gemini 3 Pro Image) | Patent figure generation |
| Database | SQLite (dev) / PostgreSQL (prod) | Structured data storage |
| Export | python-docx, WeasyPrint | DOCX and PDF export |
| Task Queue | Celery + Redis (if async needed) | Long-running generation tasks |

### 4.3 AI Orchestration

**Prompt chain architecture:**

The application generation is a multi-step prompt chain, not a single prompt:

```
Step 1: Component Analysis
  Input: Raw components (problem + solution pairs)
  Output: Enhanced components with problem-solution statements, WHAT/HOW separation
  Slusky context: Sections 1.1-1.5 (Invention Analysis Framework)

Step 2: Invention Synthesis
  Input: Enhanced components + hashtags + relationships
  Output: Master problem-solution statement, inventive departure, fallback hierarchy
  Slusky context: Sections 1.2, 1.4, 9.1-9.4 (Problem-Solution + Point of Novelty)

Step 3: Claim Generation
  Input: Master problem-solution statement, inventive departure, fallback hierarchy
  Output: Full claim set (independent + dependent)
  Slusky context: Sections 2.1-2.3, 3.1-3.4, 5.1-5.4 (Claim Drafting + Types + Broadening/Narrowing)

Step 4: Claim Validation
  Input: Generated claims + problem-solution statement
  Output: Validation report, revised claims
  Slusky context: Section 6 (Common Pitfalls) — automated pitfall detection

Step 5: Specification Generation
  Input: Master problem-solution statement, claims, components, hashtags
  Output: Background, Summary, Detailed Description, Abstract
  Slusky context: Section 7 (Specification Writing)

Step 6: Figure Planning
  Input: Claims, specification, components
  Output: Figure plan with callout assignments
  Slusky context: Section 7.4.4 (Inverted Pyramid for figures)

Step 7: Figure Prompt Generation
  Input: Figure plan
  Output: Nano Banana Pro prompts for each figure

Step 8: Figure Generation
  Input: Nano Banana Pro prompts
  Output: PNG images
  Tool: Nano Banana Pro CLI

Step 9: Figure Integration
  Input: Generated figures + figure plan
  Output: Brief Description of Drawings, updated Detailed Description with callout references

Step 10: Final Assembly & Validation
  Input: All generated sections
  Output: Complete provisional application
  Validation: Slusky final review checklist (Section 7.6)
```

### 4.4 Slusky Context Management

**Each AI prompt step includes:**
1. **System prompt:** Role as patent drafting agent, Slusky methodology overview
2. **Slusky reference excerpt:** Only the relevant sections for that step (not the full guide)
3. **Few-shot examples:** From Slusky's practical examples (ballpoint pen, Konaclip, microwave oven, chair, traffic signal)
4. **Validation criteria:** Specific pitfalls to check for at that step

**Reference files to embed:**
- `~/Whiz/patent-tools/SLUSKY-REFERENCE-GUIDE.md` — full methodology
- `~/Whiz/patent-tools/SLUSKY-QUICK-REFERENCE.md` — checklists and quick-ref tables
- `~/Whiz/MindMiner/modules/patent-drafter/SLUSKY-PRINCIPLES.md` — extracted principles

---

## 5. Data Model

### 5.1 Core Entities

```
Component
├── id: UUID
├── name: string
├── problem: text
├── solution: text
├── problem_solution_statement: text (auto-generated)
├── what_analysis: text (WHAT — to claim)
├── how_analysis: text (HOW — implementation detail)
├── prior_art_notes: text (optional)
├── embodiment_details: text (optional)
├── created_at: timestamp
└── updated_at: timestamp

Invention
├── id: UUID
├── name: string
├── hashtags: string[]
├── component_ids: UUID[] (ordered)
├── component_relationships: jsonb (how components interact)
├── master_problem_solution_statement: text (auto-generated)
├── inventive_departure: text (auto-generated)
├── fallback_hierarchy: jsonb (auto-generated, tree structure)
├── status: enum (draft, generating, review, finalized)
├── created_at: timestamp
└── updated_at: timestamp

Application
├── id: UUID
├── invention_id: UUID (FK)
├── title: text
├── background: text
├── summary: text
├── detailed_description: text
├── claims: jsonb (structured claim objects)
├── abstract: text
├── brief_description_of_drawings: text
├── figures: Figure[] (relation)
├── generation_log: jsonb (AI step outputs)
├── validation_report: jsonb (Slusky compliance checks)
├── status: enum (generating, draft, reviewed, exported)
├── created_at: timestamp
└── updated_at: timestamp

Figure
├── id: UUID
├── application_id: UUID (FK)
├── figure_number: integer
├── figure_type: enum (block_diagram, flowchart, detail_view, cross_section, exploded_view)
├── description: text (for Brief Description of Drawings)
├── nano_banana_prompt: text
├── image_path: string
├── callouts: jsonb (array of {number, name, description})
├── created_at: timestamp
└── updated_at: timestamp

Claim
├── id: UUID
├── application_id: UUID (FK)
├── claim_number: integer
├── claim_type: enum (independent, dependent)
├── statutory_class: enum (method, apparatus, system, composition, crm)
├── parent_claim_id: UUID (nullable, FK to self)
├── claim_text: text
├── slusky_basis: enum (problem_solution, inventive_departure, enforced_format)
├── planned_retreat_level: integer (position in fallback hierarchy)
├── validation_flags: jsonb (pitfall check results)
└── created_at: timestamp
```

### 5.2 Relationships

```
Component ──< InventionComponent >── Invention
                                        │
                                        └── Application
                                              ├──< Figure
                                              └──< Claim
                                                    └──< Claim (parent-child for dependent claims)
```

---

## 6. AI Prompt Engineering Strategy

### 6.1 System Prompt Architecture

**Base system prompt (all steps):**
```
You are a patent drafting AI agent trained in Ronald Slusky's "Invention Analysis
and Claiming" methodology. You follow these core principles:

1. Inventions are CONCEPTS, not things
2. Begin from the PROBLEM, not the embodiment
3. Separate WHAT solves the problem from HOW it's implemented
4. Define, don't explain
5. Pack only what you need
6. Scrutinize every modifier

You generate patent application text that meets USPTO requirements for provisional
applications and follows Slusky's best practices throughout.
```

**Step-specific context injection:**
Each step receives only the Slusky sections relevant to that step, plus 1-2 practical examples from the book. This keeps prompts focused and within context limits.

### 6.2 Prompt Templates

**Component Analysis Prompt:**
```
Analyze this invention component using Slusky's framework:

Problem: {component.problem}
Solution: {component.solution}

1. Generate a problem-solution statement using the formula:
   "The problem of ___ is solved by ___."

2. Identify WHAT solves the problem vs. HOW it's implemented.
   - WHAT: The essential element(s) that make the solution work
   - HOW: Implementation details that could be swapped out

3. Apply the far-fetched embodiment test: imagine an outlandish alternative
   that still solves the problem. What limitations are absent?

4. Rate the breadth of the problem-solution statement (too broad / just right / too narrow).
```

**Claim Generation Prompt:**
```
Generate patent claims for this invention using BOTH Slusky claiming methods:

Master Problem-Solution Statement: {invention.master_pss}
Inventive Departure: {invention.inventive_departure}
Fallback Hierarchy: {invention.fallback_hierarchy}
Context Tags: {invention.hashtags}

METHOD 1 — Problem-Solution-Based Claiming:
Step 1: Remove problem language from the statement (keep context)
Step 2: Stitch into claim form with minimal words
Step 3: Compare to original statement — verify nothing lost

METHOD 2 — Inventive-Departure-Based Claiming:
Step 1: Write the inventive departure as the final limitation
Step 2: Work backward — add only what's needed for antecedent support + context
Step 3: Compare to problem-solution statement as benchmark

Generate:
- 1 independent apparatus claim (broadest)
- 1 independent method claim (broadest)
- 1 independent system claim (if applicable given tags)
- 3-5 dependent claims per independent (implementing Planned Retreat hierarchy)
- 1-2 definition claims for potentially vague terms
- 1 Beauregard claim (if software invention per hashtags)

For EACH claim, validate:
- Uses "comprising" (unless specific reason otherwise)
- Antecedent basis complete
- No HOW limitations in independent claims
- No unnecessary modifiers
- Single-party infringement
- Invention-setting boundary respected
```

**Figure Prompt Engineering:**
```
Design patent figures for this application:

Claims: {application.claims}
Detailed Description: {application.detailed_description}
Invention Type: {inferred from hashtags}

For each figure, provide:
1. Figure number and type (block diagram, flowchart, detail view, etc.)
2. Complete callout list with numbers (100-series for FIG. 1, 200-series for FIG. 2, etc.)
3. A Nano Banana Pro prompt that will generate a patent-style black and white
   line drawing with the specified callouts

Rules:
- FIG. 1 is ALWAYS the high-level overview (inverted pyramid)
- Most detail goes in the figure showing the inventive departure
- Every callout number must appear in the Detailed Description
- Same element = same number across all figures
- Use even numbers (leaves room for amendments)
```

### 6.3 Validation Prompts

**Slusky Pitfall Scanner:**
```
Review these claims against Slusky's common pitfalls checklist:

Claims: {claims}
Problem-Solution Statement: {master_pss}

Check for:
1. EXPLAINING rather than DEFINING (Section 6.1.1)
   - Flag: "adapted for use with," "wherein the advantage is," "for improving"
2. UNNECESSARY MODIFIERS (Section 6.1.3)
   - Flag: adjectives/adverbs that don't distinguish from prior art
3. HOW instead of WHAT (Section 6.1.2)
   - Flag: limitations explaining how to do what's already recited
4. SETTING BOUNDARY VIOLATIONS (Section 6.1.4)
   - Flag: generating inputs outside the invention setting
5. READING TOO NARROWLY (Section 6.1.5)
   - Flag: terms that examiner would read more broadly than intended
6. MULTIPARTY INFRINGEMENT (Section 10.5)
   - Flag: claims requiring actions by multiple parties
7. ANTECEDENT BASIS (Section 4.2)
   - Flag: any "the"/"said" without prior "a"/"an"

For each issue found, provide:
- Location in claim
- Slusky principle violated
- Suggested fix
- Severity (critical / warning / suggestion)
```

---

## 7. Patent Figure Generation Pipeline (Detailed)

### 7.1 Figure Types and When to Use

| Figure Type | When | Nano Banana Pro Prompt Style |
|------------|------|------------------------------|
| System block diagram | Always (FIG. 1) | Rectangular blocks, arrows, labels |
| Detailed component view | When inventive departure is structural | Close-up with leader lines |
| Flowchart | Method inventions | Diamond/rectangle flow shapes |
| Cross-section | Mechanical inventions | Cut-away view with hatching |
| Exploded view | Multi-component assemblies | Separated parts with alignment lines |
| Circuit diagram | Electrical inventions | Standard circuit symbols |
| Network diagram | Distributed/IoT inventions | Nodes, connections, cloud shapes |

### 7.2 Nano Banana Pro Configuration

**CLI invocation per figure:**
```bash
uv run /opt/homebrew/lib/node_modules/openclaw/skills/nano-banana-pro/scripts/generate_image.py \
  --prompt "{generated_prompt}" \
  --filename "{timestamp}-FIG-{N}-{slug}.png" \
  --resolution 2K \
  --aspect-ratio 4:3
```

**Environment requirements:**
- `GEMINI_API_KEY` must be set
- `uv` must be installed (via Homebrew)
- Output directory: `~/Whiz/patent-app/output/{invention_id}/figures/`

### 7.3 Prompt Best Practices for Patent Figures

**DO:**
- Specify "black and white line drawing, patent illustration style"
- List every callout number and what it labels
- Specify layout type (block diagram, flowchart, etc.)
- Request "leader lines from numbers to elements"
- Request "white background, no shading, no color"
- Specify "clean, professional, technical illustration"

**DON'T:**
- Request photorealistic images
- Use color descriptions
- Request complex 3D perspectives (keep it flat/diagrammatic)
- Request text-heavy labels (use numbers only, text goes in description)

### 7.4 Post-Generation Processing

After each figure is generated:
1. Record image path and callout mapping
2. Generate Brief Description entry: "FIG. {N} is a {type} of {description} embodying the principles of the invention."
3. Generate Detailed Description paragraphs referencing each callout
4. Cross-validate: every callout number in the figure plan appears in both the Brief Description and Detailed Description
5. Update Detailed Description with figure references ("Referring now to FIG. 1, ...")

---

## 8. MPEP Compliance Requirements

### 8.1 Provisional Application Requirements (37 CFR 1.53(c))

| Requirement | How App Handles It |
|-------------|-------------------|
| Written description | Generated specification covers all claim elements |
| At least one claim (recommended) | Full claim set generated |
| Drawings (if necessary) | Nano Banana Pro generates figures |
| Cover sheet | Template with inventor info fields |
| Filing fee | Not handled by app (attorney files) |

### 8.2 Specification Format (MPEP § 608)

The generated application follows this order:
1. Title of the Invention
2. Cross-Reference to Related Applications
3. Statement Regarding Federally Sponsored Research (if applicable)
4. Background of the Invention
5. Brief Summary of the Invention
6. Brief Description of the Drawings
7. Detailed Description of the Invention
8. Claims
9. Abstract of the Disclosure

### 8.3 Drawing Requirements (MPEP § 608.02, 37 CFR 1.84)

| Rule | Implementation |
|------|---------------|
| Black and white line drawings | Nano Banana Pro prompt enforces this |
| Reference numerals consistent | Callout numbering system enforces this |
| Legible at 2/3 reduction | 2K resolution ensures legibility |
| No dimensions on drawings (unless essential) | Prompt excludes dimensions |
| Reference numerals in description | Cross-validation step ensures this |

### 8.4 Claim Requirements (MPEP § 608.01(m))

| Rule | Implementation |
|------|---------------|
| Single sentence per claim | AI prompt enforces this |
| Proper antecedent basis | Automated validation checks |
| "Comprising" preferred | Default transitional phrase |
| Dependent claims reference parent | Data model enforces with parent_claim_id |
| Claims numbered consecutively | Auto-numbering in claim generation |

---

## 9. API Design

### 9.1 REST Endpoints

```
Components
  POST   /api/components                    Create component
  GET    /api/components                    List all components
  GET    /api/components/:id                Get component
  PUT    /api/components/:id                Update component
  DELETE /api/components/:id                Delete component
  POST   /api/components/:id/analyze        Run Slusky analysis on component

Inventions
  POST   /api/inventions                    Create invention (select components + hashtags)
  GET    /api/inventions                    List inventions
  GET    /api/inventions/:id                Get invention with synthesis results
  PUT    /api/inventions/:id                Update invention
  POST   /api/inventions/:id/synthesize     Run AI invention synthesis
  DELETE /api/inventions/:id                Delete invention

Applications
  POST   /api/inventions/:id/generate       Start full application generation
  GET    /api/applications/:id              Get application (all sections)
  GET    /api/applications/:id/status       Get generation progress
  PUT    /api/applications/:id/sections/:section  Update specific section
  POST   /api/applications/:id/validate     Run Slusky validation
  POST   /api/applications/:id/export       Export to DOCX/PDF

Figures
  POST   /api/applications/:id/figures/plan          Generate figure plan
  POST   /api/applications/:id/figures/generate       Generate all figures
  POST   /api/applications/:id/figures/:figNum/regenerate  Regenerate single figure
  GET    /api/applications/:id/figures/:figNum/image  Get figure image

Claims
  GET    /api/applications/:id/claims                Get all claims
  PUT    /api/applications/:id/claims/:claimNum      Update single claim
  POST   /api/applications/:id/claims/validate       Validate claims against Slusky
  GET    /api/applications/:id/claims/tree            Get claim dependency tree
```

### 9.2 WebSocket Events (Generation Progress)

```
generation:started        { applicationId, totalSteps: 10 }
generation:step           { applicationId, step, stepName, status }
generation:figure          { applicationId, figureNumber, status, imagePath }
generation:complete        { applicationId }
generation:error           { applicationId, step, error }
```

---

## 10. Error Handling and Edge Cases

### 10.1 AI Generation Errors

| Error | Handling |
|-------|---------|
| Claude API timeout | Retry with exponential backoff (max 3 retries) |
| Claude API rate limit | Queue and retry after delay |
| Nano Banana Pro failure | Log error, skip figure, allow manual upload |
| Generated claim fails validation | Auto-revise with validation feedback in prompt |
| Problem-solution statement reads on prior art | Flag to user, suggest narrowing context |

### 10.2 Input Edge Cases

| Edge Case | Handling |
|-----------|---------|
| Single component invention | Valid — generate as usual, may flag that combination patent not applicable |
| 10+ component invention | Warn user, suggest splitting into multiple applications (Slusky: Keep Separate Inventions Separate) |
| Components with no clear relationship | AI attempts synthesis, flags low-confidence to user for review |
| No hashtags provided | AI infers field from component language, but prompts user to confirm |
| Duplicate components | Detect and warn user |
| Software-only invention (101 risk) | Flag 101 eligibility concerns, suggest technical effect language |

### 10.3 Figure Generation Edge Cases

| Edge Case | Handling |
|-----------|---------|
| Nano Banana Pro generates image without callout numbers | Re-generate with more explicit prompt; if persistent, generate figure without callouts and add annotation overlay |
| Generated image doesn't match description | Show to user with mismatch warning, offer re-generation |
| Too many callouts for one figure | Split into multiple figures (FIG. 2A, FIG. 2B) |
| Abstract/software invention hard to illustrate | Default to flowchart + block diagram; skip mechanical views |

### 10.4 Validation Failures

| Failure | Severity | Resolution |
|---------|----------|------------|
| Missing antecedent basis | Critical | Auto-fix: add "a/an" introduction |
| "Consisting of" used without reason | Warning | Flag to user, suggest "comprising" |
| HOW limitation in independent claim | Warning | Suggest moving to dependent claim |
| Multiparty infringement detected | Critical | Restructure claim, flag to user |
| Summary calls optional feature "the invention" | Warning | Auto-fix: add "optionally" qualifier |
| Claim broader than problem-solution statement | Warning | Flag for attorney review |

---

## 11. Success Metrics

### 11.1 Quality Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| Slusky compliance score | >90% of checklist items pass | Automated validation against all Slusky prescriptions |
| Claim breadth alignment | Claims within 1 level of optimal breadth | Attorney review assessment |
| Problem-solution accuracy | Master PSS captures inventive concept | Attorney approval rate |
| Figure quality | Figures usable with minor edits | Attorney acceptance rate |
| Antecedent basis errors | 0 per application | Automated check |

### 11.2 Efficiency Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| Time to first draft | <15 minutes (vs. 10-40 hours manual) | Generation timestamp delta |
| Attorney revision time | <2 hours per application | Tracked editing time |
| Figure re-generation rate | <30% of figures need re-gen | Regeneration count / total figures |
| Claim revision rate | <50% of claims need manual edit | Edit tracking |

### 11.3 Usage Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| Applications generated per month | Growth trend | Count |
| Components reused across inventions | >20% reuse rate | Component reference count |
| Export completion rate | >80% of generated apps exported | Funnel tracking |
| User satisfaction | >4/5 stars | In-app rating |

---

## 12. Future Considerations (Not in MVP)

- **Prior art search integration:** Auto-search Google Patents/USPTO before generating claims
- **Office Action response generation:** Using Slusky's prosecution decision tree (Section 9 of Quick Reference)
- **Continuation/CIP planning:** Track claim evolution across related applications
- **Multi-inventor collaboration:** Shared invention composition workspace
- **Template library:** Pre-built component sets for common invention types
- **Claim chart generation:** Map claims to products for infringement analysis

---

## Appendix A: Slusky Principles Cross-Reference

| App Feature | Slusky Principle | Reference |
|-------------|-----------------|-----------|
| Component = problem + solution | Begin from the Problem | Ref Guide §1.3 |
| WHAT/HOW separation in components | Separate What from How | Ref Guide §2.2 |
| Master problem-solution statement | Problem-Solution Paradigm | Ref Guide §1.2 |
| Inventive departure identification | Point of Novelty Analysis | Ref Guide §9.1 |
| Fallback hierarchy generation | Planned Retreat | Ref Guide §8.1, Quick Ref |
| Dual-track claim generation | PSB + IDB Claiming | Ref Guide §2.1, §2.2 |
| Enforced-format variations | Enforced-Format Claiming | Ref Guide §2.3 |
| Claim validation scanner | Common Pitfalls | Ref Guide §6 |
| Specification generation | Three-Section Story | Ref Guide §7.1-7.4 |
| Figure inverted pyramid | Use Inverted Pyramid | Ref Guide §7.4.4 |
| "Opposing Team" analysis | Envision the Opposing Team | Ref Guide §1.6 |
| Final pre-export check | Final Review Checklist | Ref Guide §7.6 |

## Appendix B: File References

| File | Path | Use |
|------|------|-----|
| Slusky Reference Guide | `~/Whiz/patent-tools/SLUSKY-REFERENCE-GUIDE.md` | Primary methodology reference |
| Slusky Quick Reference | `~/Whiz/patent-tools/SLUSKY-QUICK-REFERENCE.md` | Checklists, decision trees |
| Slusky Principles | `~/Whiz/MindMiner/modules/patent-drafter/SLUSKY-PRINCIPLES.md` | AI-focused principles extraction |
| Slusky Book (PDF) | `~/Whiz/patent-tools/Invention Analysis and Claiming Slusky.pdf` | Original source |
| Slusky Book (Text) | `~/Whiz/patent-tools/extracted-content/Invention Analysis and Claiming Slusky.txt` | Searchable text |
| Nano Banana Pro Skill | `/opt/homebrew/lib/node_modules/openclaw/skills/nano-banana-pro/SKILL.md` | Image generation docs |
| Nano Banana Pro Script | `/opt/homebrew/lib/node_modules/openclaw/skills/nano-banana-pro/scripts/generate_image.py` | Image generation CLI |
| Patent Drafting Best Practices | `~/Whiz/patent-tools/PATENT-DRAFTING-BEST-PRACTICES.md` | Additional reference |
| MPEP Requirements | `~/Whiz/patent-tools/MPEP-REQUIREMENTS-REFERENCE.md` | USPTO compliance |

---

**END OF PRD**
