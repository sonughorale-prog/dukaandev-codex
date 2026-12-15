import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import type { AppConfiguration, Locale, TemplateKey } from "@dukaandev/shared";

type RecognitionResult = { transcript: string };
type Recognition = {
  lang: string; interimResults: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<RecognitionResult>> }) => void) | null;
  onerror: (() => void) | null; onend: (() => void) | null; start(): void; stop(): void;
};
type RecognitionConstructor = new () => Recognition;
const speechLocales: Record<Locale, string> = { hi: "hi-IN", mr: "mr-IN", en: "en-IN" };
const labelSets: Record<Locale, Record<string, string>> = {
  hi: { customer: "ग्राहक", credit: "उधार", repayment: "जमा", balance: "बाकी", addCustomer: "ग्राहक जोड़ें", addEntry: "लेन-देन जोड़ें", reminder: "रविवार रिमाइंडर" },
  mr: { customer: "ग्राहक", credit: "उधारी", repayment: "जमा", balance: "बाकी", addCustomer: "ग्राहक जोडा", addEntry: "नोंद जोडा", reminder: "रविवारची आठवण" },
  en: { customer: "Customer", credit: "Credit", repayment: "Payment", balance: "Balance", addCustomer: "Add customer", addEntry: "Add entry", reminder: "Sunday reminder" }
};
const initialRequest = "Mujhe ek app chahiye jisme udhaar likh sakun aur har Sunday customer ko reminder jaye.";

export function BuilderPage() {
  const navigate = useNavigate();
  const [text, setText] = useState(initialRequest);
  const [localeHint, setLocaleHint] = useState<Locale>("hi");
  const [shopName, setShopName] = useState("");
  const [proposal, setProposal] = useState<AppConfiguration | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceMessage, setVoiceMessage] = useState("");

  async function interpret(event?: FormEvent) {
    event?.preventDefault(); setBusy(true); setError("");
    try {
      const response = await fetch("/api/requests/interpret", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, localeHint }) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Could not interpret request");
      setProposal(body.proposal as AppConfiguration);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Please try again"); }
    finally { setBusy(false); }
  }

  function startVoice() {
    const speechWindow = window as Window & { SpeechRecognition?: RecognitionConstructor; webkitSpeechRecognition?: RecognitionConstructor };
    const Speech = speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
    if (!Speech) { setVoiceMessage("Voice input is not available here. You can type your request instead."); return; }
    const recognition = new Speech();
    recognition.lang = speechLocales[localeHint]; recognition.interimResults = false;
    recognition.onresult = (event) => { const result = event.results[0]?.[0]?.transcript?.trim(); if (result) setText((current) => `${current.trim()} ${result}`.trim()); };
    recognition.onerror = () => { setVoiceMessage("Could not hear that. Please try again or type your request."); setListening(false); };
    recognition.onend = () => setListening(false);
    setVoiceMessage(`Listening in ${speechLocales[localeHint]}…`); setListening(true); recognition.start();
  }

  function updateProposal<K extends keyof AppConfiguration>(key: K, value: AppConfiguration[K]) {
    setProposal((current) => current ? { ...current, [key]: value } : current);
  }
  function updateLocale(locale: Locale) {
    setLocaleHint(locale);
    setProposal((current) => current ? { ...current, locale, labels: labelSets[locale] } : current);
  }

  async function createApp() {
    if (!proposal) return;
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/apps", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: shopName, config: proposal }) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Could not create app");
      navigate(`/app/${body.id}`);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Please try again"); }
    finally { setBusy(false); }
  }

  return <main className="min-h-screen bg-paper text-ink">
    <header className="border-b border-emerald-950/10 px-4 py-4"><div className="mx-auto flex max-w-3xl items-center justify-between"><div><p className="text-xs font-extrabold uppercase tracking-[0.2em] text-leaf">DukaanDev</p><h1 className="text-2xl font-black">दुकान के लिए ऐप बनाएं</h1></div><span className="rounded-full bg-white px-3 py-2 text-sm font-bold">खुद की भाषा में</span></div></header>
    <div className="mx-auto max-w-3xl space-y-4 p-4 md:py-8">
      <section className="rounded-card bg-white p-4 shadow-sm md:p-6"><p className="mb-4 text-slate-600">बताइए आपको कैसा ऐप चाहिए। हम सही टेम्पलेट सुझाएंगे; बनाने से पहले आप बदलाव कर सकते हैं।</p>
        <form onSubmit={interpret}><label htmlFor="request" className="label">आपकी ज़रूरत</label><textarea id="request" className="field min-h-36 resize-y" value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} required />
          <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto_auto]"><label className="label !mb-0">भाषा<select className="field mt-1" value={localeHint} onChange={(e) => updateLocale(e.target.value as Locale)}><option value="hi">हिंदी</option><option value="mr">मराठी</option><option value="en">English</option></select></label><button className="secondary self-end" type="button" onClick={startVoice} disabled={listening}>{listening ? "सुन रहे हैं…" : "🎙 बोलकर बताएं"}</button><button className="primary self-end" disabled={busy}>{busy ? "सोच रहे हैं…" : "ऐप का सुझाव देखें"}</button></div>
        </form>
        {voiceMessage && <p className="mt-2 text-sm text-slate-600" role="status">{voiceMessage}</p>}
      </section>
      {proposal && <section className="rounded-card border border-emerald-900/10 bg-white p-4 shadow-sm md:p-6"><div className="mb-4"><p className="text-xs font-extrabold uppercase tracking-wider text-leaf">सुझाया गया ऐप</p><h2 className="text-2xl font-black">{proposal.templateKey === "khata" ? "खाता" : proposal.templateKey === "appointments" ? "अपॉइंटमेंट" : "इन्वेंटरी"}</h2></div>
        <div className="grid gap-3 sm:grid-cols-2"><label className="label">टेम्पलेट<select className="field mt-1" value={proposal.templateKey} onChange={(e) => updateProposal("templateKey", e.target.value as TemplateKey)}><option value="khata">खाता / Khata</option><option value="appointments">अपॉइंटमेंट / Appointments</option><option value="inventory">इन्वेंटरी / Inventory</option></select></label><label className="label">ऐप का नाम<input className="field mt-1" value={shopName} onChange={(e) => setShopName(e.target.value)} placeholder="माझे दुकान" maxLength={80} /></label></div>
        <label className="mt-3 flex min-h-12 items-center gap-3 rounded-xl bg-paper px-3"><input type="checkbox" className="h-5 w-5 accent-leaf" checked={proposal.features.weeklyReminder} onChange={(e) => { const enabled = e.target.checked; updateProposal("features", { ...proposal.features, weeklyReminder: enabled }); updateProposal("reminder", { ...proposal.reminder, enabled }); }} />रविवार को mock WhatsApp reminder</label>
        <label className="mt-2 flex min-h-12 items-center gap-3 rounded-xl bg-paper px-3"><input type="checkbox" className="h-5 w-5 accent-leaf" checked={proposal.features.gstField} onChange={(e) => { const enabled = e.target.checked; updateProposal("features", { ...proposal.features, gstField: enabled }); updateProposal("fields", [{ key: "gstin", enabled, type: "text" }]); }} />GSTIN फ़ील्ड जोड़ें</label>
        <button className="primary mt-4 w-full" onClick={createApp} disabled={busy}>इस ऐप को बनाएं और लिंक खोलें</button>
      </section>}
      {error && <p role="alert" className="rounded-xl bg-rose-100 p-3 font-semibold text-rose-800">{error}</p>}
      <p className="px-2 text-center text-xs text-slate-500">इस demo में data इसी server पर सेव होता है। WhatsApp message mock है; कोई असली message नहीं भेजा जाता।</p>
    </div>
  </main>;
}
