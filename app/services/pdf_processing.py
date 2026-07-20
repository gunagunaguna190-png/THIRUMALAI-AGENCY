from __future__ import annotations

from pathlib import Path

import fitz
import pdfplumber


def extract_text_with_pdfplumber(path: Path) -> str:
    with pdfplumber.open(path) as pdf:
        return "\n".join(page.extract_text() or "" for page in pdf.pages)


def extract_text_with_pymupdf(path: Path) -> str:
    with fitz.open(path) as document:
        return "\n".join(page.get_text() for page in document)


def extract_pdf_text(path: Path) -> str:
    """Extract PDF text, falling back to PyMuPDF when pdfplumber finds nothing."""
    text = extract_text_with_pdfplumber(path).strip()
    if text:
        return text
    return extract_text_with_pymupdf(path).strip()
