import { useState, type FormEvent } from "react";
import { ArrowRight, CheckCircle2, ShieldCheck, BookOpen, Users, Landmark, Loader2 } from "lucide-react";
import { PageHero, PublicLayout } from "../components/Layout";
import { Emblem, RankBadge } from "../components/Emblem";
import { Reveal, SectionTag, Placeholder, GoldButton, Field, Input, Textarea, PendingNotice } from "../lib/ui";
import { Link } from "../lib/router";
import { IMAGES, VALUES, RANKS } from "../lib/data";

/* ================= ABOUT ================= */
export function About() {
  return (
    <PublicLayout>
      <PageHero tag="About Us" title="The Velmont Society" intro="A private fellowship governed by a simple conviction: that character, proven over time, is the only true distinction between men." image={IMAGES.library} />
      <section className="paper-grain bg-ivory text-[#211a0e]">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:py-24 lg:px-8">
          <div className="grid gap-14 lg:grid-cols-[1.25fr_1fr] lg:gap-20">
            <Reveal>
              <SectionTag light>Our Foundation</SectionTag>
              <h2 className="mt-5 font-display text-3xl font-semibold leading-tight sm:text-4xl">Founded on Conduct,<br />Not Circumstance</h2>
              <div className="mt-7 space-y-5 text-[15.5px] leading-[1.9] text-[#4a3f28]">
                <p><span className="float-left mr-3 mt-1 font-display text-[50px] font-bold leading-[0.8] text-golddeep">T</span>he Velmont Society exists to gather men of proven character into a fellowship of mutual obligation — to uphold one another's standards, to preserve the dignity of formal fellowship, and to leave every room, every institution and every brother better than they were found.</p>
                <p>The Society asks little of the world and much of its members. It keeps no public profile for its own sake, seeks no influence beyond its walls, and measures a member's worth by a single standard: whether his conduct, observed over years, has been worthy of the emblem he wears.</p>
                <p>Within the Society there are no shortcuts and no exceptions. Rank is earned. Honour is earned. And both, once earned, must be earned again each day.</p>
              </div>
              <Placeholder className="mt-8 !border-golddeep/40 !bg-golddeep/[0.05] [&_p]:!text-[#6d5a26]" label="The Society's ratified institutional history and charter statement will be published on this page. Founding details are intentionally withheld until officially confirmed." />
            </Reveal>
            <Reveal delay={1}>
              <figure>
                <img src={IMAGES.library} alt="The Society library" className="aspect-[4/5] w-full object-cover shadow-[0_26px_50px_rgba(60,45,10,0.3)] sm:aspect-[4/3] lg:aspect-[4/5]" />
                <figcaption className="mt-3 text-[11px] tracking-[0.22em] text-[#7c6c42]">THE LIBRARY — PLACEHOLDER PHOTOGRAPH</figcaption>
              </figure>
              <div className="mt-8 grid grid-cols-2 gap-px border border-[#d8c9a3] bg-[#d8c9a3]">
                {[["4", "RANKS, NO MORE"], ["4", "CORE VALUES"], ["1", "STANDARD OF CONDUCT"], ["0", "SHORTCUTS"]].map(([n, l]) => (
                  <div key={l} className="bg-[#faf5e7] px-5 py-6 text-center">
                    <p className="font-display text-3xl font-bold text-golddeep">{n}</p>
                    <p className="mt-1 font-display text-[9px] font-semibold tracking-[0.3em] text-[#7c6c42]">{l}</p>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="bg-ink">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:py-24 lg:px-8">
          <Reveal>
            <SectionTag>What the Society Is — and Is Not</SectionTag>
          </Reveal>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <Reveal className="h-full">
              <div className="h-full border border-gold/25 bg-panel p-8">
                <ShieldCheck className="h-7 w-7 text-gold" />
                <h3 className="mt-5 font-display text-lg font-semibold tracking-[0.14em] text-ivory">THE SOCIETY IS</h3>
                <ul className="mt-5 space-y-3.5 text-[14.5px] leading-relaxed text-muted">
                  {["A fellowship of character, entered by sponsorship and proven by conduct", "A guardian of formal tradition, ceremony and disciplined fellowship", "A brotherhood of mutual obligation — in support, in correction and in confidence", "A merit order in which every distinction is earned and recorded"].map((t) => (
                    <li key={t} className="flex gap-3"><CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-gold" /><span>{t}</span></li>
                  ))}
                </ul>
              </div>
            </Reveal>
            <Reveal delay={1} className="h-full">
              <div className="h-full border border-white/10 bg-panel p-8">
                <BookOpen className="h-7 w-7 text-gold" />
                <h3 className="mt-5 font-display text-lg font-semibold tracking-[0.14em] text-ivory">THE SOCIETY IS NOT</h3>
                <ul className="mt-5 space-y-3.5 text-[14.5px] leading-relaxed text-muted">
                  {["A commercial club — membership cannot be purchased at any price", "A networking vehicle — the Society's name is never an instrument of private gain", "Open to casual application — every candidate is proposed, examined and balloted", "Given to publicity — the Society's proceedings are its own"].map((t) => (
                    <li key={t} className="flex gap-3"><span className="mt-[9px] h-1.5 w-1.5 shrink-0 rotate-45 bg-gold/70" aria-hidden /><span>{t}</span></li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
          <div className="mt-14 grid gap-px border border-gold/20 bg-gold/20 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((v) => (
              <div key={v.name} className="bg-ink px-6 py-8">
                <p className="font-display text-[11px] tracking-[0.3em] text-gold">{v.numeral}</p>
                <h4 className="mt-2 font-display text-lg font-semibold tracking-[0.14em] text-ivory">{v.name.toUpperCase()}</h4>
                <p className="mt-3 text-[13px] leading-relaxed text-muted">{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden">
        <img src={IMAGES.dinner} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-black/72" aria-hidden />
        <div className="relative mx-auto max-w-3xl px-5 py-24 text-center">
          <Reveal>
            <Emblem className="mx-auto h-16 w-16" />
            <h2 className="mt-7 font-display text-3xl font-semibold text-ivory sm:text-4xl">The Door Is Narrow.<br />It Is Not Closed.</h2>
            <p className="mx-auto mt-5 max-w-xl font-accent text-lg italic leading-relaxed text-sand/85">Candidates of character are proposed in every generation. If you are known to a Knight of this Society, you may already be closer than you think.</p>
            <Link to="/membership" className="mt-9 inline-flex items-center gap-3 bg-gradient-to-b from-goldbright via-gold to-golddeep px-8 py-3.5 font-display text-[12px] font-bold tracking-[0.28em] text-[#171106] transition hover:brightness-110">EXPLORE MEMBERSHIP <ArrowRight className="h-4 w-4" /></Link>
          </Reveal>
        </div>
      </section>
    </PublicLayout>
  );
}

/* ================= LEADERSHIP ================= */
const OFFICES = [
  { role: "Grandmaster", duty: "Presides over the Society and the Grand Council; guardian of the Constitution, the emblem and the seal; final arbiter in matters of honour.", holder: "Presiding Officer" },
  { role: "Deputy Grandmaster", duty: "Assists the Grandmaster and presides in his absence; oversees the ceremonial calendar of the Society.", holder: "Office Holder" },
  { role: "Chancellor", duty: "Chief administrative officer of the Society; directs the Secretariat and the execution of Council resolutions.", holder: "Office Holder" },
  { role: "Registrar", duty: "Custodian of the roll of members, records of rank, attendance and the archives of the Society.", holder: "Office Holder" },
  { role: "Treasurer", duty: "Steward of the Society's funds; presents audited accounts to the General Assembly.", holder: "Office Holder" },
  { role: "Marshal", duty: "Master of ceremony and discipline within the hall; keeper of order at assemblies and formal occasions.", holder: "Office Holder" },
  { role: "Secretary", duty: "Records the minutes, ballots and official correspondence of the Society.", holder: "Office Holder" },
  { role: "Librarian & Archivist", duty: "Custodian of the Society library, manuscripts and historical record.", holder: "Office Holder" },
];

export function Leadership() {
  return (
    <PublicLayout>
      <PageHero tag="Leadership" title="Officers of the Society" intro="Authority in the Velmont Society is a burden before it is an honour. Its officers serve at the pleasure of the fellowship and answer to its Constitution." image={IMAGES.hero} />
      <section className="bg-ink">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:py-20 lg:px-8">
          <Placeholder label="The names and portraits of office holders will be published here only upon official confirmation. The offices and their duties are described below; every incumbency is presently shown as a placeholder." />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {OFFICES.map((o, i) => (
              <Reveal key={o.role} delay={(i % 3) as 0 | 1 | 2} className="h-full">
                <article className="flex h-full flex-col border border-white/10 bg-panel transition duration-500 hover:border-gold/40">
                  <div className="flex aspect-[16/10] flex-col items-center justify-center border-b border-gold/15 bg-[radial-gradient(80%_90%_at_50%_0%,rgba(198,161,91,0.12),transparent)] px-6 text-center">
                    <span className="flex h-16 w-16 items-center justify-center rounded-full border border-gold/40 bg-gold/[0.06]">
                      <Emblem className="h-9 w-9 opacity-80" />
                    </span>
                    <p className="mt-4 font-display text-[10px] tracking-[0.32em] text-faint">PORTRAIT — PLACEHOLDER</p>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-display text-[16px] font-semibold tracking-[0.12em] text-goldbright">{o.role.toUpperCase()}</h3>
                    <p className="mt-1.5 font-accent text-[15px] italic text-muted">{o.holder} — name to be announced</p>
                    <p className="mt-4 text-[13.5px] leading-relaxed text-muted">{o.duty}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>

          <div className="mt-16 grid gap-6 lg:grid-cols-3">
            <Reveal className="h-full">
              <div className="h-full border border-gold/25 bg-panel p-8">
                <Landmark className="h-7 w-7 text-gold" />
                <h3 className="mt-5 font-display text-[15px] font-semibold tracking-[0.18em] text-ivory">THE GRAND COUNCIL</h3>
                <p className="mt-3 text-[14px] leading-relaxed text-muted">The governing body of the Society, composed of its Grandmasters and principal officers. The Council guards the Constitution, ratifies admissions and elevations, and confers the honours of the Society. [Placeholder — composition and terms to be confirmed.]</p>
              </div>
            </Reveal>
            <Reveal delay={1} className="h-full">
              <div className="h-full border border-white/10 bg-panel p-8">
                <Users className="h-7 w-7 text-gold" />
                <h3 className="mt-5 font-display text-[15px] font-semibold tracking-[0.18em] text-ivory">ELECTION &amp; TENURE</h3>
                <p className="mt-3 text-[14px] leading-relaxed text-muted">Officers are elected or appointed in accordance with the Constitution and serve defined terms. [Placeholder — electoral provisions and current terms to be published.]</p>
              </div>
            </Reveal>
            <Reveal delay={2} className="h-full">
              <div className="h-full border border-white/10 bg-panel p-8">
                <ShieldCheck className="h-7 w-7 text-gold" />
                <h3 className="mt-5 font-display text-[15px] font-semibold tracking-[0.18em] text-ivory">ACCOUNTABILITY</h3>
                <p className="mt-3 text-[14px] leading-relaxed text-muted">Every officer, up to and including the Grandmaster, is bound by the Code of Conduct and answerable to the fellowship. No office places a member above the Society's standard.</p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

/* ================= RANKS ================= */
export function Ranks() {
  return (
    <PublicLayout>
      <PageHero tag="Rank Structure" title="The Four Ranks of the Society" intro="Aspirant. Squire. Knight. Grandmaster. Four ranks — each earned, each recorded, each carrying its own insignia, duties and privileges." image={IMAGES.honour} />
      <section className="bg-ink">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:py-20 lg:px-8">
          <div className="space-y-16">
            {RANKS.map((r, idx) => (
              <Reveal key={r.id}>
                <article className={`grid overflow-hidden border border-gold/20 bg-panel lg:grid-cols-[340px_1fr] ${idx % 2 ? "lg:[direction:rtl]" : ""}`}>
                  <div className="relative flex flex-col items-center justify-center border-b border-gold/15 bg-[radial-gradient(90%_90%_at_50%_0%,rgba(198,161,91,0.13),transparent)] px-8 py-12 text-center lg:border-b-0 lg:[direction:ltr]">
                    <RankBadge rank={r.id} className="h-44 w-44 drop-shadow-[0_18px_30px_rgba(0,0,0,0.6)]" />
                    <p className="mt-7 font-display text-[10px] tracking-[0.42em] text-gold">RANK {r.numeral} OF IV</p>
                    <h2 className="mt-2 font-display text-3xl font-bold tracking-[0.16em] text-ivory">{r.name.toUpperCase()}</h2>
                    <p className="mt-1.5 font-accent text-lg italic text-goldpale/85">{r.epithet}</p>
                    <p className="mt-5 border-t border-gold/20 pt-4 text-[11.5px] leading-relaxed tracking-wide text-faint">{r.standing}</p>
                  </div>
                  <div className="p-8 sm:p-10 lg:[direction:ltr]">
                    <p className="text-[15.5px] leading-[1.85] text-sand/90">{r.summary}</p>
                    <div className="mt-8 grid gap-8 sm:grid-cols-2">
                      <div>
                        <h3 className="font-display text-[11px] font-semibold tracking-[0.3em] text-gold">DUTIES OF THE RANK</h3>
                        <ul className="mt-4 space-y-2.5 text-[13.5px] leading-relaxed text-muted">
                          {r.duties.map((d) => <li key={d} className="flex gap-2.5"><span className="mt-[7px] h-1.5 w-1.5 shrink-0 rotate-45 bg-gold/70" aria-hidden />{d}</li>)}
                        </ul>
                      </div>
                      <div>
                        <h3 className="font-display text-[11px] font-semibold tracking-[0.3em] text-gold">PRIVILEGES OF THE RANK</h3>
                        <ul className="mt-4 space-y-2.5 text-[13.5px] leading-relaxed text-muted">
                          {r.privileges.map((p) => <li key={p} className="flex gap-2.5"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold" />{p}</li>)}
                        </ul>
                      </div>
                    </div>
                    <div className="mt-8 border-l-2 border-gold/60 bg-gold/[0.05] px-5 py-4">
                      <p className="font-display text-[10px] font-semibold tracking-[0.3em] text-gold">ADVANCEMENT</p>
                      <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted">{r.advancement}</p>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>

          <Reveal>
            <div className="mt-16 border border-gold/25 bg-[#0d0b08] px-8 py-10 text-center">
              <Emblem className="mx-auto h-14 w-14" />
              <h3 className="mt-5 font-display text-xl font-semibold tracking-[0.14em] text-ivory">THE INSIGNIA</h3>
              <p className="mx-auto mt-3 max-w-2xl text-[14px] leading-relaxed text-muted">Each rank bears its own insignia in black enamel and gold — struck for the Society alone and worn only by those who hold the rank. Insignia are issued at the ceremony of elevation and returned upon resignation or expulsion. The four insignia above are the only rank badges recognised by the Society.</p>
            </div>
          </Reveal>
        </div>
      </section>
    </PublicLayout>
  );
}

/* ================= MEMBERSHIP ================= */
export function Membership() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", residence: "", proposer: "", profession: "", statement: "", agree: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const set = (k: string, v: string | boolean) => { setForm((p) => ({ ...p, [k]: v })); setErrors((p) => ({ ...p, [k]: "" })); };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (form.name.trim().length < 3) errs.name = "Please enter your full legal name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = "Please enter a valid email address.";
    if (form.phone.trim().length < 7) errs.phone = "Please enter a contact telephone number.";
    if (form.proposer.trim().length < 3) errs.proposer = "The name of your proposer (a Knight or Grandmaster) is required.";
    if (form.statement.trim().length < 40) errs.statement = "Please write a statement of intent of at least 40 characters.";
    if (!form.agree) errs.agree = "You must acknowledge the Society's values and rules to apply.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    window.setTimeout(() => { setBusy(false); setDone(true); }, 1100);
  };

  return (
    <PublicLayout>
      <PageHero tag="Membership" title="Apply for Membership" intro="Admission is by proposal, examination and ballot. This page sets out the path — and provides the application interface for candidates proposed by a Knight or Grandmaster." image={IMAGES.dinner} />

      <section className="paper-grain bg-ivory text-[#211a0e]">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:py-20 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-3">
            {[
              { n: "01", t: "Eligibility", d: "Candidates are gentlemen of good standing, proposed by a Knight or Grandmaster and seconded by a member of at least the rank of Squire. [Placeholder — full eligibility criteria to be confirmed.]" },
              { n: "02", t: "Fees & Subscriptions", d: "Members support the Society through an entrance contribution and annual subscription, set by the Grand Council. [Placeholder — the official fee schedule will be published here. No payment is taken on this website.]" },
              { n: "03", t: "Expectations", d: "Members attend assemblies, observe the Code of Conduct, and hold the Society's confidence. Persistent failure of conduct or attendance is a matter for the Council. [Placeholder — full expectations to be confirmed.]" },
            ].map((c, i) => (
              <Reveal key={c.n} delay={(i % 3) as 0 | 1 | 2} className="h-full">
                <div className="h-full border border-[#d8c9a3] bg-[#faf5e7] p-8">
                  <p className="font-display text-sm tracking-[0.3em] text-golddeep">{c.n}</p>
                  <h3 className="mt-3 font-display text-lg font-semibold tracking-[0.1em]">{c.t.toUpperCase()}</h3>
                  <p className="mt-3 text-[14px] leading-relaxed text-[#5c4d2c]">{c.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-ink">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:py-24 lg:px-8">
          <div className="grid gap-14 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
            <Reveal>
              <SectionTag>The Application</SectionTag>
              <h2 className="mt-5 font-display text-3xl font-semibold leading-tight text-ivory sm:text-4xl">Candidate's<br />Declaration</h2>
              <p className="mt-6 text-[15px] leading-[1.85] text-muted">A candidate does not apply to the Society as one applies to a club. He presents himself — through his proposer — for examination. Complete the declaration opposite; the Society's Registrar will, in due course, confirm receipt and advise the candidate and his proposer of the next step.</p>
              <ol className="mt-9 space-y-5">
                {[
                  ["Speak first with your proposer", "No application is considered without the sponsorship of a Knight or Grandmaster."],
                  ["Complete the declaration", "Honestly and in full. A false statement ends a candidacy permanently."],
                  ["Await the Registrar", "Receipt, examination and ballot follow the Society's own timetable."],
                ].map(([t, d], i) => (
                  <li key={t} className="flex gap-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/50 font-display text-[12px] font-bold text-gold">{i + 1}</span>
                    <div><p className="font-display text-[13px] font-semibold tracking-[0.16em] text-ivory">{t.toUpperCase()}</p><p className="mt-1 text-[13.5px] text-muted">{d}</p></div>
                  </li>
                ))}
              </ol>
              <PendingNotice className="mt-10" title="Applications not yet open online">
                This application interface is complete on the frontend and validated in the browser. Submission will be enabled when the Society's backend (Supabase) is connected. Until then, no application entered here is transmitted, stored or considered.
              </PendingNotice>
            </Reveal>

            <Reveal delay={1}>
              <div className="border border-gold/25 bg-panel p-7 sm:p-9">
                {done ? (
                  <div className="anim-rise py-8 text-center" role="status">
                    <CheckCircle2 className="mx-auto h-12 w-12 text-gold" />
                    <h3 className="mt-5 font-display text-xl font-semibold tracking-[0.12em] text-ivory">DECLARATION PREPARED</h3>
                    <p className="mx-auto mt-3 max-w-md text-[14px] leading-relaxed text-muted">Your declaration has passed frontend validation and is ready for submission. Because the Society's application system is not yet connected, <span className="text-goldbright">nothing has been sent or recorded</span>. When applications open, this form will submit directly to the Registrar's office.</p>
                    <button onClick={() => setDone(false)} className="mt-7 font-display text-[11px] font-bold tracking-[0.28em] text-gold underline-offset-4 hover:underline">RETURN TO THE FORM</button>
                  </div>
                ) : (
                  <form onSubmit={submit} noValidate aria-label="Membership application">
                    <div className="grid gap-5 sm:grid-cols-2">
                      <Field label="Full Legal Name" error={errors.name}><Input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Alexander J. Whitmore" autoComplete="name" invalid={!!errors.name} /></Field>
                      <Field label="Email Address" error={errors.email}><Input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="you@example.com" autoComplete="email" invalid={!!errors.email} /></Field>
                      <Field label="Telephone" error={errors.phone}><Input type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+44 ..." autoComplete="tel" invalid={!!errors.phone} /></Field>
                      <Field label="City of Residence"><Input value={form.residence} onChange={(e) => set("residence", e.target.value)} placeholder="City, Country" autoComplete="address-level2" /></Field>
                      <Field label="Proposer (Knight or Grandmaster)" error={errors.proposer}><Input value={form.proposer} onChange={(e) => set("proposer", e.target.value)} placeholder="Full name of your proposer" invalid={!!errors.proposer} /></Field>
                      <Field label="Profession (Optional)"><Input value={form.profession} onChange={(e) => set("profession", e.target.value)} placeholder="Profession or calling" /></Field>
                    </div>
                    <div className="mt-5">
                      <Field label="Statement of Intent" error={errors.statement} hint="Why do you seek admission, and what standard do you bring? (Minimum 40 characters.)">
                        <Textarea value={form.statement} onChange={(e) => set("statement", e.target.value)} placeholder="Write plainly and honestly…" maxLength={1200} />
                      </Field>
                      <p className="mt-1 text-right text-[11px] text-faint">{form.statement.length}/1200</p>
                    </div>
                    <label className="mt-4 flex cursor-pointer items-start gap-3 text-[13px] leading-relaxed text-muted">
                      <input type="checkbox" checked={form.agree} onChange={(e) => set("agree", e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-[#c6a15b]" />
                      <span>I have read the <Link to="/constitution" className="text-goldbright underline underline-offset-2">Constitution &amp; Rules</Link> and affirm that my conduct is governed by the values of Honour, Discipline, Brotherhood and Integrity. I understand that a false declaration ends my candidacy.</span>
                    </label>
                    {errors.agree && <p className="mt-2 text-[12px] font-medium text-red-400">{errors.agree}</p>}
                    <GoldButton type="submit" loading={busy} className="mt-7 w-full" disabled={busy}>
                      {busy ? <><Loader2 className="h-4 w-4 animate-spin" /> PREPARING DECLARATION…</> : "SUBMIT DECLARATION"}
                    </GoldButton>
                    <p className="mt-4 text-center text-[11.5px] leading-relaxed text-faint">Frontend validation only. Submission activates with backend integration — see the notice on this page.</p>
                  </form>
                )}
              </div>
            </Reveal>
          </div>

          <Reveal>
            <div className="mt-16 flex flex-col items-center justify-between gap-6 border border-gold/20 bg-[#0d0b08] px-8 py-8 text-center sm:flex-row sm:text-left">
              <div>
                <h3 className="font-display text-[15px] font-semibold tracking-[0.18em] text-ivory">ALREADY A MEMBER?</h3>
                <p className="mt-1.5 text-[13.5px] text-muted">Create your portal account or sign in to the members' dashboard.</p>
              </div>
              <div className="flex gap-3">
                <Link to="/register" className="border border-gold/50 px-6 py-3 font-display text-[11px] font-semibold tracking-[0.26em] text-goldbright transition hover:bg-gold/10">REGISTER</Link>
                <Link to="/login" className="bg-gradient-to-b from-goldbright via-gold to-golddeep px-6 py-3 font-display text-[11px] font-bold tracking-[0.26em] text-[#171106] transition hover:brightness-110">SIGN IN</Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </PublicLayout>
  );
}
