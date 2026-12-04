import type { RankId } from "../components/Emblem";

export const IMAGES = {
  hero: "https://images.unsplash.com/photo-1511818966892-d7d671e672a2?w=1600",
  library: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=1200",
  history: "https://images.unsplash.com/photo-1461360370896-922624d12aa1?w=1200",
  honour: "https://images.unsplash.com/photo-1518998053901-5348d3961a04?w=1200",
  dinner: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=1200"
}; 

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
  { id: 1, date: "Date to be confirmed", category: "Official Notice", title: "Official announcements will be published here", body: "This space is reserved for ratified announcements of the Velmont Society — assemblies, ceremonies, elections and official notices. No announcements have been published yet.", pinned: true },
  { id: 2, date: "Placeholder", category: "Assembly", title: "[Placeholder] Notice of General Assembly", body: "Placeholder notice. The date, venue and agenda of the next General Assembly will be announced here and issued to members through the member dashboard." },
  { id: 3, date: "Placeholder", category: "Ceremony", title: "[Placeholder] Ceremony of Elevation", body: "Placeholder notice. Details of forthcoming ceremonies of admission and elevation will be published following ratification by the Grand Council." },
  { id: 4, date: "Placeholder", category: "Membership", title: "[Placeholder] Membership applications", body: "Placeholder notice. Information regarding application windows and sponsorship requirements will be published here when confirmed by the Society." },
];

export const GALLERY = [
  { src: IMAGES.hero, title: "The Great Hall", note: "Placeholder caption — official photograph to be supplied." },
  { src: "https://images.pexels.com/photos/19569865/pexels-photo-19569865.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200", title: "Banquet Hall", note: "Placeholder caption — venue photography to be confirmed." },
  { src: IMAGES.library, title: "The Society Library", note: "Placeholder caption — official photograph to be supplied." },
  { src: "https://images.pexels.com/photos/13834526/pexels-photo-13834526.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200", title: "Assembly Room", note: "Placeholder caption — venue photography to be confirmed." },
  { src: IMAGES.dinner, title: "Society Dinner", note: "Placeholder caption — official photograph to be supplied." },
  { src: IMAGES.honour, title: "Hall of Honour", note: "Placeholder caption — official photograph to be supplied." },
  { src: "https://images.pexels.com/photos/12689028/pexels-photo-12689028.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200", title: "Formal Reception", note: "Placeholder caption — venue photography to be confirmed." },
  { src: IMAGES.history, title: "The Archives", note: "Placeholder caption — official photograph to be supplied." },
  { src: "https://images.pexels.com/photos/10360899/pexels-photo-10360899.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200", title: "Evening Reception", note: "Placeholder caption — venue photography to be confirmed." },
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

/* ================= SAMPLE INTERFACE DATA =================
   The records below exist ONLY to demonstrate interface states.
   They are not real member, financial or official records. */

export const SAMPLE_MEMBER = {
  name: "A. Member",
  fullNamePlaceholder: "Member Full Name (Sample)",
  membershipId: "VLM-0000-SAMPLE",
  rank: "knight" as RankId,
  rankName: "Knight",
  joined: "— (sample)",
  status: "Active (sample state)",
  email: "member@example.velmont",
  phone: "+00 0000 0000 (sample)",
  attendanceRate: 86,
  attended: 18,
  totalMeetings: 21,
  standingNote: "Good standing (sample)",
};

export const SAMPLE_MEETINGS = [
  { title: "General Assembly — [Placeholder Title]", date: "Date to be confirmed", time: "19:00", venue: "The Great Hall (placeholder)", type: "Assembly" },
  { title: "Society Dinner — [Placeholder Title]", date: "Date to be confirmed", time: "19:30", venue: "Banquet Hall (placeholder)", type: "Dinner" },
  { title: "Council Session — [Placeholder Title]", date: "Date to be confirmed", time: "18:00", venue: "Council Chamber (placeholder)", type: "Council" },
];

export const SAMPLE_PAYMENTS = [
  { id: "INV-SAMPLE-001", description: "Annual Membership Subscription (sample)", date: "—", amount: "£0.00 (sample)", status: "Paid (sample)", method: "Card •••• 0000" },
  { id: "INV-SAMPLE-002", description: "Society Dinner Levy (sample)", date: "—", amount: "£0.00 (sample)", status: "Paid (sample)", method: "Card •••• 0000" },
  { id: "INV-SAMPLE-003", description: "Annual Membership Subscription (sample)", date: "—", amount: "£0.00 (sample)", status: "Outstanding (sample)", method: "—" },
];

export const SAMPLE_ATTENDANCE = [
  { meeting: "General Assembly (sample record)", date: "—", type: "Assembly", status: "Present" },
  { meeting: "Society Dinner (sample record)", date: "—", type: "Dinner", status: "Present" },
  { meeting: "Formation Session (sample record)", date: "—", type: "Formation", status: "Apologies" },
  { meeting: "General Assembly (sample record)", date: "—", type: "Assembly", status: "Present" },
  { meeting: "Charity Committee (sample record)", date: "—", type: "Committee", status: "Absent" },
  { meeting: "Society Dinner (sample record)", date: "—", type: "Dinner", status: "Present" },
];

export const SAMPLE_AWARDS = [
  { title: "Award Title (Sample)", citation: "Citation text will appear here once officially conferred. Sample interface state only.", date: "—" },
  { title: "Commendation (Sample)", citation: "Citation text will appear here once officially conferred. Sample interface state only.", date: "—" },
];

export const SAMPLE_PROMOTIONS = [
  { from: "Squire", to: "Knight", date: "—", note: "Sample promotion record — interface demonstration only." },
  { from: "Aspirant", to: "Squire", date: "—", note: "Sample promotion record — interface demonstration only." },
];

export const SAMPLE_NOTIFICATIONS = [
  { id: 1, title: "Announcement published (sample)", body: "A new announcement has been posted to the Society notice board.", time: "Sample timestamp", unread: true, kind: "Announcement" },
  { id: 2, title: "Meeting reminder (sample)", body: "The next General Assembly appears in your upcoming meetings.", time: "Sample timestamp", unread: true, kind: "Meeting" },
  { id: 3, title: "Ballot opened (sample)", body: "A proposal has been opened for ballot in the Voting section.", time: "Sample timestamp", unread: false, kind: "Voting" },
  { id: 4, title: "Payment receipt available (sample)", body: "A sample receipt is available in your payment history.", time: "Sample timestamp", unread: false, kind: "Payment" },
];

export const SAMPLE_PROPOSALS = [
  { id: 1, title: "[Sample Proposal] Adoption of the revised ceremonial calendar", proposer: "Proposed by: Office of the Council (sample)", status: "Open for ballot (sample)", closes: "Closing date to be confirmed", summary: "Sample proposal text. The full motion, supporting papers and constitutional references will be published here when an official ballot is called.", options: ["In Favour", "Against", "Abstain"], results: [62, 24, 14] },
  { id: 2, title: "[Sample Proposal] Charitable patronage for the coming year", proposer: "Proposed by: Office of the Council (sample)", status: "Open for ballot (sample)", closes: "Closing date to be confirmed", summary: "Sample proposal text. Members are invited to review the motion and cast a ballot. Results shown are illustrative interface samples, not official counts.", options: ["In Favour", "Against", "Abstain"], results: [48, 31, 21] },
  { id: 3, title: "[Sample Proposal] Restoration fund for the Great Hall", proposer: "Proposed by: Office of the Council (sample)", status: "Closed (sample)", closes: "Closed — sample", summary: "Sample closed proposal. The official result and minutes reference will be published here once ratified.", options: ["In Favour", "Against", "Abstain"], results: [78, 12, 10] },
];

export const SAMPLE_TICKETS = [
  { id: "SUP-SAMPLE-001", subject: "Membership card replacement (sample)", status: "Open", priority: "Standard", updated: "Sample timestamp", category: "Membership" },
  { id: "SUP-SAMPLE-002", subject: "Attendance record query (sample)", status: "Awaiting Reply", priority: "Standard", updated: "Sample timestamp", category: "Records" },
  { id: "SUP-SAMPLE-003", subject: "Payment receipt request (sample)", status: "Resolved", priority: "Low", updated: "Sample timestamp", category: "Payments" },
];

export const SAMPLE_TICKET_THREAD = [
  { from: "member", author: "A. Member (Sample)", time: "Sample timestamp", body: "Good evening. I am writing to request a replacement digital membership card, as the photograph on my current card requires updating. Please advise on the correct procedure. (Sample message — interface demonstration only.)" },
  { from: "office", author: "Society Office (Sample)", time: "Sample timestamp", body: "Thank you for your message. Replacement cards are issued by the Registrar's office. Once the member system is live, you will be able to upload a new photograph from your Membership Card page and request reissue here. (Sample reply — interface demonstration only.)" },
];
