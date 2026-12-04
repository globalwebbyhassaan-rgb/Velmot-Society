import { useEffect, useState, type FormEvent } from "react";
import { AlertTriangle, Award, CalendarDays, CheckCircle2, ChevronDown, Download, Loader2, LogOut, Mail, MapPin, Phone, Search, ShieldCheck } from "lucide-react";
import { PageHero, PublicLayout } from "../components/Layout";
import { Emblem } from "../components/Emblem";
import { Reveal, SectionTag, Placeholder, GoldButton, Field, Input, Textarea, Modal, PendingNotice, useToast } from "../lib/ui";
import { useAuth } from "../lib/auth";
import { apiForms } from "../lib/api/supabase";
import { Link } from "../lib/router";
import { IMAGES, ANNOUNCEMENTS, GALLERY, CONSTITUTION_ARTICLES, CODE_OF_CONDUCT } from "../lib/data";

/* ================= HALL OF HONOUR ================= */
const HONOUR_CATEGORIES = [
  { title: "The Velmont Cross", desc: "The highest distinction of the Society, conferred for service of an exceptional and enduring nature. [Placeholder — citation criteria to be confirmed.]" },
  { title: "Commendation for Service", desc: "Conferred upon members whose sustained service has materially strengthened the Society. [Placeholder — criteria to be confirmed.]" },
  { title: "The Founder's Medal", desc: "Reserved for distinction in preserving the traditions, archives and ceremonial life of the Society. [Placeholder — criteria to be confirmed.]" },
  { title: "Long & Faithful Service", desc: "Recognising decades of unbroken standing, attendance and conduct. [Placeholder — qualifying service to be confirmed.]" },
];

export function HallOfHonour() {
  return (
    <PublicLayout>
      <PageHero tag="Hall of Honour" title="The Hall of Honour" intro="Here the Society records its highest distinctions and the members who earned them. A name is engraved only when the honour is beyond dispute." image={IMAGES.honour} />
      <section className="bg-ink">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:py-20 lg:px-8">
          <Placeholder label="No honours have been published yet. Recipients, citations and dates will appear here — and only here — following ratification by the Grand Council. No recipient names are shown speculatively." />
          <div className="relative mt-14 overflow-hidden border border-gold/25">
            <img src={IMAGES.honour} alt="Engraved brass plaques upon the marble wall of the Hall of Honour" className="h-[340px] w-full object-cover sm:h-[420px]" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/30" aria-hidden />
            <div className="absolute inset-x-0 bottom-0 px-6 pb-7 text-center">
              <p className="font-accent text-xl italic text-goldpale">“Honour is earned — and here, remembered.”</p>
              <p className="mt-2 font-display text-[10px] tracking-[0.34em] text-gold">THE INSCRIPTION ABOVE THE HALL — PLACEHOLDER TEXT</p>
            </div>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-2">
            {HONOUR_CATEGORIES.map((c, i) => (
              <Reveal key={c.title} delay={(i % 2) as 0 | 1} className="h-full">
                <article className="h-full border border-white/10 bg-panel p-8">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-gold/45 bg-gold/[0.07]"><Award className="h-5 w-5 text-gold" /></span>
                  <h3 className="mt-5 font-display text-[17px] font-semibold tracking-[0.12em] text-goldbright">{c.title.toUpperCase()}</h3>
                  <p className="mt-3 text-[14px] leading-relaxed text-muted">{c.desc}</p>
                  <div className="mt-6 border-t border-gold/15 pt-5">
                    <p className="font-display text-[10px] tracking-[0.3em] text-faint">RECIPIENTS</p>
                    <p className="mt-2 font-accent text-[16px] italic text-muted">To be published upon official ratification.</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>

          <Reveal>
            <div className="mt-14 border border-dashed border-gold/40 bg-gold/[0.03] px-8 py-10 text-center">
              <Emblem className="mx-auto h-14 w-14 opacity-90" />
              <h3 className="mt-5 font-display text-lg font-semibold tracking-[0.16em] text-ivory">THE ROLL OF HONOUR</h3>
              <p className="mx-auto mt-3 max-w-xl text-[14px] leading-relaxed text-muted">The roll itself — recipient, distinction, citation and year — will be engraved on this page as a permanent public record once the first honours are ratified.</p>
              <div className="mx-auto mt-7 grid max-w-3xl gap-px border border-gold/20 bg-gold/20 text-left sm:grid-cols-3">
                {["RECIPIENT", "DISTINCTION & CITATION", "YEAR"].map((h) => (
                  <p key={h} className="bg-[#0d0b08] px-4 py-3 font-display text-[9.5px] font-semibold tracking-[0.28em] text-gold">{h}</p>
                ))}
                {[0, 1, 2].map((i) => (
                  <p key={i} className="bg-panel px-4 py-4 font-accent text-[15px] italic text-faint">Awaiting ratification</p>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </PublicLayout>
  );
}

/* ================= HISTORY ================= */
const ERAS = [
  { era: "The Founding", period: "Period to be confirmed", text: "The founding of the Society — its first assembly, founding members and original charter — will be chronicled here from the Society's archives. No founding narrative is published until verified against the record. [Placeholder]" },
  { era: "The Charter & Constitution", period: "Period to be confirmed", text: "The adoption of the Constitution, the establishment of the four ranks and the striking of the first insignia will be documented in this chapter. [Placeholder]" },
  { era: "The Hall & Its Traditions", period: "Period to be confirmed", text: "The acquisition of the Society's hall, the institution of its ceremonies and the keeping of its library and archives. [Placeholder]" },
  { era: "The Society Today", period: "Present", text: "The modern Society: its assemblies, charitable obligations and the continuing formation of Aspirants, Squires and Knights under the same standard set at its founding. [Placeholder — official account to be published.]" },
];

export function History() {
  return (
    <PublicLayout>
      <PageHero tag="Society History" title="The Chronicle of the Society" intro="An institution that trades in honour must keep its own record honestly. This chronicle will be written from the archives — and from nothing else." image={IMAGES.history} />
      <section className="paper-grain bg-ivory text-[#211a0e]">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:py-24 lg:px-8">
          <div className="grid gap-14 lg:grid-cols-[1fr_380px] lg:gap-20">
            <div>
              <Reveal>
                <SectionTag light>From the Archives</SectionTag>
                <h2 className="mt-5 font-display text-3xl font-semibold leading-tight sm:text-4xl">Written from the Record,<br />or Not at All</h2>
                <p className="mt-6 text-[15.5px] leading-[1.9] text-[#4a3f28]">The Velmont Society declines to publish a decorative history. When this chronicle appears, every date in it will be traceable to a minute book, a charter, a letter or a ledger in the Society's keeping. Until the Archivist's work is ratified, the chapters below stand as the structure of the history to come — honestly labelled, and deliberately empty of invention.</p>
              </Reveal>
              <div className="relative mt-14 border-l border-[#c9b98d] pl-8 sm:pl-12">
                {ERAS.map((e, i) => (
                  <Reveal key={e.era} delay={(i % 2) as 0 | 1}>
                    <article className="relative pb-12 last:pb-0">
                      <span className="absolute -left-[37px] top-1 flex h-4 w-4 rotate-45 items-center justify-center border border-golddeep bg-ivory sm:-left-[53px]" aria-hidden><span className="h-1.5 w-1.5 bg-golddeep" /></span>
                      <p className="font-display text-[10px] font-semibold tracking-[0.34em] text-golddeep">{e.period.toUpperCase()}</p>
                      <h3 className="mt-2 font-display text-[22px] font-semibold">{e.era}</h3>
                      <p className="mt-3 max-w-2xl text-[14.5px] leading-[1.85] text-[#5c4d2c]">{e.text}</p>
                    </article>
                  </Reveal>
                ))}
              </div>
            </div>
            <Reveal delay={1}>
              <aside className="space-y-6 lg:sticky lg:top-32">
                <figure>
                  <img src={IMAGES.history} alt="Antique ledgers, sealing wax and a fountain pen from the Society archives" className="aspect-[4/3] w-full object-cover shadow-[0_24px_45px_rgba(60,45,10,0.3)]" />
                  <figcaption className="mt-3 text-[11px] tracking-[0.22em] text-[#7c6c42]">ARTEFACTS OF THE ARCHIVE — PLACEHOLDER PHOTOGRAPH</figcaption>
                </figure>
                <div className="border border-[#d8c9a3] bg-[#faf5e7] p-7">
                  <h3 className="font-display text-[13px] font-semibold tracking-[0.24em] text-golddeep">FROM THE ARCHIVIST</h3>
                  <p className="mt-3 font-accent text-[16.5px] italic leading-relaxed text-[#5c4d2c]">“A society's history is not its ornament; it is its evidence. We publish nothing we cannot prove.”</p>
                  <p className="mt-3 text-[12px] tracking-wide text-[#8a7c5c]">— Attributed placeholder. The Archivist's official foreword will appear here.</p>
                </div>
                <Placeholder className="!border-golddeep/40 !bg-golddeep/[0.05] [&_p]:!text-[#6d5a26]" label="Founding dates, founder names and historical claims are deliberately omitted until verified and ratified. This page will never publish invented history." />
              </aside>
            </Reveal>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

/* ================= ANNOUNCEMENTS ================= */
export function Announcements() {
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");
  const cats = ["All", ...Array.from(new Set(ANNOUNCEMENTS.map((a) => a.category)))];
  const list = ANNOUNCEMENTS.filter((a) => (cat === "All" || a.category === cat) && (a.title + a.body).toLowerCase().includes(q.toLowerCase()));
  return (
    <PublicLayout>
      <PageHero tag="Announcements" title="The Notice Board" intro="Official notices of the Society — assemblies, ceremonies, ballots and matters of record. Ratified announcements appear here first." />
      <section className="bg-ink">
        <div className="mx-auto max-w-5xl px-5 py-14 sm:py-20 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search announcements…" aria-label="Search announcements" className="w-full border border-white/12 bg-[#0d0b09] py-3 pl-10 pr-4 text-[13.5px] text-ivory placeholder:text-faint" />
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
              {cats.map((c) => (
                <button key={c} onClick={() => setCat(c)} aria-pressed={cat === c} className={`border px-4 py-2.5 font-display text-[10px] font-semibold tracking-[0.22em] transition ${cat === c ? "border-gold bg-gold text-[#171106]" : "border-white/15 text-muted hover:border-gold/50 hover:text-goldbright"}`}>{c.toUpperCase()}</button>
              ))}
            </div>
          </div>

          <div className="mt-10 space-y-5">
            {list.map((a) => (
              <article key={a.id} className="anim-rise border border-white/10 bg-panel p-7 transition hover:border-gold/35 sm:p-8">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-2 bg-gold/12 px-3 py-1 font-display text-[9.5px] font-bold tracking-[0.24em] text-goldbright"><CalendarDays className="h-3.5 w-3.5" />{a.category.toUpperCase()}</span>
                  {a.pinned && <span className="border border-gold/50 px-3 py-1 font-display text-[9.5px] font-bold tracking-[0.24em] text-gold">PINNED</span>}
                  <span className="ml-auto text-[12px] tracking-wider text-faint">{a.date}</span>
                </div>
                <h2 className="mt-4 font-display text-xl font-semibold leading-snug text-ivory">{a.title}</h2>
                <p className="mt-3 max-w-3xl text-[14.5px] leading-[1.8] text-muted">{a.body}</p>
                <p className="mt-5 border-t border-gold/15 pt-4 text-[11px] tracking-[0.18em] text-faint">ISSUED BY THE SECRETARIAT · VELMONT SOCIETY</p>
              </article>
            ))}
            {list.length === 0 && (
              <div className="border border-dashed border-gold/35 px-6 py-16 text-center">
                <p className="font-display text-[13px] tracking-[0.26em] text-ivory">NO ANNOUNCEMENTS FOUND</p>
                <p className="mx-auto mt-2 max-w-sm text-[13.5px] text-muted">No notices match your search. Official announcements will be published here when issued.</p>
              </div>
            )}
          </div>
          <PendingNotice className="mt-10">Announcements will be published and managed through the administration console once the backend is connected. Members will additionally receive them in the dashboard and notification centre.</PendingNotice>
        </div>
      </section>
    </PublicLayout>
  );
}

/* ================= GALLERY ================= */
export function Gallery() {
  const [active, setActive] = useState<number | null>(null);
  return (
    <PublicLayout>
      <PageHero tag="Gallery" title="The Society in Photograph" intro="Assemblies, dinners and the rooms of the Society — photographed with discretion. Members are never identified without consent." image={IMAGES.hero} />
      <section className="bg-ink">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:py-20 lg:px-8">
          <Placeholder label="Gallery photographs are placeholders pending the Society's official photography. Captions will be confirmed by the Secretariat before publication." />
          <div className="mt-10 columns-1 gap-5 sm:columns-2 lg:columns-3 [&>*]:mb-5">
            {GALLERY.map((g, i) => (
              <Reveal key={g.title + i} delay={(i % 3) as 0 | 1 | 2}>
                <figure className="group relative cursor-pointer break-inside-avoid overflow-hidden border border-white/10" onClick={() => setActive(i)} tabIndex={0} role="button" aria-label={`Enlarge photograph: ${g.title}`}
                  onKeyDown={(e) => e.key === "Enter" && setActive(i)}>
                  <img src={g.src} alt={g.title} loading="lazy" className="w-full object-cover transition duration-700 group-hover:scale-[1.045]" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent opacity-80 transition group-hover:opacity-100" aria-hidden />
                  <figcaption className="absolute inset-x-0 bottom-0 p-5">
                    <p className="font-display text-[13px] font-semibold tracking-[0.22em] text-ivory">{g.title.toUpperCase()}</p>
                    <p className="mt-1 text-[11.5px] text-sand/70">{g.note}</p>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <Modal open={active !== null} onClose={() => setActive(null)} title={active !== null ? GALLERY[active].title : ""} wide>
        {active !== null && (
          <figure>
            <img src={GALLERY[active].src} alt={GALLERY[active].title} className="max-h-[62vh] w-full object-cover" />
            <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-[13px] text-muted">{GALLERY[active].note}</p>
              <span className="font-display text-[10px] tracking-[0.3em] text-gold">VELMONT SOCIETY — OFFICIAL GALLERY</span>
            </figcaption>
          </figure>
        )}
      </Modal>
    </PublicLayout>
  );
}

/* ================= CONSTITUTION ================= */
export function Constitution() {
  const [openArt, setOpenArt] = useState<number | null>(0);
  const { push } = useToast();
  return (
    <PublicLayout>
      <PageHero tag="Constitution & Rules" title="The Constitution of the Society" intro="The charter by which the Society governs itself — its ranks, its ballots, its discipline and its honour. Every member is bound by it; every officer answers to it." image={IMAGES.history} />
      <section className="paper-grain bg-ivory text-[#211a0e]">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:py-24 lg:px-8">
          <div className="grid gap-14 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
            <div>
              <Reveal>
                <SectionTag light>The Constitution</SectionTag>
                <h2 className="mt-5 font-display text-3xl font-semibold leading-tight sm:text-4xl">Articles of the Society</h2>
                <Placeholder className="mt-6 !border-golddeep/40 !bg-golddeep/[0.05] [&_p]:!text-[#6d5a26]" label="The summaries below describe the structure of the Constitution. The full ratified text will replace them article by article. Nothing here should be cited as the Society's law until then." />
              </Reveal>
              <div className="mt-9 border-t border-[#d8c9a3]">
                {CONSTITUTION_ARTICLES.map((a, i) => {
                  const open = openArt === i;
                  return (
                    <div key={a.n} className="border-b border-[#d8c9a3]">
                      <button className="flex w-full items-center gap-5 py-5 text-left" onClick={() => setOpenArt(open ? null : i)} aria-expanded={open}>
                        <span className="font-display text-[13px] font-bold tracking-[0.2em] text-golddeep">ART. {a.n}</span>
                        <span className="flex-1 font-display text-[16px] font-semibold tracking-[0.06em]">{a.title}</span>
                        <ChevronDown className={`h-5 w-5 shrink-0 text-golddeep transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
                      </button>
                      {open && <p className="anim-fade pb-6 pl-[76px] pr-4 text-[14.5px] leading-[1.85] text-[#5c4d2c]">{a.body}</p>}
                    </div>
                  );
                })}
              </div>
              <button onClick={() => push({ kind: "pending", title: "DOCUMENT PENDING", body: "The ratified Constitution PDF will be downloadable here once published by the Secretariat." })}
                className="mt-8 inline-flex items-center gap-3 border border-golddeep px-6 py-3 font-display text-[11px] font-bold tracking-[0.26em] text-golddeep transition hover:bg-golddeep hover:text-ivory">
                <Download className="h-4 w-4" /> DOWNLOAD THE CONSTITUTION (PDF)
              </button>
              <p className="mt-3 text-[12px] text-[#8a7c5c]">Download activates upon official publication of the ratified document.</p>
            </div>

            <Reveal delay={1}>
              <div className="border border-[#3a2f18] bg-[#171204] p-8 text-ivory lg:sticky lg:top-32">
                <Emblem className="h-14 w-14" />
                <h3 className="mt-6 font-display text-lg font-semibold tracking-[0.16em] text-goldbright">THE CODE OF CONDUCT</h3>
                <p className="mt-2 font-accent text-[16px] italic text-muted">Binding upon every member, of every rank, at all times.</p>
                <ol className="mt-6 space-y-4">
                  {CODE_OF_CONDUCT.map((c, i) => (
                    <li key={i} className="flex gap-4 text-[13.5px] leading-relaxed text-sand/90">
                      <span className="font-display text-[12px] font-bold text-gold">{String(i + 1).padStart(2, "0")}</span>{c}
                    </li>
                  ))}
                </ol>
                <p className="mt-7 border-t border-gold/20 pt-5 text-[12px] leading-relaxed text-faint">[Placeholder — the full disciplinary code, including procedures for matters of honour, will be published with the ratified Constitution.]</p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

/* ================= CONTACT ================= */
export function Contact() {
  const contactEmailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  const { user, initializing, signIn, signOut, configured } = useAuth();
  const [gateEmail, setGateEmail] = useState("");
  const [gatePw, setGatePw] = useState("");
  const [gateErr, setGateErr] = useState<string | null>(null);
  const [gateBusy, setGateBusy] = useState(false);

  const [form, setForm] = useState({ name: "", email: "", subject: "General Enquiry", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [prefilled, setPrefilled] = useState(false);

  // Pre-fill name and reply email from the live session, once.
  useEffect(() => {
    if (user && !prefilled) {
      const metaName = typeof user.user_metadata?.full_name === "string" ? user.user_metadata.full_name : "";
      setForm((p) => ({ ...p, name: p.name || metaName, email: p.email || (user.email ?? "") }));
      setPrefilled(true);
    }
  }, [user, prefilled]);

  const setF = (k: string, v: string) => { setForm((p) => ({ ...p, [k]: v })); setErrors((p) => ({ ...p, [k]: "" })); };

  const gateSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!contactEmailOk(gateEmail)) { setGateErr("Enter a valid email address."); return; }
    if (!gatePw) { setGateErr("Enter your password."); return; }
    setGateErr(null);
    setGateBusy(true);
    void signIn(gateEmail, gatePw).then(({ error }) => {
      setGateBusy(false);
      if (error) setGateErr(error);
      // On success the AuthContext updates `user` and the form appears at once.
    });
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (form.name.trim().length < 3) errs.name = "Please enter your name.";
    if (!contactEmailOk(form.email)) errs.email = "Please enter a valid email address.";
    if (form.message.trim().length < 20) errs.message = "Please write a message of at least 20 characters.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    setFormError(null);
    if (!configured) {
      // Demo fallback when no Supabase credentials are present.
      window.setTimeout(() => { setBusy(false); setDone(true); }, 1000);
      return;
    }
    void apiForms.submitContact({ name: form.name, message: form.message }).then(({ error }) => {
      setBusy(false);
      if (error) setFormError(error);
      else setDone(true);
    });
  };
  return (
    <PublicLayout>
      <PageHero tag="Contact Us" title="Write to the Society" intro="Enquiries are received by the Secretariat and answered in order. Members requiring assistance with their account should use the Support section of the dashboard." />
      <section className="bg-ink">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:py-20 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-[1fr_1.25fr] lg:gap-16">
            <Reveal>
              <div className="space-y-8">
                {[
                  { icon: <MapPin className="h-5 w-5" />, t: "The Secretariat", d: <>Velmont Society<br /><span className="text-faint">[Official address — placeholder, to be confirmed by the Society]</span></> },
                  { icon: <Mail className="h-5 w-5" />, t: "Correspondence", d: <span className="text-faint">[Official email address — placeholder]</span> },
                  { icon: <Phone className="h-5 w-5" />, t: "Telephone", d: <span className="text-faint">[Official telephone — placeholder]<br />Office hours to be confirmed</span> },
                ].map((c) => (
                  <div key={c.t} className="flex gap-5">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center border border-gold/40 bg-gold/[0.06] text-gold">{c.icon}</span>
                    <div>
                      <h3 className="font-display text-[13px] font-semibold tracking-[0.24em] text-ivory">{c.t.toUpperCase()}</h3>
                      <p className="mt-2 text-[14px] leading-relaxed text-muted">{c.d}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-10 border border-gold/20 bg-panel p-7">
                <h3 className="font-display text-[12px] font-semibold tracking-[0.26em] text-goldbright">A NOTE ON MEMBERSHIP ENQUIRIES</h3>
                <p className="mt-3 text-[13.5px] leading-relaxed text-muted">The Society does not respond to unsolicited requests for membership without a proposer. Candidates should first speak with the Knight or Grandmaster who will propose them, then complete the declaration on the <Link to="/membership" className="text-goldbright underline underline-offset-2">Membership page</Link>.</p>
              </div>
            </Reveal>
            <Reveal delay={1}>
              <div className="border border-gold/25 bg-panel p-7 sm:p-9">
                {initializing ? (
                  /* ---- Restoring persisted session ---- */
                  <div className="flex flex-col items-center justify-center py-20 text-center" role="status">
                    <Loader2 className="h-8 w-8 animate-spin text-gold" />
                    <p className="mt-5 font-display text-[10.5px] font-semibold tracking-[0.34em] text-muted">RESTORING SESSION…</p>
                  </div>
                ) : !user ? (
                  /* ---- Sign-in gate — shown instead of the form when logged out ---- */
                  <div className="anim-fade">
                    <span className="inline-flex h-12 w-12 items-center justify-center border border-gold/45 bg-gold/[0.07] text-gold"><ShieldCheck className="h-5 w-5" /></span>
                    <p className="mt-5 font-display text-[10px] font-semibold tracking-[0.34em] text-gold">MEMBERS' CORRESPONDENCE</p>
                    <h2 className="mt-2.5 font-display text-[24px] font-semibold leading-snug text-ivory">Sign in to write to the Society</h2>
                    <p className="mt-3 text-[14px] leading-relaxed text-muted">The correspondence desk is reserved for signed-in members and candidates, so that every message enters the register under a known account. Sign in below — the form will appear at once.</p>
                    {gateErr && (
                      <div role="alert" className="anim-fade mt-5 flex items-start gap-3 border border-red-400/40 bg-red-400/[0.07] px-4 py-3.5 text-[13px] leading-relaxed text-red-200">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /><span>{gateErr}</span>
                      </div>
                    )}
                    <form onSubmit={gateSubmit} noValidate className="mt-6 space-y-4">
                      <Field label="Email Address"><Input type="email" value={gateEmail} onChange={(e) => { setGateEmail(e.target.value); setGateErr(null); }} placeholder="you@example.com" autoComplete="email" /></Field>
                      <Field label="Password"><Input type="password" value={gatePw} onChange={(e) => { setGatePw(e.target.value); setGateErr(null); }} placeholder="Your password" autoComplete="current-password" /></Field>
                      <GoldButton type="submit" loading={gateBusy} className="w-full" disabled={gateBusy}>{gateBusy ? "VERIFYING CREDENTIALS…" : "SIGN IN"}</GoldButton>
                    </form>
                    <p className="mt-4 text-center text-[13px] text-muted">No account yet? <Link to="/register" className="font-semibold text-goldbright hover:underline underline-offset-4">Register</Link> · <Link to="/forgot-password" className="text-faint hover:text-goldbright">Forgot password?</Link></p>
                    {!configured && (
                      <PendingNotice className="mt-5">Authentication is not yet connected — this gate validates credentials in your browser only. Add Supabase credentials to the .env file to enable live sign-in.</PendingNotice>
                    )}
                  </div>
                ) : done ? (
                  /* ---- Success panel ---- */
                  <div className="anim-rise py-10 text-center" role="status">
                    <CheckCircle2 className="mx-auto h-12 w-12 text-gold" />
                    <h3 className="mt-5 font-display text-xl font-semibold tracking-[0.12em] text-ivory">{configured ? "MESSAGE DELIVERED" : "MESSAGE PREPARED"}</h3>
                    <p className="mx-auto mt-3 max-w-md text-[14px] leading-relaxed text-muted">
                      {configured
                        ? <>Your message has been recorded in the Society's correspondence register and will reach the Secretariat in order. A reply will be sent to <span className="text-goldbright">{form.email}</span>.</>
                        : <>Your message has passed validation. The Society's correspondence system is not yet connected, so <span className="text-goldbright">nothing has been sent</span>.</>}
                    </p>
                    <button onClick={() => { setDone(false); setForm((p) => ({ ...p, message: "" })); }} className="mt-7 font-display text-[11px] font-bold tracking-[0.28em] text-gold underline-offset-4 hover:underline">WRITE ANOTHER MESSAGE</button>
                  </div>
                ) : (
                  /* ---- The contact form (signed in) ---- */
                  <form onSubmit={submit} noValidate aria-label="Contact form">
                    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-gold/20 pb-5">
                      <p className="min-w-0 text-[12.5px] text-muted">Writing as <span className="break-all font-semibold text-goldbright">{user.email}</span></p>
                      <button type="button" onClick={() => void signOut()} className="inline-flex shrink-0 items-center gap-2 font-display text-[10px] font-bold tracking-[0.22em] text-muted transition hover:text-goldbright"><LogOut className="h-3.5 w-3.5" /> SIGN OUT</button>
                    </div>
                    <div className="grid gap-5 sm:grid-cols-2">
                      <Field label="Your Name" error={errors.name}><Input value={form.name} onChange={(e) => setF("name", e.target.value)} placeholder="Full name" autoComplete="name" invalid={!!errors.name} /></Field>
                      <Field label="Reply-To Email" error={errors.email}><Input type="email" value={form.email} onChange={(e) => setF("email", e.target.value)} placeholder="you@example.com" autoComplete="email" invalid={!!errors.email} /></Field>
                    </div>
                    <div className="mt-5">
                      <Field label="Subject">
                        <select value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="w-full appearance-none border border-white/12 bg-[#0d0b09] px-4 py-3 text-[14px] text-ivory">
                          {["General Enquiry", "Membership & Sponsorship", "Ceremonies & Events", "Press & Official Correspondence", "Other"].map((s) => <option key={s}>{s}</option>)}
                        </select>
                      </Field>
                    </div>
                    <div className="mt-5">
                      <Field label="Message" error={errors.message}><Textarea value={form.message} onChange={(e) => setF("message", e.target.value)} placeholder="Write your message…" maxLength={2000} /></Field>
                      <p className="mt-1 text-right text-[11px] text-faint">{form.message.length}/2000</p>
                    </div>
                    {formError && (
                      <div role="alert" className="anim-fade mt-5 flex items-start gap-3 border border-red-400/40 bg-red-400/[0.07] px-4 py-3.5 text-[13px] leading-relaxed text-red-200">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /><span>{formError}</span>
                      </div>
                    )}
                    <GoldButton type="submit" loading={busy} className="mt-5 w-full" disabled={busy}>
                      {busy ? <><Loader2 className="h-4 w-4 animate-spin" /> {configured ? "RECORDING MESSAGE…" : "PREPARING…"}</> : "SEND MESSAGE"}
                    </GoldButton>
                    {configured ? (
                      <p className="mt-4 flex items-center justify-center gap-2 text-center text-[11.5px] text-faint"><span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" aria-hidden />Connected — messages are recorded in the Society's correspondence register.</p>
                    ) : (
                      <p className="mt-4 text-center text-[11.5px] text-faint">Validated in your browser. Delivery activates with backend integration.</p>
                    )}
                  </form>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

/* ================= LEGAL PAGES ================= */
function LegalShell({ tag, title, updated, children }: { tag: string; title: string; updated: string; children: React.ReactNode }) {
  return (
    <PublicLayout>
      <PageHero tag={tag} title={title} intro={`Last updated: ${updated}. This document is published in draft form pending ratification and legal review.`} />
      <section className="paper-grain bg-ivory text-[#211a0e]">
        <div className="mx-auto max-w-4xl px-5 py-14 sm:py-20 lg:px-8">
          <Placeholder className="!border-golddeep/40 !bg-golddeep/[0.05] [&_p]:!text-[#6d5a26]" label="Draft legal text. The binding version of this document will be published following legal review. Clauses marked [Placeholder] await official wording." />
          <div className="mt-10 space-y-9 text-[15px] leading-[1.9] text-[#4a3f28] [&_h3]:mb-3 [&_h3]:font-display [&_h3]:text-[17px] [&_h3]:font-semibold [&_h3]:tracking-[0.08em] [&_h3]:text-[#211a0e] [&_p]:mb-4">
            {children}
          </div>
          <div className="mt-14 border border-[#d8c9a3] bg-[#faf5e7] p-6 text-[13px] leading-relaxed text-[#5c4d2c]">
            <p><strong className="font-display tracking-[0.1em]">NOTE —</strong> This website is presently a frontend interface. Accounts, payments and member records are not yet active; where this document describes data processing, it describes the processing that will occur once the Society's backend systems (Supabase) are connected and this policy is ratified.</p>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

export function PrivacyPolicy() {
  return (
    <LegalShell tag="Legal" title="Privacy Policy" updated="[Date — placeholder]">
      <div><h3>1. Who We Are</h3><p>The Velmont Society ("the Society", "we") is the data controller for personal information handled through this website. [Placeholder — registered address and data protection contact to be inserted.]</p></div>
      <div><h3>2. Information We Will Collect</h3><p>When the member systems are activated, the Society will process: identity and contact details provided in applications and account registration; membership records including rank, attendance and standing; payment references (card details will be processed solely by the payment gateway and never stored by the Society); and correspondence sent to the Secretariat. [Placeholder — final schedule of data to be confirmed.]</p></div>
      <div><h3>3. How We Use It</h3><p>Personal information is used solely to administer membership, conduct the Society's assemblies and ballots, maintain the roll and records of honour, and correspond with members and candidates. The Society does not sell personal information and does not use it for third-party marketing.</p></div>
      <div><h3>4. Lawful Basis &amp; Retention</h3><p>[Placeholder — lawful bases and retention periods to be specified in the ratified policy, in accordance with applicable data protection law.]</p></div>
      <div><h3>5. Your Rights</h3><p>Members will be entitled to access, correct and request erasure of their information, subject to the Society's legitimate need to preserve its historical roll and records of honour. [Placeholder — rights procedure to be confirmed.]</p></div>
      <div><h3>6. Security</h3><p>Member systems are being prepared on Supabase with server-side authorisation and encrypted transport. No frontend control on this demonstration website should be relied upon as a security measure. [Placeholder — final security statement to be published at launch.]</p></div>
      <div><h3>7. Contact</h3><p>Questions concerning this policy may be sent through the <Link to="/contact" className="font-semibold text-golddeep underline underline-offset-2">Contact page</Link>. [Placeholder — Data Protection Officer details to be inserted.]</p></div>
    </LegalShell>
  );
}

export function TermsOfUse() {
  return (
    <LegalShell tag="Legal" title="Terms of Use" updated="[Date — placeholder]">
      <div><h3>1. Acceptance</h3><p>By using this website you accept these terms. If you do not accept them, please do not use the site. [Placeholder — final wording subject to legal review.]</p></div>
      <div><h3>2. The Emblem &amp; Insignia</h3><p>The Velmont Society emblem, rank insignia, motto and name are the exclusive property of the Society. They may not be reproduced, worn, displayed or used to imply membership or endorsement by any person not entitled to do so. Misuse of the insignia is a serious matter and may result in legal action.</p></div>
      <div><h3>3. Membership Accounts</h3><p>Member accounts will be issued only to admitted members of the Society. Credentials are personal, must not be shared, and members are responsible for activity under their account. The Society may suspend access where the Constitution or Code of Conduct is breached. [Placeholder — account terms to be finalised at system launch.]</p></div>
      <div><h3>4. Acceptable Use</h3><p>You agree not to attempt unauthorised access to member systems, not to misrepresent yourself as a member or officer of the Society, and not to use this website for any unlawful purpose.</p></div>
      <div><h3>5. Accuracy of Content</h3><p>Content identified as placeholder is provisional and does not constitute official information of the Society. Official information is that which is expressly ratified and published as such.</p></div>
      <div><h3>6. Liability</h3><p>[Placeholder — limitation of liability clause to be inserted following legal review.]</p></div>
      <div><h3>7. Governing Law</h3><p>[Placeholder — governing law and jurisdiction to be confirmed.]</p></div>
    </LegalShell>
  );
}

export function CookiePolicy() {
  return (
    <LegalShell tag="Legal" title="Cookie Policy" updated="[Date — placeholder]">
      <div><h3>1. What Cookies Are</h3><p>Cookies are small files stored on your device by your browser. This policy explains what this website uses now, and what the member systems will use when activated.</p></div>
      <div><h3>2. Cookies Used by This Website Today</h3><p>This frontend interface sets <strong>no tracking or advertising cookies</strong>. Any preferences stored during your visit are kept in your browser's local storage on your own device and are never transmitted. [Placeholder — the live cookie register will be published at launch.]</p></div>
      <div><h3>3. Cookies Planned for Member Systems</h3><p>When authentication is connected (Supabase Auth), strictly-necessary session cookies will be used to keep members signed in securely. Optional analytics, if ever adopted, will be subject to consent and listed here first. [Placeholder]</p></div>
      <div><h3>4. Managing Cookies</h3><p>You may block or delete cookies in your browser settings at any time. Blocking strictly-necessary cookies will prevent the member portal from functioning once it is live.</p></div>
      <div><h3>5. Changes</h3><p>This policy will be updated and re-ratified before any new category of cookie is introduced. [Placeholder — review date to be inserted.]</p></div>
    </LegalShell>
  );
}
