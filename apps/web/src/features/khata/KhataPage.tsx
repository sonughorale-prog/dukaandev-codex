import { useEffect, useMemo, useState, type FormEvent } from "react";
import type { AppRecord, CustomerRecord, LedgerEntryRecord, Locale } from "@dukaandev/shared";

const copy: Record<Locale, Record<string, string>> = {
  hi: { title: "मेरा खाता", subtitle: "उधार और जमा का साफ़ हिसाब", customers: "ग्राहक", search: "ग्राहक खोजें", addCustomer: "ग्राहक जोड़ें", name: "ग्राहक का नाम", gstin: "GSTIN (वैकल्पिक)", gstAdded: "GSTIN फ़ील्ड जुड़ गया।", save: "सेव करें", cancel: "रद्द करें", select: "हिसाब देखने के लिए ग्राहक चुनें", balance: "बाकी रकम", credit: "उधार दें", payment: "जमा लें", amount: "रकम (₹)", note: "नोट (वैकल्पिक)", addEntry: "हिसाब जोड़ें", history: "लेन-देन", reminder: "रविवार WhatsApp रिमाइंडर", preview: "बाकी वाले ग्राहकों का संदेश देखें", send: "मॉक संदेश भेजें", sent: "मॉक संदेश भेजे गए। कोई असली WhatsApp संदेश नहीं भेजा गया।", empty: "अभी कोई ग्राहक नहीं है। शुरुआत के लिए ग्राहक जोड़ें।", error: "कुछ गड़बड़ हुई। फिर कोशिश करें।", done: "सेव हुआ", outstanding: "बाकी" },
  mr: { title: "माझे खाते", subtitle: "उधारी आणि जमा यांचा स्पष्ट हिशोब", customers: "ग्राहक", search: "ग्राहक शोधा", addCustomer: "ग्राहक जोडा", name: "ग्राहकाचे नाव", gstin: "GSTIN (ऐच्छिक)", gstAdded: "GSTIN फील्ड जोडले.", save: "जतन करा", cancel: "रद्द करा", select: "हिशोब पाहण्यासाठी ग्राहक निवडा", balance: "बाकी रक्कम", credit: "उधारी द्या", payment: "जमा घ्या", amount: "रक्कम (₹)", note: "नोंद (ऐच्छिक)", addEntry: "हिशोब जोडा", history: "व्यवहार", reminder: "रविवार WhatsApp आठवण", preview: "बाकी असलेल्या ग्राहकांचा संदेश पहा", send: "मॉक संदेश पाठवा", sent: "मॉक संदेश पाठवले. खरा WhatsApp संदेश पाठवला नाही.", empty: "अजून ग्राहक नाहीत. सुरुवात करण्यासाठी ग्राहक जोडा.", error: "काहीतरी चुकले. पुन्हा प्रयत्न करा.", done: "जतन झाले", outstanding: "बाकी" },
  en: { title: "My Khata", subtitle: "A clear record of credit and payments", customers: "Customers", search: "Search customers", addCustomer: "Add customer", name: "Customer name", gstin: "GSTIN (optional)", gstAdded: "GSTIN field added.", save: "Save", cancel: "Cancel", select: "Choose a customer to view their ledger", balance: "Outstanding balance", credit: "Add credit", payment: "Record payment", amount: "Amount (₹)", note: "Note (optional)", addEntry: "Add entry", history: "Transactions", reminder: "Sunday WhatsApp reminder", preview: "Review customers with a balance", send: "Send mock reminders", sent: "Mock messages sent. No real WhatsApp message was sent.", empty: "No customers yet. Add one to get started.", error: "Something went wrong. Please try again.", done: "Saved", outstanding: "Due" }
};
const money = (paise: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(paise / 100);

export function KhataPage({ appId }: { appId: string }) {
  const [app, setApp] = useState<AppRecord | null>(null);
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [entries, setEntries] = useState<LedgerEntryRecord[]>([]);
  const [search, setSearch] = useState("");
  const [addingCustomer, setAddingCustomer] = useState(false);
  const [entryType, setEntryType] = useState<"credit" | "repayment">("credit");
  const [notice, setNotice] = useState("");
  const [editText, setEditText] = useState("GST bhi add karo");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const locale: Locale = app?.locale ?? "hi";
  const t = copy[locale];
  const selected = customers.find((c) => c.id === selectedId);
  const filtered = useMemo(() => customers.filter((c) => c.displayName.toLowerCase().includes(search.toLowerCase())), [customers, search]);

  async function loadCustomers() {
    const response = await fetch(`/api/apps/${appId}/customers`);
    if (!response.ok) throw new Error("customers");
    const rows = await response.json() as CustomerRecord[];
    setCustomers(rows);
    if (selectedId && !rows.some((c) => c.id === selectedId)) setSelectedId("");
  }
  async function loadEntries(customerId: string) {
    if (!customerId) { setEntries([]); return; }
    const response = await fetch(`/api/apps/${appId}/customers/${customerId}/entries`);
    if (!response.ok) throw new Error("entries");
    setEntries(await response.json() as LedgerEntryRecord[]);
  }
  useEffect(() => {
    let active = true;
    Promise.all([fetch(`/api/apps/${appId}`).then(async r => { if (!r.ok) throw new Error(); return r.json() as Promise<AppRecord>; }), fetch(`/api/apps/${appId}/customers`).then(async r => { if (!r.ok) throw new Error(); return r.json() as Promise<CustomerRecord[]>; })])
      .then(([nextApp, nextCustomers]) => { if (active) { setApp(nextApp); setCustomers(nextCustomers); } })
      .catch(() => { if (active) setError(t.error); });
    return () => { active = false; };
  }, [appId]);
  useEffect(() => { loadEntries(selectedId).catch(() => setError(t.error)); }, [selectedId, appId]);

  async function addCustomer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const data = new FormData(event.currentTarget); const displayName = String(data.get("displayName") ?? "").trim(); const gstNumber = String(data.get("gstNumber") ?? "").trim();
    setBusy(true); setError("");
    try {
      const response = await fetch(`/api/apps/${appId}/customers`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ displayName, gstNumber }) });
      if (!response.ok) throw new Error();
      const created = await response.json() as CustomerRecord; setCustomers((rows) => [...rows, created].sort((a,b) => a.displayName.localeCompare(b.displayName))); setSelectedId(created.id); setAddingCustomer(false); setNotice(t.done); event.currentTarget.reset();
    } catch { setError(t.error); } finally { setBusy(false); }
  }
  async function addEntry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!selected) return;
    const form = event.currentTarget; const data = new FormData(form); const amount = String(data.get("amount") ?? ""); const note = String(data.get("note") ?? "");
    setBusy(true); setError("");
    try {
      const response = await fetch(`/api/apps/${appId}/customers/${selected.id}/entries`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ entryType, amount, note }) });
      const payload = await response.json(); if (!response.ok) throw new Error(payload.error);
      await Promise.all([loadCustomers(), loadEntries(selected.id)]); form.reset(); setNotice(t.done);
    } catch { setError(t.error); } finally { setBusy(false); }
  }
  async function sendMock() {
    setBusy(true); setError("");
    try { const response = await fetch(`/api/apps/${appId}/reminders/mock-send`, { method: "POST" }); const payload = await response.json(); if (!response.ok) throw new Error(); setNotice(`${t.sent} (${payload.sent})`); await loadCustomers(); }
    catch { setError(t.error); } finally { setBusy(false); }
  }

  async function applyEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const response = await fetch(`/api/apps/${appId}/edits`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: editText }) });
      const body = await response.json(); if (!response.ok) throw new Error(body.error);
      setApp((current) => current ? { ...current, config: body.config } : current); setNotice(t.gstAdded);
    } catch { setError(t.error); } finally { setBusy(false); }
  }

  if (app && app.templateKey !== "khata") return <main className="min-h-screen bg-paper p-4 text-ink"><section className="mx-auto max-w-xl rounded-card bg-white p-6 shadow-sm"><p className="text-xs font-extrabold uppercase tracking-widest text-leaf">DukaanDev</p><h1 className="mt-2 text-3xl font-black">{app.name}</h1><p className="mt-2 text-slate-600">{app.templateKey === "appointments" ? "Appointments" : "Inventory"} app configured in {app.locale}.</p><p className="mt-5 rounded-xl bg-paper p-4">This template is configured and shareable. Khata currently has the complete customer ledger flow.</p><a className="primary mt-4 inline-flex items-center" href="/">Create another app</a></section></main>;

  return <main className="min-h-screen bg-paper text-ink">
    <header className="sticky top-0 z-10 border-b border-emerald-950/10 bg-paper/95 px-4 py-3 backdrop-blur"><div className="mx-auto flex max-w-5xl items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-leaf">DukaanDev</p><h1 className="text-2xl font-extrabold">{t.title}</h1></div><span className="rounded-full bg-white px-3 py-2 text-sm font-semibold">{app?.name ?? "माझे दुकान"}</span></div></header>
    <div className="mx-auto grid max-w-5xl gap-4 p-4 md:grid-cols-[minmax(0,1fr)_minmax(320px,0.9fr)]">
      <section className="rounded-card bg-white p-4 shadow-sm md:p-6"><div className="mb-4 flex items-end justify-between gap-2"><div><p className="text-sm text-slate-600">{t.subtitle}</p><h2 className="mt-1 text-xl font-bold">{t.customers}</h2></div><button className="primary" onClick={() => setAddingCustomer(true)}>{t.addCustomer}</button></div>
        <label className="sr-only" htmlFor="customer-search">{t.search}</label><input id="customer-search" className="field mb-3" placeholder={t.search} value={search} onChange={(e) => setSearch(e.target.value)} />
        <div className="max-h-[58vh] space-y-2 overflow-y-auto">{filtered.map((customer) => <button key={customer.id} onClick={() => setSelectedId(customer.id)} className={`customer-row ${selectedId === customer.id ? "ring-2 ring-leaf" : ""}`}><span className="min-w-0 text-left"><strong className="block truncate">{customer.displayName}</strong><small className="text-slate-500">{t.outstanding}</small></span><strong className="shrink-0 text-lg">{money(customer.balancePaise)}</strong></button>)}{customers.length === 0 && <p className="rounded-2xl bg-paper p-5 text-slate-600">{t.empty}</p>}{customers.length > 0 && filtered.length === 0 && <p className="p-5 text-slate-600">{t.select}</p>}</div>
      </section>
      <section className="space-y-4">
        {addingCustomer && <form className="rounded-card bg-white p-4 shadow-sm" onSubmit={addCustomer}><h2 className="mb-3 text-xl font-bold">{t.addCustomer}</h2><label className="label" htmlFor="new-customer">{t.name}</label><input id="new-customer" name="displayName" className="field mb-3" autoFocus required maxLength={100} />{app?.config.features.gstField && <><label className="label" htmlFor="new-customer-gstin">{t.gstin}</label><input id="new-customer-gstin" name="gstNumber" className="field mb-3 uppercase" maxLength={15} pattern="[A-Za-z0-9]{15}" /></>}<div className="flex gap-2"><button className="primary" disabled={busy}>{t.save}</button><button type="button" className="secondary" onClick={() => setAddingCustomer(false)}>{t.cancel}</button></div></form>}
        {selected ? <>
          <div className="rounded-card bg-emerald-900 p-5 text-white"><p className="text-sm text-emerald-100">{selected.displayName}</p>{selected.gstNumber && <p className="mt-1 text-xs text-emerald-100">GSTIN: {selected.gstNumber}</p>}<p className="mt-1 text-sm text-emerald-100">{t.balance}</p><p className="text-4xl font-extrabold">{money(selected.balancePaise)}</p></div>
          <form className="rounded-card bg-white p-4 shadow-sm" onSubmit={addEntry}><div className="mb-3 grid grid-cols-2 gap-2"><button type="button" className={entryType === "credit" ? "toggle-active" : "toggle"} onClick={() => setEntryType("credit")}>{t.credit}</button><button type="button" className={entryType === "repayment" ? "toggle-active" : "toggle"} onClick={() => setEntryType("repayment")}>{t.payment}</button></div><label className="label" htmlFor="amount">{t.amount}</label><input id="amount" name="amount" className="field mb-3 text-2xl" inputMode="decimal" placeholder="0.00" required pattern="[0-9]{1,8}(\.[0-9]{1,2})?" /><label className="label" htmlFor="note">{t.note}</label><input id="note" name="note" className="field mb-4" maxLength={160} /><button className="primary w-full" disabled={busy}>{t.addEntry}</button></form>
          <div className="rounded-card bg-white p-4 shadow-sm"><h2 className="mb-3 text-lg font-bold">{t.history}</h2>{entries.length ? <ul className="divide-y divide-slate-100">{entries.map((entry) => <li key={entry.id} className="flex justify-between gap-3 py-3"><span><strong>{entry.entryType === "credit" ? t.credit : t.payment}</strong><small className="block text-slate-500">{entry.note || new Date(entry.occurredAt).toLocaleString()}</small></span><strong className={entry.entryType === "credit" ? "text-rose-700" : "text-leaf"}>{entry.entryType === "credit" ? "+" : "−"}{money(entry.amountPaise)}</strong></li>)}</ul> : <p className="text-slate-600">{t.select}</p>}</div>
        </> : !addingCustomer && <div className="rounded-card bg-white p-6 text-slate-600 shadow-sm">{t.select}</div>}
        {app?.config.features.gstField && <form className="rounded-card border border-emerald-900/10 bg-white p-4" onSubmit={applyEdit}><h2 className="font-bold">{t.gstAdded}</h2><label className="sr-only" htmlFor="follow-up-edit">Follow-up edit</label><input id="follow-up-edit" className="field my-2" value={editText} onChange={(event) => setEditText(event.target.value)} /><button className="secondary" disabled={busy}>Apply edit</button></form>}
        <div className="rounded-card border border-emerald-900/10 bg-emerald-50 p-4"><h2 className="font-bold">{t.reminder}</h2><p className="my-2 text-sm text-slate-600">{t.preview}. Demo-only; no external message service.</p><button className="secondary" onClick={sendMock} disabled={busy}>{t.send}</button></div>
      </section>
    </div>
    {(error || notice) && <div className={`toast ${error ? "bg-rose-700" : "bg-emerald-900"}`} role={error ? "alert" : "status"}>{error || notice}<button className="ml-3 underline" onClick={() => { setError(""); setNotice(""); }}>×</button></div>}
  </main>;
}
