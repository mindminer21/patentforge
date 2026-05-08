# PatentForge

**AI Patent Application Generator** — Priority-focused provisional patent application drafting using Ronald Slusky's "Invention Analysis and Claiming" methodology.

## What It Does

PatentForge automates the creation of priority-focused provisional patent applications by:

1. **Component Definition** — Inventors define solutions as problem-solution pairs (Slusky's core unit)
2. **Invention Composition** — Combine components with hashtag context (#iot, #machine-learning)
3. **AI Generation Pipeline** — 10-step prompt chain applying Slusky's methodology:
   - Component analysis (WHAT vs. HOW separation)
   - Invention synthesis (master problem-solution statement + inventive departure)
   - Deterministic single omnibus claim: `1. The invention as described herein.`
   - Priority-disclosure validation
   - Specification writing for written description and enablement support
   - Figure planning (MPEP-compliant callout system)
   - Figure generation (Nano Banana Pro / Gemini 3 Pro Image)
   - Final assembly and validation
4. **Review & Edit** — Section editor with Slusky principle annotations
5. **Omnibus Claim Review** — Fixed one-claim review with priority-support validation
6. **DOCX Export** — USPTO-formatted (Times New Roman 12pt, double-spaced, 1.5" left margin)

## Slusky Methodology

The system embeds Ronald Slusky's "Invention Analysis and Claiming" principles throughout:

- **Problem-Solution Formula**: "The problem of ___ is solved by ___."
- **WHAT vs. HOW Separation**: Support the concept broadly while disclosing implementation detail
- **Planned Retreat**: Fallback disclosure, alternatives, examples, and implementation support
- **Priority-Support Drafting**: Specification-first support for later substantive claims
- **Automated Validation**: Single-claim policy and disclosure-completeness checks

## Tech Stack

| Layer | Tech |
|-------|------|
| Backend | Python 3.12+ / FastAPI / SQLModel / SQLite |
| AI | Anthropic Claude claude-sonnet-4-20250514 |
| Figure Gen | Nano Banana Pro (Gemini 3 Pro Image) |
| Frontend | Next.js 16 / Tailwind CSS / shadcn-style components |
| Export | python-docx (DOCX, USPTO format) |
| Package Mgmt | uv (Python), npm (Node) |

## Quick Start

### Prerequisites
- Python 3.12+, `uv` (`brew install uv`)
- Node.js 22+, npm
- `ANTHROPIC_API_KEY` — for Claude API
- `GEMINI_API_KEY` — for figure generation (optional)

### Setup

```bash
# Clone and setup
cp .env.example backend/.env
# Add your API keys to backend/.env

# Install dependencies
make install

# Seed test data (Smart Temperature Beverage Invention)
make seed

# Start both servers
make dev
```

Backend: http://localhost:8000
Frontend: http://localhost:3000
API docs: http://localhost:8000/docs

### Generate Your First Patent

1. Open http://localhost:3000
2. Go to **Components** → Create components (problem + solution pairs)
3. Go to **Inventions** → New Invention → select components, add hashtags
4. Click **Generate Patent Application** — wait ~5-10 minutes
5. Review generated application, validate priority support, export DOCX

## Project Structure

```
patent-app/
├── backend/              # FastAPI + SQLModel backend
│   ├── app/
│   │   ├── main.py       # FastAPI app
│   │   ├── models/       # SQLModel database models
│   │   ├── api/          # REST endpoints
│   │   ├── services/     # AI orchestrator, validator, figure gen, export
│   │   └── prompts/      # Slusky-embedded AI prompt templates
│   └── tests/            # pytest test suite
├── frontend/             # Next.js frontend
│   ├── app/              # App Router pages
│   ├── components/       # UI components
│   ├── hooks/            # React hooks
│   └── lib/              # API client, TypeScript types
└── output/               # Generated patent applications
```

## API Reference

Full OpenAPI docs at http://localhost:8000/docs

Key endpoints:
- `POST /api/components` — Create component
- `POST /api/components/:id/analyze` — Run Slusky analysis
- `POST /api/inventions` — Create invention
- `POST /api/inventions/:id/generate` — Start full 10-step generation
- `GET /api/applications/:id/status` — Poll generation progress
- `POST /api/applications/:id/validate` — Priority-disclosure validation
- `POST /api/applications/:id/export` — Download DOCX

## License

MIT
