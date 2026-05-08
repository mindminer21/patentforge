"""
AI Orchestrator — The heart of PatentForge.
Runs the 10-step prompt chain to generate a complete patent application.
"""
import asyncio
import json
import logging
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional

import anthropic

from app.config import ANTHROPIC_API_KEY, CLAUDE_MODEL, OUTPUT_DIR
from app.prompts.system import BASE_SYSTEM_PROMPT, SLUSKY_CORE_CONTEXT
from app.prompts.component_analysis import COMPONENT_ANALYSIS_SLUSKY, COMPONENT_ANALYSIS_PROMPT
from app.prompts.invention_synthesis import INVENTION_SYNTHESIS_SLUSKY, INVENTION_SYNTHESIS_PROMPT
from app.prompts.spec_generation import SPEC_GENERATION_SLUSKY, SPEC_GENERATION_PROMPT
from app.prompts.figure_planning import FIGURE_PLANNING_SLUSKY, FIGURE_PLANNING_PROMPT
from app.services.omnibus_claim import OMNIBUS_CLAIM_TEXT, build_omnibus_claim_data
from app.services.slusky_validator import (
    validate_claims as rule_validate_claims,
    validate_priority_disclosure,
)

logger = logging.getLogger(__name__)


def _get_client() -> anthropic.Anthropic:
    if not ANTHROPIC_API_KEY:
        raise ValueError("ANTHROPIC_API_KEY not set")
    return anthropic.Anthropic(api_key=ANTHROPIC_API_KEY)


def _call_claude(system_context: str, user_prompt: str, max_tokens: int = 8192) -> str:
    """Synchronous Claude API call."""
    client = _get_client()
    response = client.messages.create(
        model=CLAUDE_MODEL,
        max_tokens=max_tokens,
        system=[
            {"type": "text", "text": BASE_SYSTEM_PROMPT},
            {"type": "text", "text": system_context},
        ],
        messages=[
            {"role": "user", "content": user_prompt}
        ]
    )
    return response.content[0].text


def _parse_json_response(text: str) -> Dict[str, Any]:
    """Parse JSON from Claude response, handling markdown code blocks."""
    text = text.strip()
    if text.startswith("```"):
        lines = text.split("\n")
        # Remove first and last lines (``` markers)
        text = "\n".join(lines[1:-1]) if len(lines) > 2 else text
    try:
        return json.loads(text)
    except json.JSONDecodeError as e:
        logger.error(f"JSON parse error: {e}\nText: {text[:500]}")
        raise ValueError(f"Claude returned invalid JSON: {e}")


async def analyze_component_ai(component) -> Dict[str, Any]:
    """Step 1: Analyze a single component using Slusky framework."""
    prompt = COMPONENT_ANALYSIS_PROMPT.format(
        problem=component.problem,
        solution=component.solution,
    )
    loop = asyncio.get_event_loop()
    response = await loop.run_in_executor(
        None, lambda: _call_claude(COMPONENT_ANALYSIS_SLUSKY, prompt)
    )
    return _parse_json_response(response)


async def synthesize_invention_ai(components: list, hashtags: List[str]) -> Dict[str, Any]:
    """Step 2: Synthesize invention from multiple analyzed components."""
    components_data = []
    for c in components:
        components_data.append({
            "name": c.name,
            "problem": c.problem,
            "solution": c.solution,
            "problem_solution_statement": c.problem_solution_statement,
            "what_analysis": c.what_analysis,
            "how_analysis": c.how_analysis,
        })

    prompt = INVENTION_SYNTHESIS_PROMPT.format(
        components_json=json.dumps(components_data, indent=2),
        hashtags=", ".join(f"#{h}" if not h.startswith("#") else h for h in hashtags),
    )
    loop = asyncio.get_event_loop()
    response = await loop.run_in_executor(
        None, lambda: _call_claude(INVENTION_SYNTHESIS_SLUSKY, prompt)
    )
    return _parse_json_response(response)


async def generate_claims_ai(synthesis: Dict[str, Any], components: list, hashtags: List[str]) -> Dict[str, Any]:
    """Step 3: Create the deterministic omnibus priority claim payload."""
    return build_omnibus_claim_data(synthesis, components, hashtags)


async def validate_claims_ai(claims_data: Dict[str, Any], master_pss: str) -> Dict[str, Any]:
    """Step 4: Deterministic omnibus-claim validation metadata."""
    claim_texts = [c.get("claim_text", "") for c in claims_data.get("claims", [])]
    report = rule_validate_claims(claim_texts, master_pss)
    report["scope_note"] = (
        "Substantive claim drafting is intentionally deferred. The fixed claim "
        "is a provisional/PCT placeholder, and the specification must provide "
        "written-description and enablement support for later claims."
    )
    return report


async def generate_specification_ai(
    synthesis: Dict[str, Any],
    claims_data: Dict[str, Any],
    components: list,
    hashtags: List[str],
) -> Dict[str, Any]:
    """Step 5: Generate complete specification (Background, Summary, Detailed Description, Abstract)."""
    claims_summary = f"Claim 1 (fixed omnibus claim): {OMNIBUS_CLAIM_TEXT}"
    components_summary = "\n".join([
        "\n".join([
            f"- Component: {c.name}",
            f"  Problem: {c.problem}",
            f"  Solution: {c.solution}",
            f"  Slusky PSS: {c.problem_solution_statement or ''}",
            f"  WHAT analysis: {c.what_analysis or ''}",
            f"  HOW / implementation detail: {c.how_analysis or c.embodiment_details or ''}",
            f"  Prior art notes: {c.prior_art_notes or ''}",
        ])
        for c in components
    ])

    prompt = SPEC_GENERATION_PROMPT.format(
        master_pss=synthesis.get("master_problem_solution_statement", ""),
        inventive_departure=synthesis.get("inventive_departure", ""),
        field_of_invention=synthesis.get("field_of_invention", ""),
        hashtags=", ".join(f"#{h}" if not h.startswith("#") else h for h in hashtags),
        claims_summary=claims_summary,
        components_summary=components_summary,
        priority_support_plan=json.dumps(claims_data.get("priority_support_plan", {}), indent=2),
    )
    loop = asyncio.get_event_loop()
    response = await loop.run_in_executor(
        None, lambda: _call_claude(SPEC_GENERATION_SLUSKY, prompt, max_tokens=8192)
    )
    return _parse_json_response(response)


async def plan_figures_ai(
    claim_texts: List[str],
    description: str,
    callout_map: Dict[str, Any],
) -> Dict[str, Any]:
    """Step 6: Plan figures based on claims and specification."""
    claims_text = "\n\n".join([
        f"Claim {i+1}: {t}" for i, t in enumerate(claim_texts[:5])
    ])
    description_excerpt = description[:2000] if description else ""

    prompt = FIGURE_PLANNING_PROMPT.format(
        claims_text=claims_text,
        description_excerpt=description_excerpt,
        callout_map=json.dumps(callout_map, indent=2),
        hashtags="",
    )
    loop = asyncio.get_event_loop()
    response = await loop.run_in_executor(
        None, lambda: _call_claude(FIGURE_PLANNING_SLUSKY, prompt)
    )
    return _parse_json_response(response)


async def integrate_figures_ai(
    spec: Dict[str, Any],
    figures: List[Dict[str, Any]],
) -> Dict[str, Any]:
    """Step 9: Generate figure descriptions and integrate callouts into spec."""
    figure_info = []
    for f in figures:
        callouts = f.get("callouts", [])
        callout_str = ", ".join(
            f"{c['number']} ({c['name']})" for c in callouts
        )
        figure_info.append(
            f"FIG. {f['figure_number']}: {f.get('title', '')} | Callouts: {callout_str}"
        )

    system_ctx = SLUSKY_CORE_CONTEXT + """
## Figure Integration Rules
- Every callout number in every figure must appear in the Detailed Description
- Use "Referring now to FIG. N" when introducing each figure
- Brief Description of Drawings format: "FIG. N is a [type] of [description] embodying the principles of the invention."
- Reference numerals consistently in text: "the sensing module 102" not "module 102" on first mention
"""

    prompt = f"""Update the patent specification to integrate these figures:

Figures:
{chr(10).join(figure_info)}

Current Detailed Description:
{spec.get('detailed_description', '')[:3000]}

Brief Description section (generate fresh):
List each figure with format: "FIG. N is a [type] showing [description] embodying the principles of the invention."

Return a JSON object with:
1. "brief_description_of_drawings": The complete Brief Description of Drawings section
2. "detailed_description_with_figures": Updated Detailed Description with all figure references integrated
   - Use "Referring now to FIG. 1..." style
   - Mention every callout number in context
   - Use paragraph numbering [0001], [0002], etc.

Return ONLY valid JSON, no markdown, no explanation."""

    loop = asyncio.get_event_loop()
    response = await loop.run_in_executor(
        None, lambda: _call_claude(system_ctx, prompt, max_tokens=8192)
    )
    return _parse_json_response(response)


async def generate_figures_for_application(application_id: str, session) -> Dict[str, Any]:
    """Generate figures for an existing application record."""
    from app.models.application import Application
    from app.models.claim import Claim
    from app.models.figure import Figure
    from app.services.figure_generator import generate_figure_from_plan
    from sqlmodel import select

    app = session.get(Application, application_id)
    if not app:
        return {"error": "Application not found"}

    claims = session.exec(
        select(Claim).where(Claim.application_id == application_id)
    ).all()
    callout_map = {}
    spec_json = {"callout_map": callout_map}

    figure_plan = await plan_figures_ai(
        [c.claim_text for c in claims],
        app.detailed_description or "",
        callout_map,
    )

    output_dir = OUTPUT_DIR / application_id / "figures"
    results = []
    for fig_data in figure_plan.get("figures", []):
        result = await generate_figure_from_plan(fig_data, output_dir)
        # Upsert figure record
        existing = session.exec(
            select(Figure)
            .where(Figure.application_id == application_id)
            .where(Figure.figure_number == fig_data["figure_number"])
        ).first()
        if existing:
            existing.figure_type = fig_data.get("figure_type", "block_diagram")
            existing.description = fig_data.get("description", "")
            existing.nano_banana_prompt = fig_data.get("nano_banana_prompt", "")
            existing.image_path = result.get("image_path")
            existing.callouts = fig_data.get("callouts", [])
            existing.updated_at = datetime.now(timezone.utc)
            session.add(existing)
        else:
            fig_record = Figure(
                application_id=application_id,
                figure_number=fig_data["figure_number"],
                figure_type=fig_data.get("figure_type", "block_diagram"),
                description=fig_data.get("description", ""),
                nano_banana_prompt=fig_data.get("nano_banana_prompt", ""),
                image_path=result.get("image_path"),
                callouts=fig_data.get("callouts", []),
            )
            session.add(fig_record)
        results.append(result)
    session.commit()
    return {"figures": results}


def _update_app_step(app_id: str, step: int, step_name: str, session):
    """Update application generation step in DB."""
    from app.models.application import Application
    app = session.get(Application, app_id)
    if app:
        log = app.generation_log or {}
        log["current_step"] = step_name
        completed = log.get("steps_completed", [])
        if step > 0:
            completed.append({"step": step, "name": step_name})
        log["steps_completed"] = completed
        app.generation_step = step
        app.generation_log = log
        app.updated_at = datetime.now(timezone.utc)
        session.add(app)
        session.commit()


async def generate_application_async(app_id: str, invention_id: str):
    """
    Full 10-step application generation pipeline.
    Runs as a background task.
    """
    from app.db import Session, engine
    from app.models.application import Application
    from app.models.claim import Claim
    from app.models.figure import Figure
    from app.models.invention import Invention, InventionComponent
    from app.models.component import Component
    from app.services.figure_generator import generate_figure_from_plan
    from sqlmodel import select

    with Session(engine) as session:
        try:
            # Load invention and components
            inv = session.get(Invention, invention_id)
            if not inv:
                raise ValueError(f"Invention {invention_id} not found")

            component_ids_rows = session.exec(
                select(InventionComponent)
                .where(InventionComponent.invention_id == invention_id)
                .order_by(InventionComponent.order_index)
            ).all()
            components = [
                session.get(Component, row.component_id)
                for row in component_ids_rows
            ]
            components = [c for c in components if c]

            hashtags = inv.hashtags or []

            # ─── Step 1: Analyze components ───────────────────────────────────
            _update_app_step(app_id, 1, "Analyzing components", session)
            logger.info(f"[{app_id}] Step 1: Analyzing {len(components)} components")

            analyzed = await asyncio.gather(*[
                analyze_component_ai(c) for c in components
            ])
            for comp, analysis in zip(components, analyzed):
                comp.problem_solution_statement = analysis.get("problem_solution_statement")
                comp.what_analysis = analysis.get("what_analysis")
                comp.how_analysis = analysis.get("how_analysis")
                comp.updated_at = datetime.now(timezone.utc)
                session.add(comp)
            session.commit()

            # ─── Step 2: Synthesize invention ─────────────────────────────────
            _update_app_step(app_id, 2, "Synthesizing invention", session)
            logger.info(f"[{app_id}] Step 2: Synthesizing invention")

            # Reload components with analysis data
            session.refresh_all = None
            for comp in components:
                session.refresh(comp)

            synthesis = await synthesize_invention_ai(components, hashtags)
            inv.master_problem_solution_statement = synthesis.get("master_problem_solution_statement")
            inv.inventive_departure = synthesis.get("inventive_departure")
            inv.fallback_hierarchy = synthesis.get("fallback_hierarchy")
            inv.status = "generating"
            inv.updated_at = datetime.now(timezone.utc)
            session.add(inv)
            session.commit()

            # ─── Step 3: Create omnibus priority claim ───────────────────────
            _update_app_step(app_id, 3, "Creating omnibus claim", session)
            logger.info(f"[{app_id}] Step 3: Creating omnibus priority claim")

            claims_data = await generate_claims_ai(synthesis, components, hashtags)

            # ─── Step 4: Validate omnibus claim policy ───────────────────────
            _update_app_step(app_id, 4, "Validating omnibus claim policy", session)
            logger.info(f"[{app_id}] Step 4: Validating omnibus claim policy")

            claim_texts = [c["claim_text"] for c in claims_data.get("claims", [])]
            rule_report = rule_validate_claims(claim_texts, inv.master_problem_solution_statement or "")
            ai_report = await validate_claims_ai(claims_data, inv.master_problem_solution_statement or "")

            # If critical issues, attempt revision (simplified — log and continue)
            has_critical = rule_report["summary"]["has_critical_issues"]
            if has_critical:
                logger.warning(f"[{app_id}] Critical Slusky issues found; proceeding with warnings")

            # Store claims in DB
            existing_claims = session.exec(
                select(Claim).where(Claim.application_id == app_id)
            ).all()
            for ec in existing_claims:
                session.delete(ec)
            session.commit()

            claim_id_map = {}  # claim_number -> claim.id
            for c_data in claims_data.get("claims", []):
                parent_id = None
                parent_num = c_data.get("parent_claim_number")
                if parent_num and parent_num in claim_id_map:
                    parent_id = claim_id_map[parent_num]

                claim = Claim(
                    application_id=app_id,
                    claim_number=c_data["claim_number"],
                    claim_type=c_data.get("claim_type", "omnibus"),
                    statutory_class=c_data.get("statutory_class", "omnibus"),
                    parent_claim_id=parent_id,
                    claim_text=c_data["claim_text"],
                    slusky_basis=c_data.get("slusky_basis"),
                    planned_retreat_level=c_data.get("planned_retreat_level", 0),
                )
                session.add(claim)
                session.flush()
                claim_id_map[c_data["claim_number"]] = claim.id
            session.commit()

            # ─── Step 5: Generate specification ──────────────────────────────
            _update_app_step(app_id, 5, "Generating specification", session)
            logger.info(f"[{app_id}] Step 5: Generating specification")

            spec = await generate_specification_ai(synthesis, claims_data, components, hashtags)
            if spec.get("priority_support_matrix"):
                claims_data["priority_support_matrix"] = spec.get("priority_support_matrix")
            if spec.get("enablement_checklist"):
                claims_data["enablement_checklist"] = spec.get("enablement_checklist")
            if spec.get("attorney_review_notes"):
                claims_data["attorney_review_notes"] = spec.get("attorney_review_notes")

            # Update application record with spec
            app_record = session.get(Application, app_id)
            app_record.title = spec.get("title", "")
            app_record.background = spec.get("background", "")
            app_record.summary = spec.get("summary", "")
            app_record.detailed_description = spec.get("detailed_description", "")
            app_record.abstract = spec.get("abstract", "")
            app_record.claims_json = claims_data
            app_record.updated_at = datetime.now(timezone.utc)
            session.add(app_record)
            session.commit()

            # ─── Step 6: Plan figures ─────────────────────────────────────────
            _update_app_step(app_id, 6, "Planning figures", session)
            logger.info(f"[{app_id}] Step 6: Planning figures")

            callout_map = spec.get("figure_callout_map", {})
            figure_plan = await plan_figures_ai(
                claim_texts,
                spec.get("detailed_description", ""),
                callout_map,
            )

            # ─── Step 7: Generate figure prompts ─────────────────────────────
            _update_app_step(app_id, 7, "Generating figure prompts", session)
            logger.info(f"[{app_id}] Step 7: Figure prompts ready")
            # (Already embedded in figure_plan by plan_figures_ai)

            # ─── Step 8: Generate figures via Nano Banana Pro ─────────────────
            _update_app_step(app_id, 8, "Generating figures", session)
            logger.info(f"[{app_id}] Step 8: Generating figures")

            output_dir = OUTPUT_DIR / app_id / "figures"
            figure_results = []
            for fig_data in figure_plan.get("figures", []):
                result = await generate_figure_from_plan(fig_data, output_dir)
                fig_record = Figure(
                    application_id=app_id,
                    figure_number=fig_data["figure_number"],
                    figure_type=fig_data.get("figure_type", "block_diagram"),
                    description=fig_data.get("description", ""),
                    nano_banana_prompt=fig_data.get("nano_banana_prompt", ""),
                    image_path=result.get("image_path"),
                    callouts=fig_data.get("callouts", []),
                )
                session.add(fig_record)
                figure_results.append(result)
            session.commit()

            # ─── Step 9: Integrate figures into spec ──────────────────────────
            _update_app_step(app_id, 9, "Integrating figures", session)
            logger.info(f"[{app_id}] Step 9: Integrating figures")

            integrated = await integrate_figures_ai(spec, figure_plan.get("figures", []))
            app_record = session.get(Application, app_id)
            app_record.brief_description_of_drawings = integrated.get("brief_description_of_drawings", "")
            if integrated.get("detailed_description_with_figures"):
                app_record.detailed_description = integrated["detailed_description_with_figures"]
            app_record.updated_at = datetime.now(timezone.utc)
            session.add(app_record)
            session.commit()

            # ─── Step 10: Final assembly and validation ────────────────────────
            _update_app_step(app_id, 10, "Final assembly and validation", session)
            logger.info(f"[{app_id}] Step 10: Final assembly")

            # Run final rule-based validation
            final_claim_texts = [
                c["claim_text"] for c in claims_data.get("claims", [])
            ]
            app_record = session.get(Application, app_id)
            final_report = validate_priority_disclosure(
                app_record,
                final_claim_texts,
                inv.master_problem_solution_statement or "",
            )
            final_report["ai_validation"] = ai_report

            app_record.validation_report = final_report
            app_record.status = "draft"
            app_record.generation_step = 10
            inv.status = "review"
            inv.updated_at = datetime.now(timezone.utc)
            session.add(inv)
            session.add(app_record)
            session.commit()

            logger.info(f"[{app_id}] Generation complete!")

        except Exception as e:
            logger.error(f"[{app_id}] Generation failed: {e}", exc_info=True)
            try:
                with Session(engine) as err_session:
                    app_record = err_session.get(Application, app_id)
                    if app_record:
                        log = app_record.generation_log or {}
                        log["error"] = str(e)
                        app_record.generation_log = log
                        app_record.status = "error"
                        app_record.updated_at = datetime.now(timezone.utc)
                        err_session.add(app_record)
                        err_session.commit()
            except Exception as ee:
                logger.error(f"Failed to update error status: {ee}")
