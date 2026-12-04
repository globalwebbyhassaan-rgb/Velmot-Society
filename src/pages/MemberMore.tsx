import { useState, type FormEvent } from "react";
import {
  ArrowLeft, ArrowRight, Bell, CalendarCheck, CheckCircle2, ChevronDown, CreditCard, Download,
  FileText, Fingerprint, LifeBuoy, Lock, Megaphone, Plus, Printer, Search, Send, ShieldCheck, Vote,
} from "lucide-react";
import { MemberShell } from "../components/Layout";
import { Emblem } from "../components/Emblem";
import {
  Panel, Pill, ProgressBar, SampleTag, StatCard, DataTable, Modal, PendingNotice, GoldButton,
  OutlineButton, Field, Input, Textarea, Toggle, usePending, useToast,
} from "../lib/ui";
import { Link } from "../lib/router";
import {
  SAMPLE_ATTENDANCE, SAMPLE_PAYMENTS, SAMPLE_NOTIFICATIONS, SAMPLE_PROPOSALS, SAMPLE_TICKETS,
  SAMPLE_TICKET_THREAD, ANNOUNCEMENTS, FAQS,
} from "../lib/data";

/* ================= ATTENDANCE ================= */
export function AttendancePage() {
  return (
    <MemberShell title="Attendance" crumb="Members' Portal — Attendance Records">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Meetings Attended" value="18 / 21" sub="Sample record for the current year" icon={<CalendarCheck className="h-5 w-5" />} />
        <StatCard label="Attendance Rate" value="86%" sub="Above the constitutional minimum (placeholder: 75%)" icon={<CheckCircle2 className="h-5 w-5" />} />
        <StatCard label="Apologies Recorded" value="2" sub="Sample — apologies lodged with the Marshal" icon={<FileText className="h-5 w-5" />} />
      </div>
      <div className="mt-4 border border-white/10 bg-panel px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-display text-[10px] font-semibold tracking-[0.28em] text-muted">YEAR-TO-DATE ATTENDANCE — SAMPLE</p>
          <span className="text-[11.5px] text-faint">18 present · 2 apologies · 1 absent</span>
        </div>
        <div className="mt-3"><ProgressBar value={86} /></div>
      </div>
      <div className="mt-6">
        <Panel title="Attendance Register — Sample Records">
          <DataTable
            rows={SAMPLE_ATTENDANCE as unknown as Record<string, unknown>[]}
            searchKeys={["meeting", "type", "status"]}
            searchPlaceholder="Search meetings…"
            filters={[{ key: "status", label: "Status", options: ["Present", "Apologies", "Absent"] }, { key: "type", label: "Type", options: ["Assembly", "Dinner", "Formation", "Committee"] }]}
            columns={[
              { key: "meeting", header: "Meeting", render: (r) => <span className="font-medium text-ivory">{String(r.meeting)}</span> },
              { key: "date", header: "Date" },
              { key: "type", header: "Type" },
              { key: "status", header: "Status", render: (r) => <Pill tone={r.status === "Present" ? "green" : r.status === "Apologies" ? "gold" : "red"}>{String(r.status).toUpperCase()}</Pill> },
            ]}
          />
          <p className="mt-4 border-t border-gold/15 pt-4 text-[12px] leading-relaxed text-faint">Attendance is recorded by the Marshal at each assembly. If a record appears incorrect, raise it through <Link to="/support" className="text-goldbright underline underline-offset-2">Support</Link> — corrections are made only against the signed register.</p>
        </Panel>
      </div>
    </MemberShell>
  );
}

/* ================= RECEIPT (reusable) ================= */
function ReceiptBody({ id }: { id: string }) {
  const p = SAMPLE_PAYMENTS.find((x) => x.id === id) ?? SAMPLE_PAYMENTS[0];
  return (
    <div className="paper-grain bg-ivory px-7 py-8 text-[#241c0d]">
      <div className="flex items-start justify-between">
        <div>
          <p className="font-display text-lg font-bold tracking-[0.24em]">VELMONT SOCIETY</p>
          <p className="mt-1 font-display text-[9px] tracking-[0.4em] text-[#8a6d2f]">OFFICIAL RECEIPT — SAMPLE</p>
        </div>
        <Emblem className="h-12 w-12" />
      </div>
      <div className="rule-double my-6" aria-hidden />
      <dl className="space-y-3 text-[13.5px]">
        {[["Receipt No.", p.id.replace("INV", "REC")], ["Invoice", p.id], ["Received From", "A. Member (Sample) — VLM-0000-SAMPLE"], ["Description", p.description], ["Method", p.method], ["Date", "— (sample)"], ["Status", p.status]].map(([k, v]) => (
          <div key={k} className="flex justify-between gap-6"><dt className="font-display text-[10px] font-semibold tracking-[0.24em] text-[#8a6d2f]">{k.toUpperCase()}</dt><dd className="text-right font-medium">{v}</dd></div>
        ))}
      </dl>
      <div className="mt-6 flex items-end justify-between border-t border-[#c9b98d] pt-4">
        <p className="font-accent text-[15px] italic text-[#7c6c42]">With the Society's thanks.</p>
        <p className="text-right"><span className="block font-display text-[10px] tracking-[0.24em] text-[#8a6d2f]">AMOUNT RECEIVED</span><span className="font-display text-2xl font-bold">{p.amount}</span></p>
      </div>
      <p className="mt-6 text-center text-[10.5px] tracking-wide text-[#8a7c5c]">Sample receipt for interface demonstration. Genuine receipts are generated by the payment system upon integration.</p>
    </div>
  );
}

/* ================= PAYMENTS ================= */
export function PaymentsPage() {
  const [receiptId, setReceiptId] = useState<string | null>(null);
  const pending = usePending();
  return (
    <MemberShell title="Payments" crumb="Members' Portal — Payment History">
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <Panel title="Payment History — Sample Records">
          <DataTable
            rows={SAMPLE_PAYMENTS as unknown as Record<string, unknown>[]}
            searchKeys={["description", "id", "status"]}
            searchPlaceholder="Search invoices…"
            filters={[{ key: "status", label: "Status", options: ["Paid (sample)", "Outstanding (sample)"] }]}
            columns={[
              { key: "id", header: "Reference", render: (r) => <span className="font-mono text-[12px]">{String(r.id)}</span> },
              { key: "description", header: "Description", render: (r) => <span className="font-medium text-ivory">{String(r.description)}</span> },
              { key: "amount", header: "Amount" },
              { key: "status", header: "Status", render: (r) => <Pill tone={String(r.status).startsWith("Paid") ? "green" : "red"}>{String(r.status).toUpperCase()}</Pill> },
              { key: "actions", header: "", render: (r) => String(r.status).startsWith("Paid")
                ? <button onClick={() => setReceiptId(String(r.id))} className="font-display text-[10px] font-bold tracking-[0.2em] text-gold hover:text-goldbright">RECEIPT</button>
                : <Link to="/payments/checkout" className="font-display text-[10px] font-bold tracking-[0.2em] text-goldbright hover:text-goldpale">PAY NOW →</Link> },
            ]}
          />
        </Panel>
        <div className="space-y-6">
          <div className="border border-gold/40 bg-gold/[0.05] p-6">
            <p className="font-display text-[10px] font-semibold tracking-[0.3em] text-gold">OUTSTANDING — SAMPLE</p>
            <p className="mt-3 font-display text-3xl font-semibold text-ivory">£0.00</p>
            <p className="mt-2 text-[13px] leading-relaxed text-muted">INV-SAMPLE-003 · Annual Membership Subscription (sample). Amounts shown are placeholders — the official fee schedule is yet to be published.</p>
            <Link to="/payments/checkout" className="mt-5 flex items-center justify-center gap-2.5 bg-gradient-to-b from-goldbright via-gold to-golddeep px-6 py-3.5 font-display text-[11.5px] font-bold tracking-[0.26em] text-[#171106] transition hover:brightness-110"><CreditCard className="h-4 w-4" /> PROCEED TO CHECKOUT</Link>
          </div>
          <PendingNotice>The payment gateway (e.g. Stripe) will be integrated server-side. This interface never collects or stores genuine card details and cannot take payment.</PendingNotice>
        </div>
      </div>

      <Modal open={receiptId !== null} onClose={() => setReceiptId(null)} title="Payment Receipt" wide>
        {receiptId && (
          <div>
            <ReceiptBody id={receiptId} />
            <div className="mt-5 flex flex-wrap gap-3">
              <OutlineButton onClick={() => pending("Receipt PDF download")}><Download className="h-4 w-4" /> DOWNLOAD PDF</OutlineButton>
              <OutlineButton onClick={() => window.print()}><Printer className="h-4 w-4" /> PRINT</OutlineButton>
            </div>
          </div>
        )}
      </Modal>
    </MemberShell>
  );
}

/* ================= CHECKOUT ================= */
export function CheckoutPage() {
  const [f, setF] = useState({ name: "", card: "", expiry: "", cvc: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const formatCard = (v: string) => v.replace(/\D/g, "").slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 ");
  const formatExpiry = (v: string) => { const d = v.replace(/\D/g, "").slice(0, 4); return d.length > 2 ? d.slice(0, 2) + " / " + d.slice(2) : d; };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (f.name.trim().length < 3) errs.name = "Enter the name on the card.";
    if (f.card.replace(/\s/g, "").length !== 16) errs.card = "Enter the 16-digit card number (demonstration format only).";
    const m = f.expiry.replace(/\D/g, "");
    if (m.length !== 4 || +m.slice(0, 2) < 1 || +m.slice(0, 2) > 12) errs.expiry = "Enter a valid expiry (MM / YY).";
    if (!/^\d{3,4}$/.test(f.cvc)) errs.cvc = "Enter the 3–4 digit security code.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    window.setTimeout(() => { setBusy(false); setDone(true); }, 1400);
  };
  return (
    <MemberShell title="Checkout" crumb="Members' Portal — Payments — Checkout">
      <Link to="/payments" className="inline-flex items-center gap-2 text-[12px] font-semibold tracking-[0.12em] text-faint transition hover:text-goldbright"><ArrowLeft className="h-4 w-4" /> BACK TO PAYMENTS</Link>
      {done ? (
        <div className="anim-rise mx-auto mt-8 max-w-xl border border-gold/40 bg-panel p-8 text-center" role="status">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-gold/50 bg-gold/[0.07]"><ShieldCheck className="h-8 w-8 text-gold" /></span>
          <h2 className="mt-5 font-display text-xl font-semibold tracking-[0.12em] text-ivory">PAYMENT NOT PROCESSED</h2>
          <p className="mx-auto mt-3 max-w-md text-[14px] leading-relaxed text-muted">Your card details passed format validation, but the Society's payment gateway is not yet connected. <span className="text-goldbright">No charge has been made</span> and no card data has left your browser.</p>
          <p className="mt-3 text-[13px] text-faint">In the live system you would be redirected to the gateway, then returned here for your receipt.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link to="/payments/receipt" className="border border-gold/60 px-6 py-3 font-display text-[11px] font-bold tracking-[0.24em] text-goldbright transition hover:bg-gold/10">PREVIEW A SAMPLE RECEIPT →</Link>
            <Link to="/payments" className="px-6 py-3 font-display text-[11px] font-semibold tracking-[0.24em] text-muted transition hover:text-ivory">RETURN TO PAYMENTS</Link>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 xl:grid-cols-[1.2fr_1fr]">
          <div className="border border-white/10 bg-panel p-6 sm:p-8">
            <h2 className="flex items-center gap-3 font-display text-[13px] font-semibold tracking-[0.24em] text-ivory"><Lock className="h-4.5 w-4.5 text-gold" /> CARD DETAILS — DEMONSTRATION ONLY</h2>
            <form onSubmit={submit} noValidate className="mt-6 space-y-5">
              <Field label="Name on Card" error={errors.name}><Input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="A. MEMBER" autoComplete="cc-name" invalid={!!errors.name} /></Field>
              <Field label="Card Number" error={errors.card} hint="Demonstration field — never enter a real card number on an unconnected interface.">
                <div className="relative">
                  <Input value={f.card} onChange={(e) => setF({ ...f, card: formatCard(e.target.value) })} placeholder="0000 0000 0000 0000" inputMode="numeric" autoComplete="cc-number" invalid={!!errors.card} className="pr-12 font-mono tracking-wider" />
                  <CreditCard className="absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-faint" />
                </div>
              </Field>
              <div className="grid grid-cols-2 gap-5">
                <Field label="Expiry" error={errors.expiry}><Input value={f.expiry} onChange={(e) => setF({ ...f, expiry: formatExpiry(e.target.value) })} placeholder="MM / YY" inputMode="numeric" autoComplete="cc-exp" invalid={!!errors.expiry} className="font-mono" /></Field>
                <Field label="Security Code (CVC)" error={errors.cvc}><Input value={f.cvc} onChange={(e) => setF({ ...f, cvc: e.target.value.replace(/\D/g, "").slice(0, 4) })} placeholder="123" inputMode="numeric" autoComplete="cc-csc" invalid={!!errors.cvc} className="font-mono" /></Field>
              </div>
              <GoldButton type="submit" loading={busy} className="w-full" disabled={busy}>{busy ? "CONTACTING GATEWAY (SIMULATED)…" : "PAY £0.00 — DEMONSTRATION"}</GoldButton>
              <p className="flex items-center justify-center gap-2 text-center text-[11.5px] text-faint"><Lock className="h-3.5 w-3.5" /> In production, payment is processed by a PCI-compliant gateway over a secure server connection.</p>
            </form>
          </div>
          <aside>
            <Panel title="Order Summary — Sample">
              <ul className="space-y-3.5 text-[13.5px]">
                <li className="flex justify-between gap-4"><span className="text-muted">Annual Membership Subscription (sample)<br /><span className="font-mono text-[11px] text-faint">INV-SAMPLE-003</span></span><span className="font-medium text-ivory">£0.00</span></li>
                <li className="flex justify-between gap-4 text-muted"><span>Processing fee</span><span>£0.00</span></li>
              </ul>
              <div className="mt-5 flex items-end justify-between border-t border-gold/20 pt-4">
                <span className="font-display text-[10px] font-semibold tracking-[0.28em] text-muted">TOTAL DUE</span>
                <span className="font-display text-[26px] font-semibold text-ivory">£0.00</span>
              </div>
              <p className="mt-3 text-[11.5px] leading-relaxed text-faint">Amounts are placeholders. The official subscription schedule will be published by the Treasurer before payments are enabled.</p>
            </Panel>
            <PendingNotice className="mt-5">Checkout is a frontend demonstration. Do not enter genuine payment credentials — there is no gateway connected to receive them.</PendingNotice>
          </aside>
        </div>
      )}
    </MemberShell>
  );
}

/* ================= RECEIPT PAGE ================= */
export function ReceiptPage() {
  const pending = usePending();
  return (
    <MemberShell title="Payment Receipt" crumb="Members' Portal — Payments — Receipt">
      <div className="mx-auto max-w-2xl">
        <div className="mb-5 flex items-center gap-3"><SampleTag>Sample Receipt</SampleTag><Pill tone="grey">INV-SAMPLE-001</Pill></div>
        <div className="border border-gold/30 shadow-[0_30px_60px_rgba(0,0,0,0.5)]"><ReceiptBody id="INV-SAMPLE-001" /></div>
        <div className="mt-6 flex flex-wrap gap-3">
          <GoldButton onClick={() => pending("Receipt PDF generation")}><Download className="h-4 w-4" /> DOWNLOAD PDF</GoldButton>
          <OutlineButton onClick={() => window.print()}><Printer className="h-4 w-4" /> PRINT RECEIPT</OutlineButton>
          <Link to="/payments" className="inline-flex items-center px-3 py-3 font-display text-[11px] font-semibold tracking-[0.24em] text-muted transition hover:text-goldbright">← ALL PAYMENTS</Link>
        </div>
        <PendingNotice className="mt-6">Receipt PDFs are generated server-side in the live system and emailed to the member. This page demonstrates the receipt layout using a sample record.</PendingNotice>
      </div>
    </MemberShell>
  );
}

/* ================= MEMBER ANNOUNCEMENTS ================= */
export function MemberAnnouncements() {
  const [read, setRead] = useState<number[]>([1]);
  return (
    <MemberShell title="Announcements" crumb="Members' Portal — Announcements">
      <div className="space-y-5">
        {ANNOUNCEMENTS.map((a) => {
          const isRead = read.includes(a.id);
          return (
            <article key={a.id} className={`border p-6 transition sm:p-7 ${isRead ? "border-white/10 bg-panel" : "border-gold/40 bg-gold/[0.04]"}`}>
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 bg-gold/12 px-3 py-1 font-display text-[9.5px] font-bold tracking-[0.24em] text-goldbright"><Megaphone className="h-3.5 w-3.5" />{a.category.toUpperCase()}</span>
                {!isRead && <Pill tone="gold">UNREAD</Pill>}
                <span className="ml-auto text-[12px] text-faint">{a.date}</span>
              </div>
              <h2 className="mt-3.5 font-display text-lg font-semibold text-ivory">{a.title}</h2>
              <p className="mt-2 max-w-3xl text-[14px] leading-[1.8] text-muted">{a.body}</p>
              <button onClick={() => setRead((p) => isRead ? p.filter((x) => x !== a.id) : [...p, a.id])} className="mt-4 font-display text-[10px] font-bold tracking-[0.24em] text-gold hover:text-goldbright">
                {isRead ? "MARK AS UNREAD" : "MARK AS READ"}
              </button>
            </article>
          );
        })}
      </div>
      <PendingNotice className="mt-6">Read state is kept locally in this demonstration. In the live system, announcements publish from the administration console and read receipts sync to your account.</PendingNotice>
    </MemberShell>
  );
}

/* ================= VOTING ================= */
export function VotingPage() {
  const [ballots, setBallots] = useState<Record<number, string>>({});
  const [choices, setChoices] = useState<Record<number, string>>({});
  const { push } = useToast();
  const cast = (id: number) => {
    if (!choices[id]) { push({ kind: "error", title: "NO SELECTION", body: "Select an option before casting your ballot." }); return; }
    setBallots((p) => ({ ...p, [id]: choices[id] }));
    push({ kind: "success", title: "BALLOT RECORDED LOCALLY", body: "Your selection is stored only in this browser demonstration. Official ballots require the connected voting system and cannot be cast yet." });
  };
  return (
    <MemberShell title="Voting & Ballots" crumb="Members' Portal — Society Ballots">
      <div className="mb-6 flex flex-wrap items-center gap-3"><SampleTag>Sample Ballots</SampleTag><span className="text-[12px] text-faint">Results shown are illustrative interface samples, not official counts.</span></div>
      <div className="space-y-6">
        {SAMPLE_PROPOSALS.map((p) => {
          const castVote = ballots[p.id];
          const closed = p.status.startsWith("Closed");
          const showResults = closed || !!castVote;
          const total = p.results.reduce((a, b) => a + b, 0);
          return (
            <article key={p.id} className="border border-white/10 bg-panel p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-3">
                <Pill tone={closed ? "grey" : "green"}>{p.status.toUpperCase()}</Pill>
                <span className="text-[12px] text-faint">{p.proposer}</span>
                <span className="ml-auto text-[12px] text-faint">{p.closes}</span>
              </div>
              <h2 className="mt-4 font-display text-xl font-semibold leading-snug text-ivory">{p.title}</h2>
              <p className="mt-2.5 max-w-3xl text-[14px] leading-[1.8] text-muted">{p.summary}</p>
              {!showResults ? (
                <div className="mt-6">
                  <fieldset>
                    <legend className="font-display text-[10px] font-semibold tracking-[0.3em] text-gold">CAST YOUR BALLOT</legend>
                    <div className="mt-3.5 grid gap-2.5 sm:grid-cols-3">
                      {p.options.map((o) => (
                        <label key={o} className={`flex cursor-pointer items-center gap-3 border px-4 py-3.5 text-[13.5px] transition ${choices[p.id] === o ? "border-gold bg-gold/10 text-goldbright" : "border-white/12 text-muted hover:border-gold/40 hover:text-ivory"}`}>
                          <input type="radio" name={`proposal-${p.id}`} value={o} checked={choices[p.id] === o} onChange={() => setChoices((s) => ({ ...s, [p.id]: o }))} className="h-4 w-4 accent-[#c6a15b]" />{o}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  <GoldButton onClick={() => cast(p.id)} className="mt-5"><Vote className="h-4 w-4" /> CAST BALLOT</GoldButton>
                  <p className="mt-3 text-[11.5px] text-faint">Ballots are secret and counted under the Constitution. Submission activates with the voting backend.</p>
                </div>
              ) : (
                <div className="mt-6">
                  {castVote && <p className="mb-4 inline-flex items-center gap-2 border border-emerald-400/35 bg-emerald-400/[0.07] px-3.5 py-2 text-[12.5px] text-emerald-300"><CheckCircle2 className="h-4 w-4" /> Your ballot (local demonstration): <strong>{castVote}</strong></p>}
                  <p className="font-display text-[10px] font-semibold tracking-[0.3em] text-gold">{closed ? "FINAL RESULT — SAMPLE" : "INTERIM RESULT — SAMPLE"}</p>
                  <div className="mt-4 space-y-4">
                    {p.options.map((o, i) => (
                      <div key={o}>
                        <div className="flex justify-between text-[12.5px]"><span className={castVote === o ? "font-semibold text-goldbright" : "text-sand"}>{o}{castVote === o ? " — your vote" : ""}</span><span className="text-faint">{p.results[i]}%</span></div>
                        <div className="mt-1.5"><ProgressBar value={(p.results[i] / total) * 100} tone={castVote === o ? "gold" : "gold"} /></div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </MemberShell>
  );
}

/* ================= SUPPORT ================= */
export function SupportPage() {
  const [selected, setSelected] = useState(SAMPLE_TICKETS[0].id);
  const [reply, setReply] = useState("");
  const [newOpen, setNewOpen] = useState(false);
  const [nt, setNt] = useState({ subject: "", category: "Membership", message: "" });
  const [ntErr, setNtErr] = useState<Record<string, string>>({});
  const pending = usePending();
  const { push } = useToast();
  const ticket = SAMPLE_TICKETS.find((t) => t.id === selected) ?? SAMPLE_TICKETS[0];

  const submitTicket = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (nt.subject.trim().length < 6) errs.subject = "Give your ticket a clear subject (6+ characters).";
    if (nt.message.trim().length < 20) errs.message = "Describe your matter in at least 20 characters.";
    setNtErr(errs);
    if (Object.keys(errs).length) return;
    setNewOpen(false);
    push({ kind: "pending", title: "TICKET PREPARED — NOT SENT", body: "The support desk connects with the backend. Your ticket passed validation but has not been submitted or stored." });
  };

  return (
    <MemberShell title="Support" crumb="Members' Portal — Support Tickets">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3"><SampleTag>Sample Tickets</SampleTag><span className="text-[12px] text-faint">The Society office responds within two working days (placeholder standard).</span></div>
        <GoldButton onClick={() => setNewOpen(true)}><Plus className="h-4 w-4" /> NEW TICKET</GoldButton>
      </div>
      <div className="grid gap-6 xl:grid-cols-[380px_1fr]">
        <Panel title="Your Tickets" className="h-fit">
          <ul className="space-y-2.5">
            {SAMPLE_TICKETS.map((t) => (
              <li key={t.id}>
                <button onClick={() => setSelected(t.id)} aria-pressed={selected === t.id} className={`w-full border px-4 py-3.5 text-left transition ${selected === t.id ? "border-gold/55 bg-gold/[0.06]" : "border-white/10 hover:border-gold/35"}`}>
                  <span className="flex items-center justify-between gap-3">
                    <span className="truncate text-[13.5px] font-semibold text-ivory">{t.subject}</span>
                    <Pill tone={t.status === "Resolved" ? "green" : t.status === "Open" ? "gold" : "blue"}>{t.status.toUpperCase()}</Pill>
                  </span>
                  <span className="mt-1.5 block text-[11.5px] text-faint">{t.id} · {t.category} · Updated {t.updated}</span>
                </button>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title={`Conversation — ${ticket.id}`} action={<Pill tone={ticket.status === "Resolved" ? "green" : "gold"}>{ticket.status.toUpperCase()}</Pill>}>
          <h3 className="font-display text-[15px] font-semibold text-ivory">{ticket.subject}</h3>
          <p className="mt-1 text-[12px] text-faint">Category: {ticket.category} · Priority: {ticket.priority} · Opened: sample date</p>
          <div className="mt-6 space-y-5">
            {SAMPLE_TICKET_THREAD.map((m, i) => (
              <div key={i} className={`flex gap-3.5 ${m.from === "member" ? "flex-row-reverse" : ""}`}>
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border font-display text-[10px] font-bold ${m.from === "member" ? "border-gold/50 bg-gold/10 text-goldbright" : "border-white/15 bg-white/[0.04] text-sand"}`} aria-hidden>{m.from === "member" ? "AM" : "SO"}</span>
                <div className={`max-w-[85%] border px-4.5 py-3.5 ${m.from === "member" ? "border-gold/30 bg-gold/[0.05]" : "border-white/10 bg-black/25"}`} style={{ paddingLeft: 18, paddingRight: 18 }}>
                  <p className="text-[11px] tracking-wide text-faint">{m.author} · {m.time}</p>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-sand/90">{m.body}</p>
                </div>
              </div>
            ))}
          </div>
          <form className="mt-7 border-t border-gold/15 pt-5" onSubmit={(e) => { e.preventDefault(); if (reply.trim().length < 2) { push({ kind: "error", title: "EMPTY REPLY", body: "Write a reply before sending." }); return; } setReply(""); pending("Support reply"); }}>
            <Field label="Reply to the Society Office">
              <Textarea value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Write your reply…" maxLength={2000} />
            </Field>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-[11.5px] text-faint">{reply.length}/2000</span>
              <GoldButton type="submit"><Send className="h-4 w-4" /> SEND REPLY</GoldButton>
            </div>
          </form>
        </Panel>
      </div>

      <Modal open={newOpen} onClose={() => setNewOpen(false)} title="Raise a Support Ticket">
        <form onSubmit={submitTicket} noValidate className="space-y-5">
          <Field label="Subject" error={ntErr.subject}><Input value={nt.subject} onChange={(e) => setNt({ ...nt, subject: e.target.value })} placeholder="e.g. Membership card replacement" invalid={!!ntErr.subject} /></Field>
          <Field label="Category">
            <select value={nt.category} onChange={(e) => setNt({ ...nt, category: e.target.value })} className="w-full appearance-none border border-white/12 bg-[#0d0b09] px-4 py-3 text-[14px] text-ivory">
              {["Membership", "Payments", "Attendance Records", "Account & Security", "Ceremonies & Events", "Other"].map((c) => <option key={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Your Message" error={ntErr.message}><Textarea value={nt.message} onChange={(e) => setNt({ ...nt, message: e.target.value })} placeholder="Describe the matter plainly…" maxLength={2000} /></Field>
          <GoldButton type="submit" className="w-full">SUBMIT TICKET</GoldButton>
          <p className="text-center text-[11.5px] text-faint">Validated locally. Submission activates with backend integration.</p>
        </form>
      </Modal>
    </MemberShell>
  );
}

/* ================= NOTIFICATIONS ================= */
export function NotificationsPage() {
  const [items, setItems] = useState(SAMPLE_NOTIFICATIONS);
  const [filter, setFilter] = useState("All");
  const kinds = ["All", "Unread", ...Array.from(new Set(SAMPLE_NOTIFICATIONS.map((n) => n.kind)))];
  const list = items.filter((n) => filter === "All" ? true : filter === "Unread" ? n.unread : n.kind === filter);
  const unread = items.filter((n) => n.unread).length;
  return (
    <MemberShell title="Notification Centre" crumb="Members' Portal — Notifications">
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter notifications">
          {kinds.map((k) => (
            <button key={k} onClick={() => setFilter(k)} aria-pressed={filter === k} className={`border px-4 py-2 font-display text-[10px] font-semibold tracking-[0.2em] transition ${filter === k ? "border-gold bg-gold text-[#171106]" : "border-white/15 text-muted hover:border-gold/50 hover:text-goldbright"}`}>{k.toUpperCase()}{k === "Unread" && unread ? ` (${unread})` : ""}</button>
          ))}
        </div>
        <button onClick={() => setItems((p) => p.map((n) => ({ ...n, unread: false })))} className="ml-auto font-display text-[10.5px] font-bold tracking-[0.22em] text-gold hover:text-goldbright">MARK ALL AS READ</button>
      </div>
      <div className="space-y-3">
        {list.map((n) => (
          <article key={n.id} className={`flex gap-4 border p-5 transition ${n.unread ? "border-gold/40 bg-gold/[0.04]" : "border-white/10 bg-panel"}`}>
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center border ${n.unread ? "border-gold/50 bg-gold/10 text-gold" : "border-white/12 text-faint"}`}>
              {n.kind === "Payment" ? <CreditCard className="h-4.5 w-4.5" /> : n.kind === "Voting" ? <Vote className="h-4.5 w-4.5" /> : n.kind === "Meeting" ? <CalendarCheck className="h-4.5 w-4.5" /> : <Megaphone className="h-4.5 w-4.5" />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-2.5 text-[14px] font-semibold text-ivory">{n.title}{n.unread && <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-label="Unread" />}</p>
              <p className="mt-1 text-[13px] leading-relaxed text-muted">{n.body}</p>
              <p className="mt-1.5 text-[11px] tracking-wide text-faint">{n.kind} · {n.time} · Sample notification</p>
            </div>
            <button onClick={() => setItems((p) => p.map((x) => x.id === n.id ? { ...x, unread: !x.unread } : x))} className="h-fit shrink-0 font-display text-[9.5px] font-bold tracking-[0.2em] text-gold hover:text-goldbright">{n.unread ? "MARK READ" : "MARK UNREAD"}</button>
          </article>
        ))}
        {list.length === 0 && (
          <div className="border border-dashed border-gold/35 px-6 py-16 text-center">
            <Bell className="mx-auto h-8 w-8 text-gold/60" />
            <p className="mt-4 font-display text-[12px] tracking-[0.26em] text-ivory">NOTHING HERE</p>
            <p className="mx-auto mt-2 max-w-sm text-[13px] text-muted">No notifications match this filter. New notices from the Society will appear here.</p>
          </div>
        )}
      </div>
      <PendingNotice className="mt-6">In the live system, notifications are delivered in real time and by email according to your preferences in Settings. Read state here is local to this demonstration.</PendingNotice>
    </MemberShell>
  );
}

/* ================= SETTINGS ================= */
export function SettingsPage() {
  const [tab, setTab] = useState<"profile" | "security" | "preferences">("profile");
  const pending = usePending();
  const { push } = useToast();
  const [profile, setProfile] = useState({ name: "A. Member (Sample)", email: "member@example.velmont", phone: "+00 0000 0000 (sample)", city: "— (sample)" });
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [pwErr, setPwErr] = useState("");
  const [prefs, setPrefs] = useState({ announcements: true, meetings: true, ballots: true, payments: false, digest: false });
  const [twofa, setTwofa] = useState(true);

  const saveProfile = (e: FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) { push({ kind: "error", title: "INVALID EMAIL", body: "Enter a valid email address before saving." }); return; }
    pending("Profile update");
  };
  const changePw = (e: FormEvent) => {
    e.preventDefault();
    if (pw.next.length < 12) { setPwErr("New password must be at least 12 characters."); return; }
    if (pw.next !== pw.confirm) { setPwErr("New passwords do not match."); return; }
    setPwErr("");
    setPw({ current: "", next: "", confirm: "" });
    pending("Password change");
  };

  const tabs = [["profile", "Profile"], ["security", "Security"], ["preferences", "Preferences"]] as const;
  return (
    <MemberShell title="Account Settings" crumb="Members' Portal — Settings">
      <div className="mb-6 flex gap-px border border-white/12 bg-white/12 w-fit max-w-full overflow-x-auto no-scrollbar" role="tablist" aria-label="Settings sections">
        {tabs.map(([k, label]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`whitespace-nowrap px-6 py-3 font-display text-[11px] font-semibold tracking-[0.22em] transition ${tab === k ? "bg-gold text-[#171106]" : "bg-[#0d0b09] text-muted hover:text-ivory"}`}>{label.toUpperCase()}</button>
        ))}
      </div>

      {tab === "profile" && (
        <form onSubmit={saveProfile} className="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
          <Panel title="Profile Information">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Full Name"><Input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} /></Field>
              <Field label="Email Address"><Input type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} /></Field>
              <Field label="Telephone"><Input value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} /></Field>
              <Field label="City of Residence"><Input value={profile.city} onChange={(e) => setProfile({ ...profile, city: e.target.value })} /></Field>
            </div>
            <div className="mt-6 flex items-center gap-4 border-t border-gold/15 pt-5">
              <span className="flex h-14 w-14 items-center justify-center rounded-full border border-gold/45 bg-gold/[0.07] font-display text-sm font-bold text-goldbright" aria-hidden>AM</span>
              <div>
                <p className="font-display text-[11px] font-semibold tracking-[0.22em] text-ivory">PROFILE PHOTOGRAPH</p>
                <button type="button" onClick={() => pending("Photograph upload")} className="mt-1 text-[12px] font-semibold text-gold hover:text-goldbright">Upload a new photograph →</button>
              </div>
            </div>
            <GoldButton type="submit" className="mt-7">SAVE CHANGES</GoldButton>
          </Panel>
          <Panel title="Membership Particulars" className="h-fit">
            <dl className="divide-y divide-white/6">
              {[["Membership ID", "VLM-0000-SAMPLE"], ["Current Rank", "Knight (III)"], ["Standing", "Good standing (sample)"], ["Member Since", "— (sample)"]].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-6 py-3.5"><dt className="font-display text-[10px] font-semibold tracking-[0.24em] text-faint">{k.toUpperCase()}</dt><dd className="text-right text-[13px] text-sand">{v}</dd></div>
              ))}
            </dl>
            <p className="mt-4 text-[12px] leading-relaxed text-faint">Rank, standing and membership ID are maintained by the Registrar and cannot be edited here. Errors should be raised through <Link to="/support" className="text-goldbright underline underline-offset-2">Support</Link>.</p>
          </Panel>
        </form>
      )}

      {tab === "security" && (
        <div className="grid gap-6 xl:grid-cols-2">
          <Panel title="Change Password">
            <form onSubmit={changePw} noValidate className="space-y-5">
              <Field label="Current Password"><Input type="password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} autoComplete="current-password" /></Field>
              <Field label="New Password" hint="At least 12 characters. A passphrase of four words is stronger than a short complex string."><Input type="password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} autoComplete="new-password" /></Field>
              <Field label="Confirm New Password"><Input type="password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} autoComplete="new-password" /></Field>
              {pwErr && <p className="text-[12px] font-medium text-red-400">{pwErr}</p>}
              <GoldButton type="submit">UPDATE PASSWORD</GoldButton>
            </form>
          </Panel>
          <div className="space-y-6">
            <Panel title="Two-Factor Authentication">
              <div className="flex items-start justify-between gap-5">
                <div>
                  <p className="text-[13.5px] font-semibold text-ivory">Authenticator app {twofa ? <span className="text-emerald-300">— Enabled (sample)</span> : <span className="text-faint">— Off</span>}</p>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">A second factor is required for all Knight and Grandmaster accounts under the Society's security standard. [Placeholder policy]</p>
                </div>
                <Toggle checked={twofa} onChange={(v) => { setTwofa(v); pending(v ? "Two-factor enrolment" : "Two-factor removal"); }} label="Toggle two-factor authentication" />
              </div>
              <button onClick={() => pending("Authenticator re-enrolment")} className="mt-4 font-display text-[10.5px] font-bold tracking-[0.22em] text-gold hover:text-goldbright">RE-ENROL AUTHENTICATOR →</button>
            </Panel>
            <Panel title="Passkeys & Devices">
              <div className="flex items-start justify-between gap-5">
                <div>
                  <p className="flex items-center gap-2 text-[13.5px] font-semibold text-ivory"><Fingerprint className="h-4.5 w-4.5 text-gold" /> Passkeys</p>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">No passkeys enrolled (sample). Enrol this device for passwordless sign-in via WebAuthn when accounts are live.</p>
                </div>
                <OutlineButton onClick={() => pending("Passkey enrolment")} className="!px-4 !py-2.5 !text-[10px]">ENROL</OutlineButton>
              </div>
              <div className="mt-5 border-t border-gold/15 pt-4">
                <p className="font-display text-[10px] font-semibold tracking-[0.26em] text-muted">ACTIVE SESSIONS — SAMPLE</p>
                <p className="mt-2.5 flex items-center justify-between text-[12.5px] text-muted"><span>This device · [Browser placeholder]</span><Pill tone="green">CURRENT</Pill></p>
                <button onClick={() => pending("Session revocation")} className="mt-3.5 font-display text-[10.5px] font-bold tracking-[0.22em] text-red-300 hover:text-red-200">SIGN OUT ALL OTHER DEVICES →</button>
              </div>
            </Panel>
          </div>
          <PendingNotice className="xl:col-span-2">Security controls take effect only when enforced server-side (Supabase Auth, WebAuthn). These switches demonstrate the intended interface; on their own they provide no protection.</PendingNotice>
        </div>
      )}

      {tab === "preferences" && (
        <Panel title="Notification Preferences">
          <ul className="divide-y divide-white/6">
            {([
              ["announcements", "Society announcements", "New notices from the Secretariat and Grand Council."],
              ["meetings", "Meeting reminders", "Reminders before assemblies, dinners and councils."],
              ["ballots", "Ballots & voting", "Notice when a ballot opens, and when results are ratified."],
              ["payments", "Payment receipts & invoices", "Receipts, invoices and subscription reminders."],
              ["digest", "Monthly digest", "A single monthly summary instead of individual notices."],
            ] as const).map(([k, t, d]) => (
              <li key={k} className="flex items-center justify-between gap-6 py-4.5" style={{ paddingTop: 18, paddingBottom: 18 }}>
                <div><p className="text-[14px] font-semibold text-ivory">{t}</p><p className="mt-0.5 text-[12.5px] text-muted">{d}</p></div>
                <Toggle checked={prefs[k]} onChange={(v) => setPrefs((p) => ({ ...p, [k]: v }))} label={t} />
              </li>
            ))}
          </ul>
          <GoldButton onClick={() => pending("Preference save")} className="mt-6">SAVE PREFERENCES</GoldButton>
          <p className="mt-3.5 text-[11.5px] text-faint">Preferences apply instantly in this demonstration only; they persist once accounts are connected.</p>
        </Panel>
      )}
    </MemberShell>
  );
}

/* ================= HELP CENTRE ================= */
export function HelpPage() {
  const [open, setOpen] = useState<number | null>(0);
  const [q, setQ] = useState("");
  const list = FAQS.filter((f) => (f.q + f.a).toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="min-h-screen bg-ink">
      <MemberShell title="FAQ & Help Centre" crumb="Velmont Society — Help Centre">
        <div className="mx-auto max-w-3xl">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-faint" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search the help centre…" aria-label="Search frequently asked questions" className="w-full border border-white/12 bg-[#0d0b09] py-3.5 pl-11 pr-4 text-[14px] text-ivory placeholder:text-faint" />
          </div>
          <div className="mt-8 border-t border-gold/20">
            {list.map((f, i) => {
              const isOpen = open === i;
              return (
                <div key={f.q} className="border-b border-gold/20">
                  <button className="flex w-full items-center justify-between gap-5 py-5 text-left" onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen}>
                    <span className="font-display text-[15px] font-semibold tracking-[0.04em] text-ivory">{f.q}</span>
                    <ChevronDown className={`h-5 w-5 shrink-0 text-gold transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
                  </button>
                  {isOpen && <p className="anim-fade pb-6 pr-10 text-[14px] leading-[1.85] text-muted">{f.a}</p>}
                </div>
              );
            })}
            {list.length === 0 && <p className="py-12 text-center text-[13.5px] text-muted">No answers match your search. Please contact the Society office below.</p>}
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            <Link to="/support" className="group border border-gold/30 bg-panel p-6 transition hover:border-gold/55">
              <LifeBuoy className="h-6 w-6 text-gold" />
              <p className="mt-3.5 font-display text-[13px] font-semibold tracking-[0.2em] text-ivory group-hover:text-goldbright">MEMBER SUPPORT</p>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">Signed-in members: raise a ticket with the Society office.</p>
              <span className="mt-3 inline-flex items-center gap-2 font-display text-[10px] font-bold tracking-[0.22em] text-gold">OPEN SUPPORT <ArrowRight className="h-3.5 w-3.5" /></span>
            </Link>
            <Link to="/contact" className="group border border-white/10 bg-panel p-6 transition hover:border-gold/45">
              <Megaphone className="h-6 w-6 text-gold" />
              <p className="mt-3.5 font-display text-[13px] font-semibold tracking-[0.2em] text-ivory group-hover:text-goldbright">CONTACT THE SECRETARIAT</p>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">General and candidate enquiries via the public contact page.</p>
              <span className="mt-3 inline-flex items-center gap-2 font-display text-[10px] font-bold tracking-[0.22em] text-gold">WRITE TO US <ArrowRight className="h-3.5 w-3.5" /></span>
            </Link>
          </div>
          <PendingNotice className="mt-8">Help content marked [Placeholder] awaits official wording. Account-specific help requires a signed-in member account once the backend is connected.</PendingNotice>
        </div>
      </MemberShell>
    </div>
  );
}

