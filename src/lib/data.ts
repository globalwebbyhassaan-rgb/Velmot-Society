
import type { RankId } from "../components/Emblem";

export const IMAGES = {
  hero: "https://images.unsplash.com/photo-1511818966892-d7d671e672a2?w=1600",
  library: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=1200",
  history: "https://images.unsplash.com/photo-1461360370896-922624d12aa1?w=1200",
  honour: "https://images.unsplash.com/photo-1518998053901-5348d3961a04?w=1200",
  dinner: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=1200",
};

export const MOTTO = "Honour Is Earned. Character Is Our Crown. Discipline Is Our Strength.";

export const VALUES = [
  { name: "Honour", numeral: "I", text: "Honour is not inherited, claimed or purchased. Within the Society it is earned through conduct, kept through consistency, and surrendered only by one's own actions." },
  { name: "Discipline", numeral: "II", text: "Discipline is the quiet architecture of character. Members hold themselves to a standard in private that they would be proud to defend in public." },
  { name: "Brotherhood", numeral: "III", text: "No member stands alone. The Society is a covenant of mutual loyalty: to support, to correct, and to elevate one another without favour or exception." },
  { name: "Integrity", numeral: "IV", text: "Integrity is the alignment of word and deed. A Velmont member's promise is his bond, in the hall and beyond it." },
];

export interface Rank {
  id: RankId;
  name: string;
  numeral: string;
  epithet: string;
  summary: string;
  standing: string;
  duties: string[];
  privileges: string[];
  advancement: string;
}

export const RANKS: Rank[] = [
  {
    id: "aspirant", name: "Aspirant", numeral: "I", epithet: "The Seeker",
    summary: "The Aspirant is a candidate under observation. Having been proposed and seconded, the Aspirant enters a period of formation in which character, conduct and commitment are assessed by the Society.",
    standing: "Probationary standing · under the mentorship of a sponsoring Knight or Grandmaster",
    duties: ["Attend required assemblies and formation sessions", "Study the Constitution, history and customs of the Society", "Conduct oneself as a representative of the Society's values"],
    privileges: ["Attendance at open assemblies and society dinners", "Access to the Society library and reading rooms", "Guidance of an appointed mentor"],
    advancement: "Elevation to Squire follows a formal review of conduct and attendance, confirmed by the member's mentor and recorded by the Registrar.",
  },
  {
    id: "squire", name: "Squire", numeral: "II", epithet: "The Sworn",
    summary: "The Squire has taken the first oath of the Society. The Squire serves actively while supporting its ceremonies, members and charitable obligations, and preparing for knighthood.",
    standing: "Sworn member in formation · entitled to wear the insignia of the Second Rank",
    duties: ["Serve in the ceremonial and administrative life of the Society", "Support Aspirants under the direction of their mentors", "Maintain the attendance and conduct standard set by the Constitution"],
    privileges: ["Full attendance at assemblies, dinners and society occasions", "Eligibility for society offices below the rank of Knight", "Voting rights on matters reserved to sworn members, as defined by the Constitution"],
    advancement: "Elevation to Knight is conferred by ceremony, following nomination and ballot of the Society.",
  },
  {
    id: "knight", name: "Knight", numeral: "III", epithet: "The Proven",
    summary: "The Knight is a full and proven member of the Society. Knights carry the Society's standard through mentorship, leadership and service.",
    standing: "Full member of proven standing · entitled to mentor Aspirants and hold high office",
    duties: ["Mentor Aspirants and guide Squires in their formation", "Uphold the Constitution and Rules", "Represent the Society with distinction"],
    privileges: ["Eligibility for the senior offices of the Society", "Right to propose candidates for admission", "Full voting rights, as defined by the Constitution"],
    advancement: "Elevation to Grandmaster is a rare distinction, conferred according to the Society's constitutional succession process.",
  },
  {
    id: "grandmaster", name: "Grandmaster", numeral: "IV", epithet: "The Crown of the Society",
    summary: "The Grandmaster stands at the head of the Society: guardian of its Constitution, arbiter of its honour and custodian of its traditions.",
    standing: "Highest rank of the Society · member of the Grand Council",
    duties: ["Guard the Constitution, emblem and traditions of the Society", "Preside over ceremonies of admission, elevation and honour", "Serve as final arbiter in matters of honour and discipline"],
    privileges: ["Seat upon the Grand Council", "Authority to confer honours and awards of the Society", "Custodianship of the Society's seal and hall of honour"],
    advancement: "The rank of Grandmaster is terminal and honorary in nature. Succession is governed by the Constitution.",
  },
];

export const GALLERY = [
  { src: IMAGES.hero, title: "The Great Hall", note: "A reflection of the Society's identity." },
  { src: "https://images.pexels.com/photos/19569865/pexels-photo-19569865.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200", title: "Banquet Hall", note: "A setting for formal gatherings." },
  { src: IMAGES.library, title: "The Society Library", note: "A place for knowledge and reflection." },
  { src: "https://images.pexels.com/photos/13834526/pexels-photo-13834526.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200", title: "Assembly Room", note: "A setting for deliberation." },
  { src: IMAGES.dinner, title: "Society Dinner", note: "A gathering of fellowship." },
  { src: IMAGES.honour, title: "Hall of Honour", note: "A symbol of distinction." },
  { src: "https://images.pexels.com/photos/12689028/pexels-photo-12689028.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200", title: "Formal Reception", note: "An occasion of fellowship." },
  { src: IMAGES.history, title: "The Archives", note: "The history and traditions of the Society." },
  { src: "https://images.pexels.com/photos/10360899/pexels-photo-10360899.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200", title: "Evening Reception", note: "An evening of formal gathering." },
];

export const FAQS = [
  { q: "What is the Velmont Society?", a: "The Velmont Society is a private society founded upon the values of Honour, Discipline, Brotherhood and Integrity." },
  { q: "How does one become a member?", a: "Prospective members can register through the official registration system. Applications are reviewed according to the Society's membership procedures." },
  { q: "What are the ranks of the Society?", a: "The Society recognises exactly four ranks: Aspirant, Squire, Knight and Grandmaster. Each rank carries defined duties, privileges and responsibilities." },
  { q: "Is this website connected to a live membership system?", a: "The website uses Supabase for authentication and membership-related data. Access to features depends on assigned permissions." },
  { q: "How are membership fees handled?", a: "Membership fees and payment arrangements are communicated through official Society channels." },
  { q: "How do I contact the Society?", a: "Enquiries may be directed through the Contact page. Members can use the available support channels for assistance." },
  { q: "What is the Hall of Honour?", a: "The Hall of Honour records the Society's highest distinctions and members whose achievements have been officially recognised." },
  { q: "How does voting work within the Society?", a: "Voting is conducted according to the Society's Constitution and is available only to members with the appropriate permissions." },
];

export const CONSTITUTION_ARTICLES = [
  { n: "I", title: "Name & Identity", body: "The name of the Society is the Velmont Society. Its motto is: “Honour Is Earned. Character Is Our Crown. Discipline Is Our Strength.”" },
  { n: "II", title: "Purpose & Values", body: "The Society exists to uphold and cultivate the values of Honour, Discipline, Brotherhood and Integrity among its members." },
  { n: "III", title: "Membership", body: "Membership is conferred by registration, review and approval in accordance with the Society's membership procedures." },
  { n: "IV", title: "Ranks & Elevation", body: "The Society recognises four ranks: Aspirant, Squire, Knight and Grandmaster. Elevation is earned by conduct, service and time, and conferred according to Society procedures." },
  { n: "V", title: "Governance", body: "The Society is governed by its Grand Council under the authority of this Constitution." },
  { n: "VI", title: "Assemblies & Voting", body: "Assemblies of the Society are convened in accordance with the Constitution, and ballots are decided as herein provided." },
  { n: "VII", title: "Conduct & Discipline", body: "Every member is bound by the Code of Conduct. Matters of honour and discipline are handled according to the Society's rules." },
  { n: "VIII", title: "Finance", body: "The funds of the Society are held and applied solely for its purposes, under proper record and audit." },
  { n: "IX", title: "Amendment", body: "This Constitution may be amended only by constitutional ballot as herein provided." },
];

export const CODE_OF_CONDUCT = [
  "A member's word is his bond. Falsehood, in any matter great or small, is incompatible with membership.",
  "A member conducts himself in public and in private as a representative of the Society.",
  "A member does not seek advantage from the Society's name, emblem or fellowship for private gain.",
  "Disagreements between members are settled within the Society, in honour and in confidence.",
  "The confidence of the Society — its proceedings, deliberations and fellowship — is kept by every member.",
  "A member answers a brother's call for support where it is within his honourable power to do so.",
];
