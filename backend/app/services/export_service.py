"""
DOCX export service for patent applications.
Generates USPTO-formatted Word documents.
"""
import io
from typing import List

from docx import Document
from docx.shared import Inches, Pt, Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

from app.services.omnibus_claim import OMNIBUS_CLAIM_TEXT


def _set_font(run, name="Times New Roman", size=12, bold=False):
    run.font.name = name
    run.font.size = Pt(size)
    run.font.bold = bold


def _add_heading(doc, text, level=1):
    para = doc.add_paragraph()
    run = para.add_run(text)
    run.font.name = "Times New Roman"
    run.font.size = Pt(12)
    run.font.bold = True
    if level == 1:
        run.font.underline = True
    para.alignment = WD_ALIGN_PARAGRAPH.CENTER if level == 1 else WD_ALIGN_PARAGRAPH.LEFT
    return para


def _add_body_paragraph(doc, text, para_num=None):
    """Add a double-spaced body paragraph with optional [NNNN] numbering."""
    para = doc.add_paragraph()
    if para_num is not None:
        num_run = para.add_run(f"[{para_num:04d}] ")
        _set_font(num_run)
    text_run = para.add_run(text)
    _set_font(text_run)
    para.paragraph_format.space_before = Pt(0)
    para.paragraph_format.space_after = Pt(0)
    para.paragraph_format.line_spacing = Pt(24)  # Double spacing (12pt * 2)
    return para


def _setup_document_margins(doc):
    """Set USPTO-standard margins."""
    for section in doc.sections:
        section.top_margin = Inches(1)
        section.bottom_margin = Inches(1)
        section.left_margin = Inches(1.5)  # 1.5" for USPTO binding
        section.right_margin = Inches(1)


def export_to_docx(application, claims: List, figures: List) -> bytes:
    """
    Generate a DOCX patent application document.

    PatentForge uses a single fixed omnibus claim in this drafting mode. Export
    intentionally ignores any stale extra claim rows so the delivered document
    always contains only the required claim.
    Returns bytes of the DOCX file.
    """
    doc = Document()
    _setup_document_margins(doc)

    # Set default font
    style = doc.styles["Normal"]
    font = style.font
    font.name = "Times New Roman"
    font.size = Pt(12)

    para_counter = [1]

    def next_para_num():
        n = para_counter[0]
        para_counter[0] += 1
        return n

    # ─── Title ────────────────────────────────────────────────────────────────
    title_para = doc.add_paragraph()
    title_run = title_para.add_run(application.title or "PATENT APPLICATION")
    title_run.font.name = "Times New Roman"
    title_run.font.size = Pt(14)
    title_run.font.bold = True
    title_para.alignment = WD_ALIGN_PARAGRAPH.CENTER
    doc.add_paragraph()

    # ─── Cross-Reference ─────────────────────────────────────────────────────
    _add_heading(doc, "CROSS-REFERENCE TO RELATED APPLICATIONS")
    _add_body_paragraph(
        doc,
        "[Attorney to complete if applicable]",
        next_para_num(),
    )
    doc.add_paragraph()

    # ─── Background ──────────────────────────────────────────────────────────
    _add_heading(doc, "BACKGROUND OF THE INVENTION")
    if application.background:
        paragraphs = [p.strip() for p in application.background.split("\n\n") if p.strip()]
        for p_text in paragraphs:
            _add_body_paragraph(doc, p_text, next_para_num())
    doc.add_paragraph()

    # ─── Summary ─────────────────────────────────────────────────────────────
    _add_heading(doc, "SUMMARY OF THE INVENTION")
    if application.summary:
        paragraphs = [p.strip() for p in application.summary.split("\n\n") if p.strip()]
        for p_text in paragraphs:
            _add_body_paragraph(doc, p_text, next_para_num())
    doc.add_paragraph()

    # ─── Brief Description of Drawings ───────────────────────────────────────
    if application.brief_description_of_drawings or figures:
        _add_heading(doc, "BRIEF DESCRIPTION OF THE DRAWINGS")
        if application.brief_description_of_drawings:
            paragraphs = [p.strip() for p in application.brief_description_of_drawings.split("\n\n") if p.strip()]
            for p_text in paragraphs:
                _add_body_paragraph(doc, p_text, next_para_num())
        elif figures:
            for fig in figures:
                _add_body_paragraph(
                    doc,
                    f"FIG. {fig.figure_number} is a {fig.figure_type.replace('_', ' ')} "
                    f"{fig.description or ''}",
                    next_para_num(),
                )
        doc.add_paragraph()

    # ─── Detailed Description ─────────────────────────────────────────────────
    _add_heading(doc, "DETAILED DESCRIPTION OF PREFERRED EMBODIMENTS")
    if application.detailed_description:
        # Handle pre-numbered paragraphs like [0001]
        import re
        text = application.detailed_description
        # Split on paragraph number markers if present
        if re.search(r'\[\d{4}\]', text):
            parts = re.split(r'\[(\d{4})\]', text)
            # parts alternates: ["", "0001", "text", "0002", "text", ...]
            i = 1
            while i < len(parts) - 1:
                p_text = parts[i + 1].strip()
                if p_text:
                    para = doc.add_paragraph()
                    num_run = para.add_run(f"[{parts[i]}] ")
                    _set_font(num_run)
                    text_run = para.add_run(p_text)
                    _set_font(text_run)
                    para.paragraph_format.line_spacing = Pt(24)
                i += 2
        else:
            paragraphs = [p.strip() for p in text.split("\n\n") if p.strip()]
            for p_text in paragraphs:
                _add_body_paragraph(doc, p_text, next_para_num())
    doc.add_paragraph()

    # ─── Claims ───────────────────────────────────────────────────────────────
    doc.add_page_break()
    _add_heading(doc, "CLAIMS")
    what_claimed = doc.add_paragraph()
    what_run = what_claimed.add_run("What is claimed is:")
    _set_font(what_run, bold=True)
    doc.add_paragraph()

    claim_para = doc.add_paragraph()
    num_run = claim_para.add_run("1. ")
    _set_font(num_run, bold=True)
    text_run = claim_para.add_run(OMNIBUS_CLAIM_TEXT)
    _set_font(text_run)
    claim_para.paragraph_format.line_spacing = Pt(24)
    doc.add_paragraph()

    # ─── Abstract ─────────────────────────────────────────────────────────────
    doc.add_page_break()
    _add_heading(doc, "ABSTRACT OF THE DISCLOSURE")
    if application.abstract:
        _add_body_paragraph(doc, application.abstract, next_para_num())

    # ─── Figures ─────────────────────────────────────────────────────────────
    if figures:
        doc.add_page_break()
        _add_heading(doc, "DRAWINGS")
        for fig in sorted(figures, key=lambda f: f.figure_number):
            if fig.image_path:
                import os
                if os.path.exists(fig.image_path):
                    fig_title = doc.add_paragraph()
                    fig_title_run = fig_title.add_run(f"FIG. {fig.figure_number}")
                    _set_font(fig_title_run, bold=True)
                    fig_title.alignment = WD_ALIGN_PARAGRAPH.CENTER
                    try:
                        doc.add_picture(fig.image_path, width=Inches(5))
                        last_para = doc.paragraphs[-1]
                        last_para.alignment = WD_ALIGN_PARAGRAPH.CENTER
                    except Exception:
                        _add_body_paragraph(doc, f"[FIG. {fig.figure_number} — image at {fig.image_path}]")
                    doc.add_paragraph()

    # Save to bytes
    buffer = io.BytesIO()
    doc.save(buffer)
    buffer.seek(0)
    return buffer.read()
