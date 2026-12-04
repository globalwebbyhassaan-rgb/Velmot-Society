import { useState, type FormEvent } from "react";
import { ArrowRight, CheckCircle2, ShieldCheck, BookOpen, Users, Landmark, Loader2 } from "lucide-react";
import { PageHero, PublicLayout } from "../components/Layout";
import { Emblem, RankBadge } from "../components/Emblem";
import { Reveal, SectionTag, GoldButton, Field, Input, Textarea, PendingNotice } from "../lib/ui";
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
            </Reveal>
            <Reveal delay={1}>
              <figure>
                <img src={IMAGES.library} alt="The Society library" className="aspect-[4/5] w-full object-cover shadow-[0_26px_50px_rgba(60,45,10,0.3)] sm:aspect-[4/3] lg:aspect-[4/5]" />
                <figcaption className="mt-3 text-[11px] tracking-[0.22em] text-[#7c6c42]">SOCIETY ARCHIVE</figcaption>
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
          <div className="mt-12 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {OFFICES.map((o, i) => (
              <Reveal key={o.role} delay={(i % 3) as 0 | 1 | 2} className="h-full">
                <article className="flex h-full flex-col border border-white/10 bg-panel transition duration-500 hover:border-gold/40">
                  <div className="flex aspect-[16/10] flex-col items-center justify-center border-b border-gold/15 bg-[radial-gradient(80%_90%_at_50%_0%,rgba(198,161,91,0.12),transparent)] px-6 text-center">
                    <span className="flex h-16 w-16 items-center justify-center rounded-full border border-gold/40 bg-gold/[0.06]">
                      <Emblem className="h-9 w-9 opacity-80" />
                    </span>
                    <p className="mt-4 font-display text-[10px] tracking-[0.32em] text-faint">PORTRAIT OF THE INCUMBENT</p>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-display text-[16px] font-semibold tracking-[0.12em] text-goldbright">{o.role.toUpperCase()}</h3>
                    <p className="mt-1.5 font-accent text-[15px] italic text-muted">{o.holder}</p>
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
                <p className="mt-3 text-[14px] leading-relaxed text-muted">The governing body of the Society, composed of its Grandmasters and principal officers. The Council guards the Constitution, ratifies admissions and elevations, and confers the honours of the Society.</p>
              </div>
            </Reveal>
            <Reveal delay={1} className="h-full">
              <div className="h-full border border-white/10 bg-panel p-8">
                <Users className="h-7 w-7 text-gold" />
                <h3 className="mt-5 font-display text-[15px] font-semibold tracking-[0.18em] text-ivory">ELECTION &amp; TENURE</h3>
                <p className="mt-3 text-[14px] leading-relaxed text-muted">Officers are elected or appointed in accordance with the Constitution and serve defined terms.</p>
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
  return (
    <PublicLayout>
      <PageHero tag="Membership" title="Membership of the Society" intro="Admission is by proposal and sponsorship. Registration opens the account through which the Society's Registrar conducts every candidacy." image={IMAGES.dinner} />

      <section className="paper-grain bg-ivory text-[#211a0e]">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:py-20 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-3">
            {[
              { n: "01", t: "Eligibility", d: "Candidates are gentlemen of good standing, proposed by a Knight or Grandmaster and seconded by a sworn member of the Society." },
              { n: "02", t: "Subscriptions", d: "Members support the Society through an entrance contribution and annual subscription, set by the Grand Council and collected by the Treasurer." },
              { n: "03", t: "Expectations", d: "Members attend assemblies, observe the Code of Conduct, and hold the Society's confidence at all times, within the hall and beyond it." },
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
          <div className="grid gap-14 lg:grid-cols-2 lg:gap-20">
            <Reveal>
              <SectionTag>The Path to Registration</SectionTag>
              <h2 className="mt-5 font-display text-3xl font-semibold leading-tight text-ivory sm:text-4xl">One Register.<br />One Standard.</h2>
              <p className="mt-6 text-[15px] leading-[1.85] text-muted">
                Registration is the single point of entry to the Velmont Society. The account you create is your record with the Society — it carries your details to the Registrar, follows your candidacy, and becomes your membership account upon admission.
              </p>
              <ol className="mt-9 space-y-5">
                {[
                  ["Register your account", "Create your account with your name, email and — if you hold one — your membership ID."],
                  ["Confirmation by the Registrar", "Your registration is received by the Society's office and matched with your proposer."],
                  ["Admission and the portal", "Upon admission your account is granted its rank, and the members' portal opens to you."],
                ].map(([t, d], i) => (
                  <li key={t} className="flex gap-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/50 font-display text-[12px] font-bold text-gold">{i + 1}</span>
                    <div><p className="font-display text-[13px] font-semibold tracking-[0.16em] text-ivory">{t.toUpperCase()}</p><p className="mt-1 text-[13.5px] text-muted">{d}</p></div>
                  </li>
                ))}
              </ol>
            </Reveal>
            <Reveal delay={1}>
              <div className="border border-gold/25 bg-panel p-8 text-center sm:p-12">
                <Emblem className="mx-auto h-16 w-16" />
                <h3 className="mt-6 font-display text-2xl font-semibold tracking-[0.08em] text-ivory">Begin Your Registration</h3>
                <p className="mx-auto mt-4 max-w-sm font-accent text-[17px] italic leading-relaxed text-sand/85">
                  “Honour is earned — and it begins with a single, honest declaration.”
                </p>
                <div className="mt-8 flex flex-col items-center justify-center gap-3.5">
                  <GoldLink to="/register">REGISTER</GoldLink>
                  <OutlineLink to="/login">MEMBER LOGIN</OutlineLink>
                </div>
                <p className="mt-7 text-[12px] leading-relaxed text-faint">
                  Membership is conferred by proposal, sponsorship and ballot. Registration alone does not confer membership — it begins the Society's consideration of your candidacy.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
