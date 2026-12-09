import type { RankId } from "../components/Emblem";
import heroImg from "../assets/hero.jpg";
import libraryImg from "../assets/library.jpg";
import historyImg from "../assets/history.jpg";
import honourImg from "../assets/honour.jpg";
import dinnerImg from "../assets/dinner.jpg";

export const IMAGES = { hero: heroImg, library: libraryImg, history: historyImg, honour: honourImg, dinner: dinnerImg };

export const MOTTO = "Honour Is Earned. Character Is Our Crown. Discipline Is Our Strength.";

export const VALUES = [
  { name: "Honour", numeral: "I", text: "Honour is not inherited, claimed or purchased. Within the Society it is earned through conduct, kept through consistency, and surrendered only by one's own actions." },
  { name: "Discipline", numeral: "II", text: "Discipline is the quiet architecture of character. Members hold themselves to a standard in private that they would be proud to defend in public." },
  { name: "Brotherhood", numeral: "III", text: "No member stands alone. The Society is a covenant of mutual loyalty — to support, to correct, and to elevate one another without favour or exception." },
  { name: "Integrity", numeral: "IV", text: "Integrity is the alignment of word and deed. A Velmont member's promise is his bond, in the hall and beyond it." },
];

export interface Rank { id: RankId; name: string; numeral: string; epithet: string; summary: string; standing: string; duties: string[]; privileges: string[]; advancement: string; }

export const RANKS: Rank[] = [
  {
    id: "aspirant", name: "Aspirant", numeral: "I", epithet: "The Seeker",
    summary: "The Aspirant is a candidate under observation. Having been proposed and seconded, the Aspirant enters a period of formation in which character, conduct and commitment are quietly assessed by the Society.",
    standing: "Probationary standing · under the mentorship of a sponsoring Knight or Grandmaster",
    duties: ["Attend required assemblies and formation sessions", "Study the Constitution, history and customs of the Society", "Conduct oneself at all times as a representative of the Society's values"],
    privileges: ["Attendance at open assemblies and society dinners", "Access to the Society library and reading rooms", "Guidance of an appointed mentor"],
    advancement: "Elevation to Squire follows a formal review of conduct and attendance. The official criteria and qualifying period will be published here once ratified. [Placeholder]",
  },
  {
    id: "squire", name: "Squire", numeral: "II", epithet: "The Sworn",
    summary: "The Squire has taken the first oath of the Society. Admitted to full fellowship in formation, the Squire serves the Society actively — supporting its ceremonies, its members and its charitable obligations — while preparing for knighthood.",
    standing: "Sworn member in formation · entitled to wear the insignia of the Second Rank",
    duties: ["Serve in the ceremonial and administrative life of the Society", "Support Aspirants under the direction of their mentors", "Maintain the attendance and conduct standard set by the Constitution"],
    privileges: ["Full attendance at assemblies, dinners and society occasions", "Eligibility for society offices below the rank of Knight", "Voting rights on matters reserved to sworn members, as defined by the Constitution"],
    advancement: "Elevation to Knight is conferred by ceremony following nomination and ballot. The official criteria will be published here once ratified. [Placeholder]",
  },
  {
    id: "knight", name: "Knight", numeral: "III", epithet: "The Proven",
    summary: "The Knight is a full and proven member of the Society — one whose honour has been tested over time and found constant. Knights carry the Society's standard: they mentor, they lead, and they answer for the conduct of those in their charge.",
    standing: "Full member of proven standing · entitled to mentor Aspirants and hold high office",
    duties: ["Mentor Aspirants and guide Squires in their formation", "Uphold and, where required, enforce the Constitution and Rules", "Represent the Society with distinction in all public conduct"],
    privileges: ["Eligibility for the senior offices of the Society", "Right to propose candidates for admission", "Full voting rights, including constitutional ballots, as defined by the Constitution"],
    advancement: "Elevation to Grandmaster is the rarest distinction of the Society, conferred only by the unanimous will of the Grand Council. [Placeholder — official criteria to be confirmed]",
  },
  {
    id: "grandmaster", name: "Grandmaster", numeral: "IV", epithet: "The Crown of the Society",
    summary: "The Grandmaster stands at the head of the Society — guardian of its Constitution, arbiter of its honour, and custodian of its traditions. The rank is held by few, earned over a lifetime of service, and carried with humility.",
    standing: "Highest rank of the Society · member of the Grand Council",
    duties: ["Guard the Constitution, emblem and traditions of the Society", "Preside over ceremonies of admission, elevation and honour", "Serve as final arbiter in matters of honour and discipline"],
    privileges: ["Seat upon the Grand Council", "Authority to confer honours and awards of the Society", "Custodianship of the Society's seal and hall of honour"],
    advancement: "The rank of Grandmaster is terminal and honorary in nature. Succession is governed by the Constitution. [Placeholder — official provisions to be confirmed]",
  },
];

export const ANNOUNCEMENTS = [
  { id: 1, date: "Official Notice", category: "Official Notice", title: "The Notice Board", body: "Ratified announcements of the Velmont Society — assemblies, ceremonies, elections and official notices — are published here and issued to members through the portal.", pinned: true },
  { id: 2, date: "Assembly", category: "Assembly", title: "General Assembly", body: "The date, venue and agenda of each General Assembly are announced here and issued to members in good time.", pinned: false },
  { id: 3, date: "Ceremony", category: "Ceremony", title: "Ceremonies of Admission & Elevation", body: "Particulars of forthcoming ceremonies are published following ratification by the Grand Council.", pinned: false },
  { id: 4, date: "Membership", category: "Membership", title: "Membership & Sponsorship", body: "Admission is by proposal and sponsorship. Candidates should speak first with the Knight or Grandmaster who will propose them.", pinned: false },
];

export const GALLERY = [
  { src: IMAGES.hero, title: "The Great Hall", note: "Photograph of the Society's rooms and occasions." },
  { src: "https://images.pexels.com/photos/19569865/pexels-photo-19569865.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200", title: "Banquet Hall", note: "Photograph of the Society's rooms and occasions." },
  { src: IMAGES.library, title: "The Society Library", note: "Photograph of the Society's rooms and occasions." },
  { src: "https://images.pexels.com/photos/13834526/pexels-photo-13834526.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200", title: "Assembly Room", note: "Photograph of the Society's rooms and occasions." },
  { src: IMAGES.dinner, title: "Society Dinner", note: "Photograph of the Society's rooms and occasions." },
  { src: IMAGES.honour, title: "Hall of Honour", note: "Photograph of the Society's rooms and occasions." },
  { src: "https://images.pexels.com/photos/12689028/pexels-photo-12689028.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200", title: "Formal Reception", note: "Photograph of the Society's rooms and occasions." },
  { src: IMAGES.history, title: "The Archives", note: "Photograph of the Society's rooms and occasions." },
  { src: "https://images.pexels.com/photos/10360899/pexels-photo-10360899.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200", title: "Evening Reception", note: "Photograph of the Society's rooms and occasions." },
];

export const FAQS = [
  { q: "What is the Velmont Society?", a: "The Velmont Society is a private society founded upon the values of Honour, Discipline, Brotherhood and Integrity. [Placeholder — the official description of the Society will be published here.]" },
  { q: "How does one become a member?", a: "Membership is by proposal and sponsorship. A candidate is proposed by a Knight or Grandmaster, seconded, and admitted as an Aspirant for a period of formation. [Placeholder — official admission requirements to be confirmed.] See the Membership page for the application interface." },
  { q: "What are the ranks of the Society?", a: "The Society recognises exactly four ranks: Aspirant, Squire, Knight and Grandmaster. Each rank carries defined duties, privileges and insignia, described on the Rank Structure page." },
  { q: "Is this website connected to a live membership system?", a: "Not yet. This website is a frontend interface prepared for future integration with a secure backend (Supabase). Accounts, payments and member records are not yet active, and no information submitted through these forms is stored or transmitted." },
  { q: "How are membership fees handled?", a: "Fee schedules and payment processing will be introduced when the payment gateway integration is complete. The checkout interface demonstrates the intended flow; no real payments can be made at this time. [Placeholder — official fee schedule to be confirmed.]" },
  { q: "How do I contact the Society?", a: "Enquiries may be directed through the Contact page. [Placeholder — official correspondence address and office hours to be confirmed.] Members requiring assistance may use the Support section of the member dashboard once accounts are active." },
  { q: "What is the Hall of Honour?", a: "The Hall of Honour records the Society's highest distinctions and the members who have earned them. Entries will be published only when officially ratified — no names are displayed speculatively." },
  { q: "How does voting work within the Society?", a: "Ballots are held in accordance with the Constitution. The voting interface in the member dashboard demonstrates proposal, ballot and results screens; official ballots will open once the backend is connected." },
];

export const CONSTITUTION_ARTICLES = [
  { n: "I", title: "Name & Identity", body: "The name of the Society is the Velmont Society. Its motto is: “Honour Is Earned. Character Is Our Crown. Discipline Is Our Strength.” [Placeholder — the ratified constitutional text will be published in full.]" },
  { n: "II", title: "Purpose & Values", body: "The Society exists to uphold and cultivate the values of Honour, Discipline, Brotherhood and Integrity among its members. [Placeholder — official text to be confirmed.]" },
  { n: "III", title: "Membership", body: "Membership is conferred by proposal, sponsorship and ballot, and begins at the rank of Aspirant. [Placeholder — eligibility, sponsorship and admission provisions to be published.]" },
  { n: "IV", title: "Ranks & Elevation", body: "The Society recognises four ranks: Aspirant, Squire, Knight and Grandmaster. Elevation is earned by conduct, service and time, and conferred by ceremony. [Placeholder — official criteria to be published.]" },
  { n: "V", title: "Governance", body: "The Society is governed by its Grand Council under the authority of this Constitution. [Placeholder — offices, terms and electoral provisions to be published.]" },
  { n: "VI", title: "Assemblies & Voting", body: "Assemblies of the Society are convened in accordance with the Constitution, and ballots are decided as herein provided. [Placeholder — quorum and voting provisions to be published.]" },
  { n: "VII", title: "Conduct & Discipline", body: "Every member is bound by the Code of Conduct. Matters of honour and discipline are judged by the Society alone. [Placeholder — disciplinary provisions to be published.]" },
  { n: "VIII", title: "Finance", body: "The funds of the Society are held and applied solely for its purposes, under proper record and audit. [Placeholder — financial provisions to be published.]" },
  { n: "IX", title: "Amendment", body: "This Constitution may be amended only by constitutional ballot as herein provided. [Placeholder — amendment provisions to be published.]" },
];

export const CODE_OF_CONDUCT = [
  "A member's word is his bond. Falsehood, in any matter great or small, is incompatible with membership.",
  "A member conducts himself in public and in private as a representative of the Society.",
  "A member does not seek advantage from the Society's name, emblem or fellowship for private gain.",
  "Disagreements between members are settled within the Society, in honour and in confidence.",
  "The confidence of the Society — its proceedings, deliberations and fellowship — is kept by every member.",
  "A member answers a brother's call for support where it is within his honourable power to do so.",
];
