# THIRUMALAI AGENCY – Pick List & GST Invoice Verification System

A professional full-stack-ready React 18, TypeScript, Tailwind CSS, and Vite web application for a Hero MotoCorp Genuine Parts Distributor warehouse.

The application verifies whether the Hero DMS Pick List and Hero DMS GST Invoice match before dispatching spare parts. It is only a verification tool and does not modify Hero DMS or replace official Hero DMS workflows.

## Features

- Paste Hero DMS pick list and GST invoice CSV-style exports.
- Compare part number, quantity, MRP, and GST percentage.
- Identify missing, extra, and mismatched invoice items.
- Show dispatch readiness and severity-tagged verification issues.
- Provide a professional warehouse-friendly UI for pre-dispatch checks.

## CSV Format

```csv
Part No,Description,Qty,MRP,GST
HGP-1001,Oil Filter,12,145,18
```

## Commands

```bash
npm install
npm run dev
npm run build
```
