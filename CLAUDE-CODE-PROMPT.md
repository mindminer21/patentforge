# Claude Code Overnight Build Prompt

## AI Patent Application Generator

**Instructions:** Paste this entire prompt into a fresh Claude Code session. It contains everything needed to build the app autonomously.

---

## TASK

Build a full-stack web application called **"PatentForge"** — an AI Patent Application Generator. The complete PRD is at `~/Whiz/patent-app/PRD.md`. Read it thoroughly before writing any code.

**You are building the MVP. Work autonomously. Do not ask questions — make reasonable decisions and document them.**

---

## CONTEXT FILES TO READ FIRST

Before writing any code, read these files to understand the domain:

1. `~/Whiz/patent-app/PRD.md` — The full product requirements document. This is your primary specification.
2. `~/Whiz/patent-tools/SLUSKY-QUICK-REFERENCE.md` — Patent drafting methodology checklists (embed in AI prompts).
3. `/opt/homebrew/lib/node_modules/openclaw/skills/nano-banana-pro/SKILL.md` — Nano Banana Pro image generation tool docs.

---

## PROJECT SETUP

Create the project at: `~/Whiz/patent-app/`

### Directory Structure

```
~/Whiz/patent-app/
├── PRD.md                          (already exists — do not modify)
├── CLAUDE-CODE-PROMPT.md           (already exists — do not modify)
├── README.md                       (generate this)
├── backend/
│   ├── pyproject.toml              (use uv for dependency management)
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                 (FastAPI app entry point)
│   │   ├── config.py               (settings, API keys from env)
│   │   ├── models/
│   │   │   ├── __init__.py
│   │   │   ├── component.py        (Component SQLModel)
│   │   │   ├── invention.py        (Invention SQLModel)
│   │   │   ├── application.py      (Application SQLModel)
│   │   │   ├── figure.py           (Figure SQLModel)
│   │   │   └── claim.py            (Claim SQLModel)
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   ├── components.py       (CRUD + Slusky analysis endpoint)
│   │   │   ├── inventions.py       (CRUD + synthesis endpoint)
│   │   │   ├── applications.py     (generation + export endpoints)
│   │   │   ├── figures.py          (figure generation endpoints)
│   │   │   └── claims.py           (claim CRUD + validation)
│   │   ├── services/
│   │   │   ├── __init__.py
│   │   │   ├── ai_orchestrator.py  (Claude API prompt chain — THE CORE)
│   │   │   ├── slusky_validator.py (automated Slusky compliance checks)
│   │   │   ├── figure_generator.py (Nano Banana Pro integration)
│   │   │   └── export_service.py   (DOCX/PDF export)
│   │   ├── prompts/
│   │   │   ├── __init__.py
│   │   │   ├── system.py           (base system prompts)
│   │   │   ├── component_analysis.py
│   │   │   ├── invention_synthesis.py
│   │   │   ├── claim_generation.py
│   │   │   ├── spec_generation.py
│   │   │   ├── figure_planning.py
│   │   │   └── validation.py
│   │   └── db.py                   (SQLite database setup)
│   └── tests/
│       ├── test_components.py
│       ├── test_generation.py
│       └── test_validation.py
├── frontend/
│   ├── package.json
│   ├── next.config.js
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   ├── src/
│   │   ├── app/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx            (dashboard)
│   │   │   ├── components/
│   │   │   │   └── page.tsx        (component library)
│   │   │   ├── inventions/
│   │   │   │   ├── page.tsx        (invention list)
│   │   │   │   ├── [id]/
│   │   │   │   │   └── page.tsx    (invention detail + compose)
│   │   │   │   └── new/
│   │   │   │       └── page.tsx    (create invention)
│   │   │   ├── applications/
│   │   │   │   ├── [id]/
│   │   │   │   │   ├── page.tsx    (application review/edit)
│   │   │   │   │   ├── claims/
│   │   │   │   │   │   └── page.tsx (claim tree view)
│   │   │   │   │   └── figures/
│   │   │   │   │       └── page.tsx (figure gallery)
│   │   │   │   └── generate/
│   │   │   │       └── page.tsx    (generation progress)
│   │   │   └── globals.css
│   │   ├── components/
│   │   │   ├── ui/                 (shadcn/ui components)
│   │   │   ├── ComponentCard.tsx
│   │   │   ├── ComponentEditor.tsx
│   │   │   ├── InventionComposer.tsx
│   │   │   ├── HashtagInput.tsx
│   │   │   ├── ClaimTree.tsx
│   │   │   ├── SectionEditor.tsx
│   │   │   ├── FigureGallery.tsx
│   │   │   ├── GenerationProgress.tsx
│   │   │   ├── ValidationReport.tsx
│   │   │   └── ExportDialog.tsx
│   │   ├── lib/
│   │   │   ├── api.ts              (API client)
│   │   │   └── types.ts            (TypeScript types matching backend models)
│   │   └── hooks/
│   │       ├── useComponents.ts
│   │       ├── useInvention.ts
│   │       ├── useApplication.ts
│   │       └── useGeneration.ts
│   └── public/
│       └── favicon.ico
└── output/                         (generated patent applications stored here)
```

---

## TECHNOLOGY DECISIONS

| Layer | Choice | Notes |
|-------|--------|-------|
| Backend | Python 3.12+ with FastAPI | Use `uv` for package management |
| Database | SQLite via SQLModel (SQLAlchemy wrapper) | Single file DB at `backend/patentforge.db` |
| AI | Anthropic Claude API via `anthropic` Python SDK | Use `claude-sonnet-4-20250514` for generation steps |
| Image Gen | Nano Banana Pro (Gemini via CLI) | Shell out to `uv run /opt/homebrew/lib/node_modules/openclaw/skills/nano-banana-pro/scripts/generate_image.py` |
| Frontend | Next.js 14+ (App Router) + Tailwind CSS + shadcn/ui | |
| Export | `python-docx` for DOCX export | |
| Env vars needed | `ANTHROPIC_API_KEY`, `GEMINI_API_KEY` | Read from `.env` file |

---

## CRITICAL IMPLEMENTATION DETAILS

### 1. The AI Orchestrator (`ai_orchestrator.py`)

This is the heart of the app. It runs a 10-step prompt chain to generate a complete patent application. Each step feeds into the next.

**Step-by-step chain:**

```python
async def generate_application(invention: Invention, components: list[Component]) -> Application:
    # Step 1: Analyze each component (can run in parallel)
    analyzed_components = await asyncio.gather(*[
        analyze_component(c) for c in components
    ])

    # Step 2: Synthesize invention
    synthesis = await synthesize_invention(analyzed_components, invention.hashtags)
    # Outputs: master_problem_solution_statement, inventive_departure, fallback_hierarchy

    # Step 3: Generate claims (dual-track: PSB + IDB)
    claims = await generate_claims(synthesis)

    # Step 4: Validate claims against Slusky
    validation = await validate_claims(claims, synthesis)
    if validation.has_critical_issues:
        claims = await revise_claims(claims, validation)

    # Step 5: Generate specification (Background, Summary, Detailed Description)
    spec = await generate_specification(synthesis, claims, analyzed_components)

    # Step 6: Plan figures
    figure_plan = await plan_figures(claims, spec, invention.hashtags)

    # Step 7: Generate Nano Banana Pro prompts
    figure_prompts = await generate_figure_prompts(figure_plan)

    # Step 8: Generate figures via Nano Banana Pro CLI
    figures = await generate_figures(figure_prompts, invention.id)

    # Step 9: Generate figure descriptions and integrate callouts
    spec_with_figures = await integrate_figures(spec, figures, figure_plan)

    # Step 10: Final assembly and validation
    application = await assemble_application(
        invention, synthesis, claims, spec_with_figures, figures
    )
    return application
```

### 2. Claude API Prompt Structure

For each AI step, structure the prompt as:

```python
response = client.messages.create(
    model="claude-sonnet-4-20250514",
    max_tokens=8192,
    system=[
        {"type": "text", "text": BASE_SYSTEM_PROMPT},
        {"type": "text", "text": slusky_context_for_this_step},
    ],
    messages=[
        {"role": "user", "content": step_specific_prompt_with_data}
    ]
)
```

The `BASE_SYSTEM_PROMPT` should be:

```
You are PatentForge, a patent drafting AI agent trained in Ronald Slusky's
"Invention Analysis and Claiming" methodology.

Core principles you ALWAYS follow:
1. Inventions are CONCEPTS, not things
2. Begin from the PROBLEM, not the embodiment
3. Separate WHAT solves the problem from HOW it's implemented
4. Define, don't explain
5. Pack only what you need — every extra word is a potential loophole
6. Scrutinize every modifier
7. Use "comprising" as the default transitional phrase
8. Ensure single-party infringement (no multiparty scenarios)
9. Respect invention-setting boundaries
10. Implement Planned Retreat with fallback claim hierarchy

You generate USPTO-compliant provisional patent application text.
Output structured JSON when asked, clean patent prose when asked.
```

For the `slusky_context_for_this_step`, embed the relevant sections from `~/Whiz/patent-tools/SLUSKY-QUICK-REFERENCE.md`. Don't embed the entire reference — pick the sections relevant to the current step. Store these as Python string constants in the `prompts/` directory.

### 3. Nano Banana Pro Integration (`figure_generator.py`)

```python
import subprocess
import os
from pathlib import Path

NANO_BANANA_SCRIPT = "/opt/homebrew/lib/node_modules/openclaw/skills/nano-banana-pro/scripts/generate_image.py"

async def generate_figure(prompt: str, filename: str, output_dir: Path) -> str:
    """Generate a patent figure using Nano Banana Pro."""
    output_path = output_dir / filename
    output_dir.mkdir(parents=True, exist_ok=True)

    cmd = [
        "uv", "run", NANO_BANANA_SCRIPT,
        "--prompt", prompt,
        "--filename", str(output_path),
        "--resolution", "2K",
        "--aspect-ratio", "4:3",
    ]

    result = subprocess.run(cmd, capture_output=True, text=True, timeout=120)

    if result.returncode != 0:
        raise FigureGenerationError(f"Nano Banana Pro failed: {result.stderr}")

    return str(output_path)
```

**Patent figure prompt template:**
```
Patent-style black and white technical line drawing. {figure_type} showing
{description}. Clean, professional patent illustration style with numbered
reference callouts. Elements labeled: {callouts_formatted}. Leader lines
connecting numbers to corresponding elements. No shading, no color.
White background. MPEP-compliant patent figure format.
```

### 4. Slusky Validator (`slusky_validator.py`)

Implement automated checks — don't rely solely on AI for validation. Use regex and rule-based checks for:

```python
def validate_claims(claims: list[Claim], master_pss: str) -> ValidationReport:
    issues = []

    for claim in claims:
        # Antecedent basis check
        issues += check_antecedent_basis(claim.claim_text)

        # Transitional phrase check
        if claim.claim_type == "independent" and "consisting of" in claim.claim_text.lower():
            issues.append(Warning("Uses 'consisting of' — consider 'comprising'"))

        # "The invention" misuse check
        if "the invention" in claim.claim_text.lower():
            issues.append(Warning("Claim should not reference 'the invention'"))

        # Modifier check
        issues += check_suspicious_modifiers(claim.claim_text)

        # Explaining vs defining check
        issues += check_explaining_language(claim.claim_text)

    return ValidationReport(issues=issues)

def check_antecedent_basis(text: str) -> list[Issue]:
    """Check that every 'the X' or 'said X' has a prior 'a X' or 'an X'."""
    # Implementation: parse noun phrases, track introductions vs references
    ...

def check_suspicious_modifiers(text: str) -> list[Issue]:
    """Flag adjectives/adverbs that may be unnecessary narrowing."""
    suspicious = ["high-resolution", "rapidly", "automobile", "quickly", "efficiently"]
    ...

def check_explaining_language(text: str) -> list[Issue]:
    """Flag explaining-rather-than-defining patterns."""
    patterns = [
        r"adapted for use with",
        r"wherein the advantage is",
        r"for improving",
        r"of a type applicable for",
    ]
    ...
```

### 5. Frontend Key Components

**InventionComposer.tsx** — The main composition interface:
- Left panel: component library (drag source)
- Center panel: invention composition area (drop target)
- Right panel: hashtag input + component relationship editor
- Bottom: "Generate Application" button

**GenerationProgress.tsx** — Real-time generation tracking:
- 10-step progress bar
- Current step description
- Streaming output for each step
- Use polling (`GET /api/applications/:id/status`) every 2 seconds

**ClaimTree.tsx** — Claim dependency visualization:
- Tree view: independent claims as roots, dependent claims as children
- Click to expand/edit
- Color coding: green (validated), yellow (warning), red (critical issue)
- Planned Retreat level indicator

**SectionEditor.tsx** — Rich text editor for each application section:
- Markdown editor with preview
- Side panel showing which Slusky principle drove the content
- "Regenerate" button per section

### 6. Database

Use SQLModel with SQLite. Create all tables on startup:

```python
from sqlmodel import SQLModel, create_engine

DATABASE_URL = "sqlite:///backend/patentforge.db"
engine = create_engine(DATABASE_URL)

def create_db():
    SQLModel.metadata.create_all(engine)
```

### 7. Export Service

Generate DOCX with proper patent formatting:
- Times New Roman 12pt
- Double-spaced
- 1.5" left margin (for USPTO binding)
- Numbered paragraphs ([0001], [0002], ...)
- Claims page with "What is claimed is:" header
- Figures inserted at end

---

## BUILD SEQUENCE

Follow this exact order:

### Phase 1: Backend Foundation
1. Initialize Python project with `uv init` in `backend/`
2. Add dependencies: `fastapi`, `uvicorn`, `sqlmodel`, `anthropic`, `python-docx`, `python-dotenv`
3. Create all database models
4. Set up FastAPI app with CORS
5. Create all CRUD API endpoints
6. Test: backend starts, endpoints return empty lists

### Phase 2: AI Core
7. Create prompt templates in `prompts/` directory — embed Slusky quick reference sections
8. Build `ai_orchestrator.py` with the 10-step chain
9. Build `slusky_validator.py` with rule-based checks
10. Build `figure_generator.py` with Nano Banana Pro integration
11. Wire generation endpoints (`POST /api/inventions/:id/generate`)
12. Test: create components via API, create invention, trigger generation, verify output

### Phase 3: Frontend
13. Initialize Next.js project with `npx create-next-app@latest frontend --typescript --tailwind --app`
14. Install shadcn/ui: `npx shadcn@latest init`
15. Add shadcn components: button, card, input, textarea, badge, dialog, tabs, progress, select
16. Build API client (`lib/api.ts`)
17. Build TypeScript types (`lib/types.ts`)
18. Build pages in order: dashboard → components → inventions → generation → application review
19. Test: full flow works end-to-end

### Phase 4: Export & Polish
20. Build DOCX export service
21. Add export dialog to frontend
22. Add validation report display
23. Final end-to-end test

---

## TESTING STRATEGY

### Seed Data for Testing

Create a test invention with 3 components:

**Component 1: "Smart Temperature Control"**
- Problem: "Existing beverage containers cannot maintain optimal drinking temperature, causing beverages to become too hot or too cold"
- Solution: "A temperature sensing and feedback control system that dynamically adjusts heating/cooling elements to maintain a user-selected target temperature"

**Component 2: "Predictive Thermal Model"**
- Problem: "Reactive temperature control systems overshoot the target temperature because they respond to changes after they occur"
- Solution: "A predictive algorithm that models the thermal dynamics of the container and beverage to anticipate temperature changes before they happen, enabling preemptive adjustments"

**Component 3: "Gesture-Based Interface"**
- Problem: "Physical buttons on beverage containers are prone to accidental activation, liquid ingress, and mechanical failure"
- Solution: "A capacitive touch surface with gesture recognition that allows the user to set temperature by swiping along the container surface, with haptic feedback confirmation"

**Hashtags:** `#consumer-electronics`, `#iot`, `#beverage`, `#wearable-adjacent`, `#machine-learning`

Create a seed script at `backend/seed.py` that inserts this test data.

---

## ENVIRONMENT SETUP

Create a `.env.example` file:
```
ANTHROPIC_API_KEY=sk-ant-...
GEMINI_API_KEY=...
DATABASE_URL=sqlite:///patentforge.db
```

Create a `Makefile` or `justfile` with:
```
backend:
    cd backend && uv run uvicorn app.main:app --reload --port 8000

frontend:
    cd frontend && npm run dev

seed:
    cd backend && uv run python -m app.seed

dev:
    (make backend &) && make frontend
```

---

## IMPORTANT CONSTRAINTS

1. **Do not modify PRD.md or this file.** They are reference documents.
2. **Use `uv` for Python, not pip.** Jeff's system uses uv.
3. **Use the Anthropic Python SDK** (`anthropic` package) for Claude API calls.
4. **Shell out to Nano Banana Pro** — it's a CLI tool, not a library. Use `subprocess.run()`.
5. **SQLite for storage** — no need for Postgres in MVP.
6. **All AI prompts must embed relevant Slusky principles.** Don't just use generic patent language.
7. **Patent claims must be single sentences** per USPTO rules. Validate this.
8. **Every figure callout number must appear in the Detailed Description.** Cross-validate this.
9. **Run the backend and frontend and verify they start without errors** before finishing.
10. **Create a git repo and make commits at each phase completion.**

---

## COMPLETION CHECKLIST

Before you're done, verify:

- [ ] `cd ~/Whiz/patent-app/backend && uv run uvicorn app.main:app --port 8000` starts without errors
- [ ] `cd ~/Whiz/patent-app/frontend && npm run dev` starts without errors
- [ ] API endpoints respond (test with curl)
- [ ] Seed data loads successfully
- [ ] Component CRUD works via frontend
- [ ] Invention composition works via frontend
- [ ] Application generation triggers and produces output (test with seed data)
- [ ] Claims pass Slusky validation checks
- [ ] Figures are generated via Nano Banana Pro (or gracefully error if no API key)
- [ ] DOCX export produces a valid file
- [ ] Git repo initialized with meaningful commits

---

**GO. Build it all. Report what you built when done.**
