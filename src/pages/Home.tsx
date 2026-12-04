import { ArrowRight, ArrowDown, Landmark, ScrollText, Award, CalendarDays } from "lucide-react";
import { PublicLayout } from "../components/Layout";
import { Emblem, RankBadge } from "../components/Emblem";
import { Reveal, SectionTag, GoldLink, OutlineLink, Placeholder } from "../lib/ui";
import { Link } from "../lib/router";
import { IMAGES, VALUES, RANKS, ANNOUNCEMENTS, MOTTO } from "../lib/data";

function Hero() {
  return (
    <section className="relative flex min-h-[100svh] items-center justify-center overflow-hidden">
      <img src={IMAGES.hero} alt="The Great Hall of the Velmont Society, lit by candlelight" className="absolute inset-0 h-full w-full scale-105 object-cover" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/45 to-ink" aria-hidden />
      <div className="absolute inset-0 bg-[radial-gradient(75%_60%_at_50%_42%,transparent_0%,rgba(0,0,0,0.55)_100%)]" aria-hidden />
      <div className="relative mx-auto max-w-5xl px-5 pb-28 pt-40 text-center">
        <div className="anim-rise flex flex-col items-center">
          <Emblem className="h-24 w-24 sm:h-28 sm:w-28" />
          <p className="mt-8 font-display text-[11px] font-semibold tracking-[0.5em] text-gold">THE</p>
          <h1 className="mt-2 font-display text-[13vw] font-bold leading-[0.95] tracking-[0.08em] text-ivory sm:text-7xl lg:text-[86px]">
            VELMONT
          </h1>
          <p className="mt-2 font-display text-[13px] font-medium tracking-[0.85em] text-goldbright sm:text-base">S O C I E T Y</p>
          <div className="mt-9 flex items-center gap-4" aria-hidden>
            <span className="h-px w-16 bg-gradient-to-r from-transparent to-gold sm:w-24" />
            <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
            <span className="h-px w-16 bg-gradient-to-l from-transparent to-gold sm:w-24" />
          </div>
          <p className="mt-9 max-w-2xl font-accent text-[21px] italic leading-relaxed text-parchment sm:text-2xl">
            “Honour Is Earned. Character Is Our Crown.<br className="hidden sm:block" /> Discipline Is Our Strength.”
          </p>
          <div className="mt-11 flex flex-col items-center gap-3.5 sm:flex-row">
            <GoldLink to="/membership">APPLY FOR MEMBERSHIP <ArrowRight className="h-4 w-4" /></GoldLink>
            <OutlineLink to="/about">DISCOVER THE SOCIETY</OutlineLink>
          </div>
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0">
        <div className="mx-auto flex max-w-7xl items-end justify-between px-5 pb-6 lg:px-8">
          <p className="hidden font-display text-[10px] tracking-[0.34em] text-sand/60 md:block">EST. — OFFICIAL DATE<br />TO BE CONFIRMED</p>
          <a href="#society" className="mx-auto flex flex-col items-center gap-2 text-gold/80 transition hover:text-goldbright md:mx-0" aria-label="Scroll to explore">
            <span className="font-display text-[9px] tracking-[0.4em]">EXPLORE</span>
            <ArrowDown className="h-4 w-4 animate-bounce" />
          </a>
          <p className="hidden text-right font-display text-[10px] tracking-[0.34em] text-sand/60 md:block">BY PROPOSAL<br />&amp; SPONSORSHIP ONLY</p>
        </div>
      </div>
    </section>
  );
}

function MottoMarquee() {
  const items = ["HONOUR", "DISCIPLINE", "BROTHERHOOD", "INTEGRITY"];
  const row = [...items, ...items, ...items];
  return (
    <div className="overflow-hidden border-y border-gold/25 bg-[#0d0b08] py-4" aria-hidden>
      <div className="marquee-track flex w-max items-center gap-10">
        {[0, 1].map((half) => (
          <div key={half} className="flex items-center gap-10">
            {row.map((v, i) => (
              <span key={`${half}-${i}`} className="flex items-center gap-10">
                <span className="font-display text-[13px] font-semibold tracking-[0.5em] text-gold/85">{v}</span>
                <span className="h-1.5 w-1.5 rotate-45 bg-gold/60" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <PublicLayout>
      <Hero />
      <MottoMarquee />

      {/* ---------- The Society ---------- */}
      <section id="society" className="paper-grain bg-ivory text-[#211a0e]">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:py-28 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
            <Reveal>
              <SectionTag light>01 — The Society</SectionTag>
              <h2 className="mt-5 font-display text-4xl font-semibold leading-[1.1] sm:text-5xl">A Fellowship Bound<br />by <span className="text-golddeep">Character</span></h2>
              <p className="mt-7 text-[16px] leading-[1.85] text-[#4a3f28]">
                <span className="float-left mr-3 mt-1 font-display text-[54px] font-bold leading-[0.8] text-golddeep">T</span>
                he Velmont Society is a private fellowship of gentlemen united not by birth, wealth or profession, but by a shared standard of conduct. Within its hall, a man's word is his bond, his discipline is his strength, and his honour is the only currency that cannot be devalued.
              </p>
              <p className="mt-5 text-[16px] leading-[1.85] text-[#4a3f28]">
                Membership is neither bought nor inherited. It is proposed, examined, and earned — then kept, day by day, through a lifetime of conduct worthy of the emblem.
              </p>
              <Placeholder className="mt-7 !border-golddeep/40 !bg-golddeep/[0.05] [&_p]:!text-[#6d5a26]" label="The Society's official introduction will be published here upon ratification." />
              <div className="mt-8">
                <Link to="/about" className="group inline-flex items-center gap-3 font-display text-[12px] font-bold tracking-[0.3em] text-golddeep">
                  ABOUT THE SOCIETY <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1.5" />
                </Link>
              </div>
            </Reveal>
            <Reveal delay={1}>
              <figure className="relative">
                <div className="absolute -left-3 -top-3 h-full w-full border border-golddeep/40" aria-hidden />
                <img src={IMAGES.library} alt="The Society library with leather-bound volumes" className="relative aspect-[4/3] w-full object-cover shadow-[0_30px_60px_rgba(60,45,10,0.35)]" />
                <figcaption className="relative mt-4 flex items-center justify-between text-[11px] tracking-[0.22em] text-[#7c6c42]">
                  <span>THE SOCIETY LIBRARY</span><span>FIG. 01 — PLACEHOLDER PHOTOGRAPH</span>
                </figcaption>
              </figure>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ---------- Values ---------- */}
      <section className="relative bg-ink">
        <div className="dark-grain absolute inset-0" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-5 py-20 sm:py-28 lg:px-8">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <SectionTag>02 — Core Values</SectionTag>
                <h2 className="mt-5 font-display text-4xl font-semibold leading-[1.1] text-ivory sm:text-5xl">What We Hold<br />Above All Else</h2>
              </div>
              <p className="max-w-sm font-accent text-lg italic leading-relaxed text-muted">Four virtues govern every assembly, every ballot and every private act of a member of this Society.</p>
            </div>
          </Reveal>
          <div className="mt-14 border-t border-gold/20">
            {VALUES.map((v, i) => (
              <Reveal key={v.name} delay={(i % 3) as 0 | 1 | 2}>
                <div className="group grid gap-3 border-b border-gold/20 py-8 transition-colors duration-500 hover:bg-gold/[0.03] sm:grid-cols-[90px_280px_1fr] sm:gap-8 sm:px-4">
                  <span className="font-display text-sm tracking-[0.3em] text-gold/70">{v.numeral}.</span>
                  <h3 className="font-display text-2xl font-semibold tracking-[0.12em] text-ivory transition-colors group-hover:text-goldbright sm:text-[28px]">{v.name.toUpperCase()}</h3>
                  <p className="max-w-2xl text-[15px] leading-[1.8] text-muted">{v.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Ranks ---------- */}
      <section className="paper-grain bg-parchment text-[#211a0e]">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:py-28 lg:px-8">
          <Reveal className="text-center">
            <SectionTag light center>03 — Rank Structure</SectionTag>
            <h2 className="mx-auto mt-5 max-w-2xl font-display text-4xl font-semibold leading-[1.12] sm:text-5xl">Four Ranks.<br />One Standard.</h2>
            <p className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-[#5c4d2c]">Every member ascends by the same road — conduct proven over time. The Society recognises four ranks, and no others.</p>
          </Reveal>
          <div className="mt-14 grid gap-px overflow-hidden border border-[#c9b98d] bg-[#c9b98d] sm:grid-cols-2 xl:grid-cols-4">
            {RANKS.map((r, i) => (
              <Reveal key={r.id} delay={(i % 3) as 0 | 1 | 2} className="h-full">
                <article className="flex h-full flex-col items-center bg-[#f7f1e0] px-6 py-10 text-center transition-colors duration-500 hover:bg-[#fbf7ea]">
                  <RankBadge rank={r.id} className="h-28 w-28" />
                  <p className="mt-6 font-display text-[10px] tracking-[0.4em] text-[#8a6d2f]">RANK {r.numeral}</p>
                  <h3 className="mt-2 font-display text-[22px] font-bold tracking-[0.14em]">{r.name.toUpperCase()}</h3>
                  <p className="mt-1 font-accent text-[17px] italic text-[#7c6c42]">{r.epithet}</p>
                  <p className="mt-4 line-clamp-4 text-[13.5px] leading-relaxed text-[#5c4d2c]">{r.summary}</p>
                </article>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-10 text-center">
            <Link to="/ranks" className="group inline-flex items-center gap-3 font-display text-[12px] font-bold tracking-[0.3em] text-golddeep">
              THE FULL RANK STRUCTURE <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1.5" />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ---------- Hall of Honour teaser ---------- */}
      <section className="relative overflow-hidden">
        <img src={IMAGES.honour} alt="The Hall of Honour, its marble wall bearing engraved gold plaques" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/88 via-black/60 to-black/25" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-5 py-24 sm:py-32 lg:px-8">
          <Reveal className="max-w-xl">
            <SectionTag>04 — Hall of Honour</SectionTag>
            <h2 className="mt-5 font-display text-4xl font-semibold leading-[1.12] text-ivory sm:text-5xl">Where Earned Honour Is Remembered</h2>
            <p className="mt-6 text-[15.5px] leading-[1.85] text-sand/90">
              Within the hall, the names of those who have rendered exceptional service to the Society are engraved in brass and gold — not as vanity, but as instruction to every Aspirant who walks beneath them.
            </p>
            <p className="mt-4 font-accent text-lg italic text-goldpale/90">Entries are published only upon official ratification. No name appears here by speculation.</p>
            <div className="mt-9"><OutlineLink to="/hall-of-honour">ENTER THE HALL OF HONOUR</OutlineLink></div>
          </Reveal>
        </div>
      </section>

      {/* ---------- Membership ---------- */}
      <section className="bg-ink">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:py-28 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
            <Reveal className="order-2 lg:order-1">
              <figure className="relative">
                <div className="absolute -right-3 -top-3 h-full w-full border border-gold/35" aria-hidden />
                <img src={IMAGES.dinner} alt="A formal Society dinner by candlelight" className="relative aspect-[4/3] w-full object-cover" />
                <figcaption className="relative mt-4 flex items-center justify-between text-[11px] tracking-[0.22em] text-faint">
                  <span>THE SOCIETY DINNER</span><span>FIG. 02 — PLACEHOLDER PHOTOGRAPH</span>
                </figcaption>
              </figure>
            </Reveal>
            <Reveal delay={1} className="order-1 lg:order-2">
              <SectionTag>05 — Membership</SectionTag>
              <h2 className="mt-5 font-display text-4xl font-semibold leading-[1.12] text-ivory sm:text-5xl">Admission Is an Honour, Not a Transaction</h2>
              <ol className="mt-9 space-y-0">
                {[
                  ["Proposal", "A candidate is proposed by a Knight or Grandmaster who knows his character."],
                  ["Examination", "The candidate's conduct and standing are quietly examined by the Society."],
                  ["Admission as Aspirant", "The admitted candidate begins his formation under a mentor's guidance."],
                  ["Elevation by Merit", "Rank is earned through service, attendance and proven honour — never purchased."],
                ].map(([t, d], i) => (
                  <li key={t} className="flex gap-5 border-b border-gold/15 py-5 first:border-t">
                    <span className="font-display text-[13px] tracking-[0.2em] text-gold">{String(i + 1).padStart(2, "0")}</span>
                    <div>
                      <p className="font-display text-[14px] font-semibold tracking-[0.16em] text-ivory">{t.toUpperCase()}</p>
                      <p className="mt-1 text-[13.5px] leading-relaxed text-muted">{d}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <div className="mt-9 flex flex-wrap gap-3.5">
                <GoldLink to="/membership">BEGIN AN APPLICATION</GoldLink>
                <OutlineLink to="/register">CREATE ACCOUNT</OutlineLink>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ---------- Announcements preview ---------- */}
      <section className="paper-grain bg-ivory text-[#211a0e]">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:py-24 lg:px-8">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <SectionTag light>06 — Notice Board</SectionTag>
                <h2 className="mt-5 font-display text-4xl font-semibold leading-[1.1] sm:text-[44px]">Announcements</h2>
              </div>
              <Link to="/announcements" className="group inline-flex items-center gap-3 font-display text-[12px] font-bold tracking-[0.3em] text-golddeep">
                ALL ANNOUNCEMENTS <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1.5" />
              </Link>
            </div>
          </Reveal>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {ANNOUNCEMENTS.slice(0, 3).map((a, i) => (
              <Reveal key={a.id} delay={(i % 3) as 0 | 1 | 2} className="h-full">
                <article className="flex h-full flex-col border border-[#d8c9a3] bg-[#faf5e7] p-7 transition duration-500 hover:-translate-y-1 hover:shadow-[0_22px_44px_rgba(80,60,15,0.16)]">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 font-display text-[10px] font-bold tracking-[0.26em] text-golddeep"><CalendarDays className="h-3.5 w-3.5" />{a.category.toUpperCase()}</span>
                    <span className="text-[11px] tracking-wider text-[#8a7c5c]">{a.date}</span>
                  </div>
                  <h3 className="mt-4 font-display text-[17px] font-semibold leading-snug">{a.title}</h3>
                  <p className="mt-3 line-clamp-3 text-[13.5px] leading-relaxed text-[#5c4d2c]">{a.body}</p>
                  <span className="mt-auto pt-5 font-display text-[10px] font-bold tracking-[0.28em] text-golddeep">OFFICIAL NOTICE →</span>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Governance strip ---------- */}
      <section className="border-t border-gold/20 bg-[#0d0b08]">
        <div className="mx-auto grid max-w-7xl gap-px sm:grid-cols-3">
          {[
            { icon: <Landmark className="h-6 w-6" />, title: "Leadership", text: "The officers and Grand Council of the Society.", to: "/leadership" },
            { icon: <ScrollText className="h-6 w-6" />, title: "Constitution & Rules", text: "The governing charter and code of conduct.", to: "/constitution" },
            { icon: <Award className="h-6 w-6" />, title: "Society History", text: "The founding and chronicle of the Society.", to: "/history" },
          ].map((c) => (
            <Link key={c.to} to={c.to} className="group px-8 py-10 transition-colors hover:bg-gold/[0.04]">
              <span className="text-gold">{c.icon}</span>
              <h3 className="mt-4 font-display text-[15px] font-semibold tracking-[0.2em] text-ivory group-hover:text-goldbright">{c.title.toUpperCase()}</h3>
              <p className="mt-2 text-[13.5px] text-muted">{c.text}</p>
              <span className="mt-4 inline-flex items-center gap-2 font-display text-[10px] font-bold tracking-[0.28em] text-gold">READ <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" /></span>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------- Closing CTA ---------- */}
      <section className="relative overflow-hidden bg-ink">
        <div className="dark-grain absolute inset-0" aria-hidden />
        <div className="relative mx-auto max-w-4xl px-5 py-24 text-center sm:py-32">
          <Reveal>
            <Emblem className="mx-auto h-20 w-20" />
            <h2 className="mt-8 font-display text-3xl font-semibold leading-tight text-ivory sm:text-[40px]">“{MOTTO}”</h2>
            <p className="mx-auto mt-5 max-w-xl font-accent text-lg italic leading-relaxed text-muted">If these words describe the standard you already hold yourself to, the Society invites your application.</p>
            <div className="mt-10 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
              <GoldLink to="/membership">APPLY FOR MEMBERSHIP</GoldLink>
              <OutlineLink to="/login">MEMBER LOGIN</OutlineLink>
            </div>
          </Reveal>
        </div>
      </section>
    </PublicLayout>
  );
}
