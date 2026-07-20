from __future__ import annotations

from pathlib import Path
from sqlite3 import Row

from openpyxl import Workbook
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas

EXPORT_DIR = Path("exports")


def export_excel(rows: list[Row]) -> Path:
    EXPORT_DIR.mkdir(exist_ok=True)
    path = EXPORT_DIR / "verification_report.xlsx"
    workbook = Workbook()
    sheet = workbook.active
    sheet.title = "Verifications"
    sheet.append(["ID", "Pick List", "GST Invoice", "Status", "Notes", "Created At"])
    for row in rows:
        sheet.append([row["id"], row["pick_list_filename"], row["invoice_filename"], row["status"], row["notes"], row["created_at"]])
    workbook.save(path)
    return path


def export_pdf(rows: list[Row]) -> Path:
    EXPORT_DIR.mkdir(exist_ok=True)
    path = EXPORT_DIR / "verification_report.pdf"
    pdf = canvas.Canvas(str(path), pagesize=A4)
    width, height = A4
    y = height - 50
    pdf.setFont("Helvetica-Bold", 14)
    pdf.drawString(40, y, "THIRUMALAI AGENCY - Verification Report")
    pdf.setFont("Helvetica", 9)
    y -= 30
    for row in rows:
        line = f"#{row['id']} | {row['status']} | {row['pick_list_filename']} vs {row['invoice_filename']} | {row['created_at']}"
        pdf.drawString(40, y, line[:120])
        y -= 16
        if y < 50:
            pdf.showPage()
            pdf.setFont("Helvetica", 9)
            y = height - 50
    pdf.save()
    return path
