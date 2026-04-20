"""
Nano Banana Pro integration for patent figure generation.
Shells out to the Nano Banana Pro CLI tool.
"""
import asyncio
import subprocess
from pathlib import Path

from app.config import NANO_BANANA_SCRIPT, GEMINI_API_KEY


class FigureGenerationError(Exception):
    pass


PATENT_FIGURE_PROMPT_TEMPLATE = (
    "Patent-style black and white technical line drawing. {figure_type} showing "
    "{description}. Clean, professional patent illustration style with numbered "
    "reference callouts. Elements labeled: {callouts_formatted}. Leader lines "
    "connecting numbers to corresponding elements. No shading, no color. "
    "White background. MPEP-compliant patent figure format."
)


def format_callouts_for_prompt(callouts: list) -> str:
    """Format callout list for inclusion in Nano Banana Pro prompt."""
    if not callouts:
        return "main elements"
    parts = []
    for c in callouts:
        num = c.get("number", "")
        name = c.get("name", "")
        parts.append(f"{num} ({name})")
    return ", ".join(parts)


async def generate_figure(prompt: str, filename: str, output_dir: Path) -> str:
    """
    Generate a patent figure using Nano Banana Pro CLI.
    Returns the path to the generated image.
    """
    output_dir.mkdir(parents=True, exist_ok=True)
    output_path = output_dir / filename

    if not GEMINI_API_KEY:
        # Gracefully handle missing API key
        raise FigureGenerationError(
            "GEMINI_API_KEY not set. Cannot generate figures. "
            "Set GEMINI_API_KEY in .env to enable figure generation."
        )

    cmd = [
        "uv", "run", NANO_BANANA_SCRIPT,
        "--prompt", prompt,
        "--filename", str(output_path),
        "--resolution", "2K",
        "--aspect-ratio", "4:3",
    ]

    loop = asyncio.get_event_loop()
    result = await loop.run_in_executor(
        None,
        lambda: subprocess.run(
            cmd,
            capture_output=True,
            text=True,
            timeout=180,
            env={**__import__("os").environ, "GEMINI_API_KEY": GEMINI_API_KEY},
        )
    )

    if result.returncode != 0:
        raise FigureGenerationError(
            f"Nano Banana Pro failed (exit {result.returncode}): {result.stderr}"
        )

    return str(output_path)


async def generate_figure_from_plan(figure_plan: dict, output_dir: Path) -> dict:
    """
    Generate a figure from a figure plan dict and return updated plan with image_path.
    """
    fig_num = figure_plan["figure_number"]
    callouts = figure_plan.get("callouts", [])
    fig_type = figure_plan.get("figure_type", "block_diagram").replace("_", " ")
    description = figure_plan.get("title", "")

    # Use AI-generated prompt if available, otherwise construct one
    prompt = figure_plan.get("nano_banana_prompt") or PATENT_FIGURE_PROMPT_TEMPLATE.format(
        figure_type=fig_type,
        description=description,
        callouts_formatted=format_callouts_for_prompt(callouts),
    )

    filename = f"FIG-{fig_num:02d}-{description.lower().replace(' ', '-')[:30]}.png"

    try:
        image_path = await generate_figure(prompt, filename, output_dir)
        return {**figure_plan, "image_path": image_path, "generation_status": "success"}
    except FigureGenerationError as e:
        return {**figure_plan, "image_path": None, "generation_status": "error", "error": str(e)}
