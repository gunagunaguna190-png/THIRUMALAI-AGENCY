# THIRUMALAI AGENCY

A FastAPI web application for Hero Genuine Parts pick list and GST invoice verification.

## Stack

- Backend: Python, FastAPI
- Database: SQLite
- PDF processing: pdfplumber and PyMuPDF (`fitz`)
- Export: openpyxl for Excel and ReportLab for PDF

## Run locally

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Open <http://127.0.0.1:8000>.
