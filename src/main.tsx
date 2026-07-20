import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AlertTriangle, CheckCircle2, ClipboardList, FileText, ShieldCheck, Upload, XCircle } from 'lucide-react';
import './index.css';

type LineItem = { partNo: string; description: string; qty: number; mrp: number; gst: number };
type Mismatch = { partNo: string; field: string; pickValue: string; invoiceValue: string; severity: 'critical' | 'warning' };

const samplePickList = `Part No,Description,Qty,MRP,GST
HGP-1001,Oil Filter,12,145,18
HGP-2045,Brake Shoe Kit,6,899,18
HGP-8760,Clutch Cable,10,220,18
HGP-4412,Spark Plug,24,110,18`;

const sampleInvoice = `Part No,Description,Qty,MRP,GST
HGP-1001,Oil Filter,12,145,18
HGP-2045,Brake Shoe Kit,5,899,18
HGP-8760,Clutch Cable,10,220,18
HGP-4412,Spark Plug,24,110,18`;

function parseItems(text: string): LineItem[] {
  return text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).slice(1).map((line) => {
    const [partNo, description, qty, mrp, gst] = line.split(',').map((value) => value.trim());
    return { partNo, description, qty: Number(qty), mrp: Number(mrp), gst: Number(gst) };
  }).filter((item) => item.partNo);
}

function compareDocuments(pickItems: LineItem[], invoiceItems: LineItem[]): Mismatch[] {
  const invoiceByPart = new Map(invoiceItems.map((item) => [item.partNo, item]));
  const pickByPart = new Map(pickItems.map((item) => [item.partNo, item]));
  const mismatches: Mismatch[] = [];

  pickItems.forEach((pick) => {
    const invoice = invoiceByPart.get(pick.partNo);
    if (!invoice) {
      mismatches.push({ partNo: pick.partNo, field: 'Missing in invoice', pickValue: pick.description, invoiceValue: 'Not found', severity: 'critical' });
      return;
    }
    ([['Qty', pick.qty, invoice.qty], ['MRP', pick.mrp, invoice.mrp], ['GST', pick.gst, invoice.gst]] as const).forEach(([field, pickValue, invoiceValue]) => {
      if (pickValue !== invoiceValue) mismatches.push({ partNo: pick.partNo, field, pickValue: String(pickValue), invoiceValue: String(invoiceValue), severity: field === 'Qty' ? 'critical' : 'warning' });
    });
  });

  invoiceItems.forEach((invoice) => {
    if (!pickByPart.has(invoice.partNo)) mismatches.push({ partNo: invoice.partNo, field: 'Extra in invoice', pickValue: 'Not found', invoiceValue: invoice.description, severity: 'critical' });
  });
  return mismatches;
}

function App() {
  const [pickText, setPickText] = useState(samplePickList);
  const [invoiceText, setInvoiceText] = useState(sampleInvoice);
  const pickItems = useMemo(() => parseItems(pickText), [pickText]);
  const invoiceItems = useMemo(() => parseItems(invoiceText), [invoiceText]);
  const mismatches = useMemo(() => compareDocuments(pickItems, invoiceItems), [pickItems, invoiceItems]);
  const matched = mismatches.length === 0 && pickItems.length > 0 && invoiceItems.length > 0;

  return <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50 text-slate-900">
    <section className="mx-auto max-w-7xl px-6 py-8">
      <div className="rounded-3xl bg-white p-8 shadow-xl ring-1 ring-blue-100">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.35em] text-orange-600">Hero MotoCorp Genuine Parts Distributor</p>
            <h1 className="mt-3 text-4xl font-black tracking-tight text-blue-950">THIRUMALAI AGENCY</h1>
            <p className="mt-2 text-xl font-semibold text-slate-700">Pick List & GST Invoice Verification System</p>
            <p className="mt-4 max-w-3xl text-slate-600">A secure pre-dispatch verification tool that compares Hero DMS pick list and GST invoice line items. It flags differences only; it does not modify Hero DMS or replace official billing workflows.</p>
          </div>
          <div className="rounded-2xl bg-blue-950 p-5 text-white shadow-lg">
            <ShieldCheck className="mb-3 h-10 w-10 text-orange-300" />
            <p className="text-sm uppercase tracking-widest text-blue-200">Dispatch Status</p>
            <p className="text-2xl font-black">{matched ? 'Verified' : 'Review Needed'}</p>
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <DocumentBox title="Hero DMS Pick List" icon={<ClipboardList />} value={pickText} onChange={setPickText} />
        <DocumentBox title="Hero DMS GST Invoice" icon={<FileText />} value={invoiceText} onChange={setInvoiceText} />
      </div>

      <section className="mt-8 rounded-3xl bg-white p-6 shadow-xl ring-1 ring-slate-200">
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div><h2 className="text-2xl font-black text-blue-950">Verification Result</h2><p className="text-slate-600">Compares Part No, Quantity, MRP, and GST percentage.</p></div>
          <div className={`rounded-full px-4 py-2 text-sm font-bold ${matched ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{matched ? 'All items match' : `${mismatches.length} issue(s) found`}</div>
        </div>
        {matched ? <div className="mt-6 flex items-center gap-3 rounded-2xl bg-green-50 p-5 text-green-800"><CheckCircle2 /><span className="font-bold">Pick list and GST invoice are ready for dispatch verification sign-off.</span></div> : <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200"><table className="w-full text-left text-sm"><thead className="bg-slate-100 text-slate-700"><tr><th className="p-3">Part No</th><th className="p-3">Issue</th><th className="p-3">Pick List</th><th className="p-3">GST Invoice</th><th className="p-3">Severity</th></tr></thead><tbody>{mismatches.map((mismatch, index) => <tr key={`${mismatch.partNo}-${mismatch.field}-${index}`} className="border-t"><td className="p-3 font-bold">{mismatch.partNo}</td><td className="p-3">{mismatch.field}</td><td className="p-3">{mismatch.pickValue}</td><td className="p-3">{mismatch.invoiceValue}</td><td className="p-3"><span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${mismatch.severity === 'critical' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>{mismatch.severity === 'critical' ? <XCircle className="h-3 w-3" /> : <AlertTriangle className="h-3 w-3" />}{mismatch.severity}</span></td></tr>)}</tbody></table></div>}
      </section>
    </section>
  </main>;
}

function DocumentBox({ title, icon, value, onChange }: { title: string; icon: React.ReactNode; value: string; onChange: (value: string) => void }) {
  return <section className="rounded-3xl bg-white p-6 shadow-xl ring-1 ring-slate-200">
    <div className="mb-4 flex items-center gap-3 text-blue-950"><div className="rounded-2xl bg-blue-100 p-3">{icon}</div><div><h2 className="text-xl font-black">{title}</h2><p className="text-sm text-slate-500">Paste exported CSV text from Hero DMS</p></div></div>
    <label className="mb-3 flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50 p-4 text-sm font-bold text-blue-700"><Upload className="h-4 w-4" /> CSV columns: Part No, Description, Qty, MRP, GST</label>
    <textarea className="h-72 w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 p-4 font-mono text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100" value={value} onChange={(event) => onChange(event.target.value)} />
  </section>;
}

createRoot(document.getElementById('root')!).render(<App />);
