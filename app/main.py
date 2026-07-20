from __future__ import annotations

import shutil
from pathlib import Path

from fastapi import FastAPI, File, Request, UploadFile
from fastapi.responses import FileResponse, HTMLResponse, RedirectResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates

from app.database import get_connection, init_db
from app.services.export import export_excel, export_pdf
from app.services.pdf_processing import extract_pdf_text

UPLOAD_DIR = Path("data/uploads")

app = FastAPI(title="THIRUMALAI AGENCY Verification System")
app.mount("/static", StaticFiles(directory="app/static"), name="static")
templates = Jinja2Templates(directory="app/templates")


@app.on_event("startup")
def startup() -> None:
    init_db()
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


@app.get("/", response_class=HTMLResponse)
def index(request: Request):
    with get_connection() as connection:
        rows = connection.execute("SELECT * FROM verifications ORDER BY created_at DESC").fetchall()
    return templates.TemplateResponse("index.html", {"request": request, "rows": rows})


@app.post("/verify")
def verify_documents(pick_list: UploadFile = File(...), gst_invoice: UploadFile = File(...)):
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    pick_path = UPLOAD_DIR / pick_list.filename
    invoice_path = UPLOAD_DIR / gst_invoice.filename
    with pick_path.open("wb") as buffer:
        shutil.copyfileobj(pick_list.file, buffer)
    with invoice_path.open("wb") as buffer:
        shutil.copyfileobj(gst_invoice.file, buffer)

    pick_text = extract_pdf_text(pick_path)
    invoice_text = extract_pdf_text(invoice_path)
    status = "Matched" if pick_text and invoice_text and pick_text[:250] in invoice_text else "Needs Review"
    notes = "Initial automated text comparison completed."

    with get_connection() as connection:
        connection.execute(
            "INSERT INTO verifications (pick_list_filename, invoice_filename, status, notes) VALUES (?, ?, ?, ?)",
            (pick_list.filename, gst_invoice.filename, status, notes),
        )
        connection.commit()
    return RedirectResponse(url="/", status_code=303)


@app.get("/export/excel")
def download_excel():
    with get_connection() as connection:
        rows = connection.execute("SELECT * FROM verifications ORDER BY created_at DESC").fetchall()
    return FileResponse(export_excel(rows), filename="verification_report.xlsx")


@app.get("/export/pdf")
def download_pdf():
    with get_connection() as connection:
        rows = connection.execute("SELECT * FROM verifications ORDER BY created_at DESC").fetchall()
    return FileResponse(export_pdf(rows), filename="verification_report.pdf")
