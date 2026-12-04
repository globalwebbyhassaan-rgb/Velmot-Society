import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowLeft, Bell, CalendarCheck, ChevronDown, CreditCard, Download, Fingerprint, LifeBuoy,
  Lock, Megaphone, Plus, Search, Send, ShieldCheck, Vote,
} from "lucide-react";
import { MemberShell, PublicLayout } from "../components/Layout";
import {
  EmptyState, Panel, Modal, PendingNotice, GoldButton, OutlineButton,
  Field, Input, Textarea, Toggle, usePending, useToast,
} from "../lib/ui";
import { useAuth } from "../lib/auth";
import { useProfile, RANK_LABEL, ROLE_LABEL } from "../lib/useProfile";
import { supabase, describeDbError } from "../lib/supabase";
import { Link } from "../lib/router";
import { FAQS } from "../lib/data";

/* ================= ATTENDANCE ================= */
export function AttendancePage() {
  return (
    <MemberShell title="Attendance" crumb="Members' Portal — Attendance Records">
      <Panel title="Your Attendance Record">
        <EmptyState
          icon={<CalendarCheck className="h-6 w-6" />}
          title="No attendance recorded yet"
          body="Attendance is marked by the Marshal at each assembly. Your record, including any apologies you have lodged, will appear here after the first meeting."
        />
      </Panel>
      <PendingNotice className="mt-6">The attendance register is opened by the Marshal at each assembly. If you believe a record is incorrect, raise it through Support — corrections are made only against the signed register.</PendingNotice>
    </MemberShell>
  );
}

/* ================= PAYMENTS ================= */
export function PaymentsPage() {
  return (
    <MemberShell title="Payments" crumb="Members' Portal — Payment History">
      <Panel title="Invoices & Payments">
        <EmptyState
          icon={<CreditCard className="h-6 w-6" />}
          title="No invoices issued"
          body="When the Treasurer raises a subscription or levy against your membership, it appears here with its due date. Every payment produces a receipt you may download."
        />
      </Panel>
      <PendingNotice className="mt-6">Payments are processed through the Society's payment gateway and recorded by the Treasurer. No payment can be taken until the gateway is connected and an invoice is issued to you.</PendingNotice>
    </MemberShell>
  );
}

/* ================= CHECKOUT ================= */
export function CheckoutPage() {
  return (
    <MemberShell title="Checkout" crumb="Members' Portal — Payments — Checkout">
      <Link to="/payments" className="inline-flex items-center gap-2 text-[12px] font-semibold tracking-[0.12em] text-faint transition hover:text-goldbright"><ArrowLeft className="h-4 w-4" /> BACK TO PAYMENTS</Link>
      <Panel title="Payment" className="mt-6">
        <EmptyState
          icon={<CreditCard className="h-6 w-6" />}
          title="No invoice is currently due"
          body="Checkout opens from an outstanding invoice. Once the Treasurer issues one against your membership, you can settle it here securely."
          action={<Link to="/payments" className="inline-flex items-center gap-2 border border-gold/50 px-5 py-2.5 font-display text-[10.5px] font-semibold tracking-[0.22em] text-goldbright transition hover:bg-gold/10">RETURN TO PAYMENTS</Link>}
        />
      </Panel>
    </MemberShell>
  );
}

/* ================= RECEIPT ================= */
export function ReceiptPage() {
  return (
    <MemberShell title="Payment Receipt" crumb="Members' Portal — Payments — Receipt">
      <Panel title="Receipt">
        <EmptyState
          icon={<Download className="h-6 w-6" />}
          title="No receipt available"
          body="A receipt is issued for every payment and remains available here for your records."
          action={<Link to="/payments" className="inline-flex items-center gap-2 border border-gold/50 px-5 py-2.5 font-display text-[10.5px] font-semibold tracking-[0.22em] text-goldbright transition hover:bg-gold/10">VIEW PAYMENTS</Link>}
        />
      </Panel>
    </MemberShell>
  );
}

/* ================= MEMBER ANNOUNCEMENTS ================= */
export function MemberAnnouncements() {
  return (
    <MemberShell title="Announcements" crumb="Members' Portal — Announcements">
      <Panel title="Notices to Members">
        <EmptyState
          icon={<Megaphone className="h-6 w-6" />}
          title="No announcements"
          body="Official notices of the Society — assemblies, ceremonies, ballots and matters of record — are published here for members."
        />
      </Panel>
    </MemberShell>
  );
}

/* ================= VOTING ================= */
export function VotingPage() {
  return (
    <MemberShell title="Voting & Ballots" crumb="Members' Portal — Society Ballots">
      <Panel title="Current Ballots">
        <EmptyState
          icon={<Vote className="h-6 w-6" />}
          title="No ballots are open"
          body="When the Grand Council calls a ballot, eligible members may cast one secret vote here. Results are counted and certified in accordance with the Constitution."
        />
      </Panel>
    </MemberShell>
  );
}

/* ================= SUPPORT ================= */
export function SupportPage() {
  const [newOpen, setNewOpen] = useState(false);
  const [nt, setNt] = useState({ subject: "", category: "Membership", message: "" });
  const [ntErr, setNtErr] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const { user } = useAuth();
  const { profile } = useProfile();
  const { push } = useToast();

  const submitTicket = async (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (nt.subject.trim().length < 6) errs.subject = "Give your ticket a clear subject (6+ characters).";
    if (nt.message.trim().length < 20) errs.message = "Describe your matter in at least 20 characters.";
    setNtErr(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      const { error } = await supabase!.from("form_submissions").insert({
        name: profile?.full_name || user?.email || "Member",
        message: `Support ticket — ${nt.category}: ${nt.subject}\n\n${nt.message}`,
      });
      if (error) {
        push({
          kind: "error",
          title: error.code === "23505" ? "DUPLICATE SUBMISSION" : "COULD NOT FILE TICKET",
          body: error.code === "23505"
            ? "You have already submitted this exact ticket. The Society office has it in hand."
            : describeDbError(error.message),
        });
      } else {
        push({ kind: "success", title: "TICKET FILED", body: "Your ticket has been recorded with the Society office. You will receive a reply through this desk." });
        setNewOpen(false);
        setNt({ subject: "", category: "Membership", message: "" });
      }
    } catch {
      push({ kind: "error", title: "CONNECTION FAILED", body: "The Society's records system could not be reached. Please try again shortly." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <MemberShell title="Support" crumb="Members' Portal — Support Tickets">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[12.5px] text-faint">The Society office responds to every ticket in order of receipt.</p>
        <GoldButton onClick={() => setNewOpen(true)}><Plus className="h-4 w-4" /> NEW TICKET</GoldButton>
      </div>
      <Panel title="Your Tickets">
        <EmptyState
          icon={<LifeBuoy className="h-6 w-6" />}
          title="No tickets raised"
          body="Raise a ticket for membership, payments, records or ceremonies matters. Your correspondence with the office is kept here."
          action={<GoldButton onClick={() => setNewOpen(true)}><Plus className="h-4 w-4" /> RAISE A TICKET</GoldButton>}
        />
      </Panel>

      <Panel title="Ticket Conversation" className="mt-6">
        <EmptyState
          icon={<Send className="h-6 w-6" />}
          title="No conversation yet"
          body="When you raise a ticket, the full conversation with the Society office appears here."
        />
      </Panel>

      <PendingNotice className="mt-6">Support tickets are recorded in the Society's register. Reply threading and status updates arrive with the office console connection.</PendingNotice>

      <Modal open={newOpen} onClose={() => setNewOpen(false)} title="Raise a Support Ticket">
        <form onSubmit={submitTicket} noValidate className="space-y-5">
          <Field label="Subject" error={ntErr.subject}><Input value={nt.subject} onChange={(e) => setNt({ ...nt, subject: e.target.value })} placeholder="e.g. Membership card replacement" invalid={!!ntErr.subject} /></Field>
          <Field label="Category">
            <select value={nt.category} onChange={(e) => setNt({ ...nt, category: e.target.value })} className="w-full appearance-none border border-white/12 bg-[#0d0b09] px-4 py-3 text-[14px] text-ivory">
              {["Membership", "Payments", "Attendance Records", "Account & Security", "Ceremonies & Events", "Other"].map((c) => <option key={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Your Message" error={ntErr.message}><Textarea value={nt.message} onChange={(e) => setNt({ ...nt, message: e.target.value })} placeholder="Describe the matter plainly…" maxLength={2000} /></Field>
          <GoldButton type="submit" loading={busy} className="w-full">{busy ? "FILING TICKET…" : "SUBMIT TICKET"}</GoldButton>
          <p className="text-center text-[11.5px] text-faint">Your ticket is recorded against your membership account.</p>
        </form>
      </Modal>
    </MemberShell>
  );
}

/* ================= NOTIFICATIONS ================= */
export function NotificationsPage() {
  return (
    <MemberShell title="Notification Centre" crumb="Members' Portal — Notifications">
      <Panel title="Your Notifications">
        <EmptyState
          icon={<Bell className="h-6 w-6" />}
          title="Nothing to report"
          body="Announcements, meeting reminders, ballot notices and receipts will appear here as they are issued to you."
        />
      </Panel>
      <div className="mt-6">
        <Link to="/settings" className="inline-flex items-center gap-2 border border-gold/50 px-5 py-2.5 font-display text-[10.5px] font-semibold tracking-[0.22em] text-goldbright transition hover:bg-gold/10">MANAGE NOTIFICATION PREFERENCES</Link>
      </div>
    </MemberShell>
  );
}

/* ================= SETTINGS (real saves) ================= */
export function SettingsPage() {
  const [tab, setTab] = useState<"profile" | "security" | "preferences">("profile");
  const { user, role } = useAuth();
  const { profile } = useProfile();
  const { push } = useToast();
  const pending = usePending();

  const [fullName, setFullName] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [pw, setPw] = useState({ next: "", confirm: "" });
  const [pwErr, setPwErr] = useState("");
  const [savingPw, setSavingPw] = useState(false);
  const [prefs, setPrefs] = useState({ announcements: true, meetings: true, ballots: true, payments: true, digest: false });

  useEffect(() => { setFullName(profile?.full_name ?? ""); }, [profile]);

  const saveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) { push({ kind: "error", title: "NAME REQUIRED", body: "Enter the name that appears on the Society roll." }); return; }
    setSavingProfile(true);
    try {
      const { error } = await supabase!.from("profiles").update({ full_name: fullName.trim() }).eq("id", user!.id);
      push(error
        ? { kind: "error", title: "COULD NOT SAVE", body: describeDbError(error.message) }
        : { kind: "success", title: "PROFILE UPDATED", body: "Your details have been saved to the Society's register." });
    } catch {
      push({ kind: "error", title: "CONNECTION FAILED", body: "The register could not be reached. Please try again." });
    } finally {
      setSavingProfile(false);
    }
  };

  const changePw = async (e: FormEvent) => {
    e.preventDefault();
    if (pw.next.length < 12) { setPwErr("New password must be at least 12 characters."); return; }
    if (pw.next !== pw.confirm) { setPwErr("New passwords do not match."); return; }
    setPwErr("");
    setSavingPw(true);
    try {
      const { error } = await supabase!.auth.updateUser({ password: pw.next });
      if (error) {
        push({ kind: "error", title: "COULD NOT UPDATE PASSWORD", body: error.message });
      } else {
        push({ kind: "success", title: "PASSWORD UPDATED", body: "Your password has been changed. Use it at your next sign-in." });
        setPw({ next: "", confirm: "" });
      }
    } catch {
      push({ kind: "error", title: "CONNECTION FAILED", body: "The authentication service could not be reached." });
    } finally {
      setSavingPw(false);
    }
  };

  const tabs = [["profile", "Profile"], ["security", "Security"], ["preferences", "Preferences"]] as const;
  return (
    <MemberShell title="Account Settings" crumb="Members' Portal — Settings">
      <div className="mb-6 flex w-fit max-w-full gap-px overflow-x-auto border border-white/12 bg-white/12 no-scrollbar" role="tablist" aria-label="Settings sections">
        {tabs.map(([k, label]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`whitespace-nowrap px-6 py-3 font-display text-[11px] font-semibold tracking-[0.22em] transition ${tab === k ? "bg-gold text-[#171106]" : "bg-[#0d0b09] text-muted hover:text-ivory"}`}>{label.toUpperCase()}</button>
        ))}
      </div>

      {tab === "profile" && (
        <form onSubmit={saveProfile} className="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
          <Panel title="Profile Information">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Full Name"><Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Name on the Society roll" /></Field>
              <Field label="Email Address"><Input value={user?.email ?? ""} readOnly className="text-faint" /></Field>
            </div>
            <GoldButton type="submit" loading={savingProfile} className="mt-7">{savingProfile ? "SAVING…" : "SAVE CHANGES"}</GoldButton>
          </Panel>
          <Panel title="Membership Particulars" className="h-fit">
            <dl className="divide-y divide-white/6">
              {[["Membership ID", profile?.membership_id || "Pending assignment"], ["Rank", RANK_LABEL[profile?.rank ?? "aspirant"]], ["Role", ROLE_LABEL[(role ?? "member") as "member"]]].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-6 py-3.5"><dt className="font-display text-[10px] font-semibold tracking-[0.24em] text-faint">{k.toUpperCase()}</dt><dd className="text-right text-[13px] text-sand">{v}</dd></div>
              ))}
            </dl>
            <p className="mt-4 text-[12px] leading-relaxed text-faint">Rank, role and membership ID are maintained by the Society's officers and cannot be edited here.</p>
          </Panel>
        </form>
      )}

      {tab === "security" && (
        <div className="grid gap-6 xl:grid-cols-2">
          <Panel title="Change Password">
            <form onSubmit={changePw} noValidate className="space-y-5">
              <Field label="New Password" hint="At least 12 characters. A passphrase of four words is stronger than a short complex string."><Input type="password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} autoComplete="new-password" /></Field>
              <Field label="Confirm New Password"><Input type="password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} autoComplete="new-password" /></Field>
              {pwErr && <p className="text-[12px] font-medium text-red-400">{pwErr}</p>}
              <GoldButton type="submit" loading={savingPw} disabled={savingPw}>{savingPw ? "UPDATING…" : "UPDATE PASSWORD"}</GoldButton>
            </form>
          </Panel>
          <div className="space-y-6">
            <Panel title="Two-Factor Authentication">
              <div className="flex items-start justify-between gap-5">
                <div>
                  <p className="flex items-center gap-2 text-[13.5px] font-semibold text-ivory"><ShieldCheck className="h-4.5 w-4.5 text-gold" /> Authenticator app</p>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">Adds a second proof of identity to every sign-in.</p>
                </div>
                <OutlineButton onClick={() => pending("Two-factor enrolment")} className="!px-4 !py-2.5 !text-[10px]">ENROL</OutlineButton>
              </div>
            </Panel>
            <Panel title="Passkeys">
              <div className="flex items-start justify-between gap-5">
                <div>
                  <p className="flex items-center gap-2 text-[13.5px] font-semibold text-ivory"><Fingerprint className="h-4.5 w-4.5 text-gold" /> Passwordless sign-in</p>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">Enrol this device for sign-in by fingerprint, face or device PIN.</p>
                </div>
                <OutlineButton onClick={() => pending("Passkey enrolment")} className="!px-4 !py-2.5 !text-[10px]">ENROL</OutlineButton>
              </div>
              <div className="mt-5 border-t border-gold/15 pt-4">
                <p className="flex items-center gap-2 text-[12.5px] text-muted"><Lock className="h-4 w-4 text-gold" /> Sign-in security is enforced server-side by the Society's authentication service.</p>
              </div>
            </Panel>
          </div>
        </div>
      )}

      {tab === "preferences" && (
        <Panel title="Notification Preferences">
          <ul className="divide-y divide-white/6">
            {([
              ["announcements", "Society announcements", "New notices from the Secretariat and Grand Council."],
              ["meetings", "Meeting reminders", "Reminders before assemblies, dinners and councils."],
              ["ballots", "Ballots & voting", "Notice when a ballot opens, and when results are certified."],
              ["payments", "Invoices & receipts", "Invoices, payment reminders and receipts."],
              ["digest", "Monthly digest", "A single monthly summary instead of individual notices."],
            ] as const).map(([k, t, d]) => (
              <li key={k} className="flex items-center justify-between gap-6 py-4" >
                <div><p className="text-[14px] font-semibold text-ivory">{t}</p><p className="mt-0.5 text-[12.5px] text-muted">{d}</p></div>
                <Toggle checked={prefs[k]} onChange={(v) => setPrefs((p) => ({ ...p, [k]: v }))} label={t} />
              </li>
            ))}
          </ul>
          <GoldButton onClick={() => pending("Notification preferences")} className="mt-6">SAVE PREFERENCES</GoldButton>
        </Panel>
      )}
    </MemberShell>
  );
}

/* ================= HELP CENTRE (public) ================= */
export function HelpPage() {
  const [open, setOpen] = useState<number | null>(0);
  const [q, setQ] = useState("");
  const list = FAQS.filter((f) => (f.q + f.a).toLowerCase().includes(q.toLowerCase()));
  return (
    <PublicLayout>
      <section className="dark-grain bg-ink pb-20 pt-36 sm:pt-44">
        <div className="mx-auto max-w-3xl px-5 lg:px-8">
          <p className="font-display text-[11px] font-semibold tracking-[0.42em] text-gold">HELP CENTRE</p>
          <h1 className="mt-4 font-display text-4xl font-semibold leading-tight text-ivory sm:text-5xl">Questions &amp; Answers</h1>
          <div className="relative mt-9">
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
            {list.length === 0 && <p className="py-12 text-center text-[13.5px] text-muted">No answers match your search. Please contact the Society office.</p>}
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            <Link to="/support" className="group border border-gold/30 bg-panel p-6 transition hover:border-gold/55">
              <LifeBuoy className="h-6 w-6 text-gold" />
              <p className="mt-3.5 font-display text-[13px] font-semibold tracking-[0.2em] text-ivory group-hover:text-goldbright">MEMBER SUPPORT</p>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">Signed-in members: raise a ticket with the Society office.</p>
            </Link>
            <Link to="/contact" className="group border border-white/10 bg-panel p-6 transition hover:border-gold/45">
              <Megaphone className="h-6 w-6 text-gold" />
              <p className="mt-3.5 font-display text-[13px] font-semibold tracking-[0.2em] text-ivory group-hover:text-goldbright">CONTACT THE SECRETARIAT</p>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">General and candidate enquiries via the contact page.</p>
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
