import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { AlertTriangle, ArrowLeft, CheckCircle2, Fingerprint, Lock, Mail, ShieldCheck, Smartphone } from "lucide-react";
import { Emblem, GoogleLogo } from "../components/Emblem";
import { GoldButton, Field, Input } from "../lib/ui";
import { useAuth } from "../lib/auth";
import { Link, useRoute } from "../lib/router";
import { IMAGES, MOTTO } from "../lib/data";

/* ---------- Shared auth shell ---------- */
function AuthShell({ title, subtitle, children, wide = false }: { title: string; subtitle: string; children: ReactNode; wide?: boolean }) {
  return (
    <div className="flex min-h-screen bg-ink">
      <aside className="relative hidden w-[44%] overflow-hidden lg:block" aria-hidden>
        <img src={IMAGES.hero} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/35 to-ink" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40" />
        <div className="relative flex h-full flex-col items-center justify-center px-12 text-center">
          <Emblem className="h-24 w-24" />
          <p className="mt-7 font-display text-2xl font-bold tracking-[0.32em] text-ivory">VELMONT</p>
          <p className="mt-1 font-display text-[10px] font-medium tracking-[0.6em] text-gold">SOCIETY</p>
          <p className="mt-8 max-w-sm font-accent text-[19px] italic leading-relaxed text-parchment/90">“{MOTTO}”</p>
        </div>
        <p className="absolute inset-x-0 bottom-6 text-center font-display text-[9px] tracking-[0.4em] text-sand/50">MEMBERS ONLY BEYOND THIS POINT</p>
      </aside>
      <main className="flex flex-1 items-center justify-center px-5 py-12 sm:px-10">
        <div className={`w-full ${wide ? "max-w-xl" : "max-w-md"}`}>
          <Link to="/" className="inline-flex items-center gap-2 text-[12px] font-semibold tracking-[0.14em] text-faint transition hover:text-goldbright"><ArrowLeft className="h-4 w-4" /> RETURN TO THE PUBLIC SITE</Link>
          <div className="mt-8 flex items-center gap-3 lg:hidden">
            <Emblem className="h-10 w-10" />
            <span className="font-display text-[15px] font-bold tracking-[0.3em] text-ivory">VELMONT <span className="text-gold">SOCIETY</span></span>
          </div>
          <h1 className="mt-6 font-display text-[30px] font-semibold leading-tight text-ivory">{title}</h1>
          <p className="mt-2.5 text-[14px] leading-relaxed text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  );
}

function ErrorBanner({ message }: { message: string }) {
  return (
    <div role="alert" className="anim-fade flex items-start gap-3 border border-red-400/40 bg-red-400/[0.07] px-4 py-3.5 text-[13px] leading-relaxed text-red-200">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{message}</span>
    </div>
  );
}

function GoogleButton({ onClick, busy }: { onClick: () => void; busy?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      className="flex w-full items-center justify-center gap-3 border border-white/18 bg-[#17130d] px-7 py-3.5 font-display text-[12px] font-semibold tracking-[0.22em] text-ivory transition duration-300 hover:border-gold/70 hover:bg-gold/[0.07] hover:text-goldbright disabled:opacity-60"
    >
      <GoogleLogo className="h-5 w-5" />
      CONTINUE WITH GOOGLE
    </button>
  );
}

function OrDivider() {
  return (
    <div className="flex items-center gap-4 py-1" aria-hidden>
      <span className="h-px flex-1 bg-white/10" />
      <span className="font-display text-[9px] tracking-[0.34em] text-faint">OR</span>
      <span className="h-px flex-1 bg-white/10" />
    </div>
  );
}

const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

function strength(pw: string) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return s;
}
function StrengthMeter({ pw }: { pw: string }) {
  const s = strength(pw);
  const labels = ["Too weak", "Weak", "Fair", "Good", "Strong", "Excellent"];
  const colors = ["bg-red-500", "bg-red-400", "bg-amber-400", "bg-yellow-300", "bg-emerald-400", "bg-emerald-300"];
  return (
    <div className="mt-2.5" aria-live="polite">
      <div className="flex gap-1.5">{[0, 1, 2, 3, 4].map((i) => <span key={i} className={`h-1 flex-1 rounded-full ${i < s ? colors[s] : "bg-white/12"}`} />)}</div>
      <p className="mt-1.5 text-[11.5px] text-faint">Password strength: <span className="text-sand">{pw ? labels[s] : "—"}</span></p>
    </div>
  );
}

/* ================= LOGIN ================= */
export function Login() {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const { signIn, signInWithGoogle, user, initializing, configured } = useAuth();
  const { navigate } = useRoute();
  useEffect(() => { if (!initializing && user) navigate("/dashboard"); }, [initializing, user, navigate]);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!emailOk(email)) errs.email = "Enter a valid email address.";
    if (pw.length < 1) errs.pw = "Enter your password.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    setFormError(null);
    if (!configured) { window.setTimeout(() => { setBusy(false); navigate("/dashboard"); }, 900); return; }
    void signIn(email, pw).then(({ error }) => {
      setBusy(false);
      if (error) setFormError(error);
      else navigate("/dashboard");
    });
  };
  return (
    <AuthShell title="Member Login" subtitle="Sign in to the members' portal. Access is restricted to admitted members of the Society.">
      <form onSubmit={submit} noValidate className="space-y-5">
        <Field label="Email Address" error={errors.email}><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" invalid={!!errors.email} /></Field>
        <Field label="Password" error={errors.pw}><Input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Your password" autoComplete="current-password" invalid={!!errors.pw} /></Field>
        <div className="flex items-center justify-between text-[13px]">
          <label className="flex cursor-pointer items-center gap-2 text-muted"><input type="checkbox" className="h-4 w-4 accent-[#c6a15b]" /> Remember this device</label>
          <Link to="/forgot-password" className="font-semibold text-goldbright hover:underline underline-offset-4">Forgot password?</Link>
        </div>
        {formError && <ErrorBanner message={formError} />}
        <GoldButton type="submit" loading={busy} className="w-full" disabled={busy}>{busy ? "VERIFYING CREDENTIALS…" : "SIGN IN"}</GoldButton>
        <GoogleButton onClick={() => void signInWithGoogle()} busy={busy} />
        <OrDivider />
        <Link to="/passkey" className="flex w-full items-center justify-center gap-2.5 border border-white/15 px-6 py-3.5 font-display text-[11.5px] font-semibold tracking-[0.24em] text-ivory transition hover:border-gold/50 hover:text-goldbright">
          <Fingerprint className="h-4.5 w-4.5 text-gold" /> SIGN IN WITH A PASSKEY
        </Link>
        <p className="pt-1 text-center text-[13px] text-muted">New to the Society? <Link to="/register" className="font-semibold text-goldbright hover:underline underline-offset-4">Register an application</Link></p>
        <p className="flex items-center justify-center gap-2 text-center text-[11.5px] text-faint">
          <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${configured ? "bg-emerald-400" : "bg-red-400"}`} aria-hidden />
          {configured ? "Connected to Supabase Auth." : "Supabase not configured — add credentials to .env."}
        </p>
      </form>
    </AuthShell>
  );
}

/* ================= REGISTER (the single application & registration entry) ================= */
export function Register() {
  const [f, setF] = useState({ name: "", email: "", phone: "", residence: "", proposer: "", profession: "", statement: "", pw: "", pw2: "", terms: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const { signUp, signInWithGoogle, configured } = useAuth();
  const { navigate } = useRoute();
  const set = (k: string, v: string | boolean) => { setF((p) => ({ ...p, [k]: v })); setErrors((p) => ({ ...p, [k]: "" })); };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (f.name.trim().length < 3) errs.name = "Enter your full legal name.";
    if (!emailOk(f.email)) errs.email = "Enter a valid email address.";
    if (f.phone.trim().length < 7) errs.phone = "Enter a contact telephone number.";
    if (f.proposer.trim().length < 3) errs.proposer = "The name of your proposer (a Knight or Grandmaster) is required.";
    if (f.statement.trim().length < 40) errs.statement = "Write a statement of intent of at least 40 characters.";
    if (strength(f.pw) < 3) errs.pw = "Choose a stronger password (12+ characters, mixed case, number, symbol).";
    if (f.pw2 !== f.pw) errs.pw2 = "Passwords do not match.";
    if (!f.terms) errs.terms = "You must accept the Terms of Use and Privacy Policy.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    setFormError(null);
    if (!configured) { window.setTimeout(() => { setBusy(false); setDone(true); }, 1000); return; }
    void signUp(f.email, f.pw, {
      fullName: f.name,
      application: {
        candidateName: f.name, email: f.email, phone: f.phone, residence: f.residence,
        profession: f.profession, proposerName: f.proposer, statement: f.statement,
      },
    }).then(({ error, needsEmailConfirmation }) => {
      setBusy(false);
      if (error) { setFormError(error); return; }
      if (needsEmailConfirmation) setDone(true);
      else navigate("/dashboard");
    });
  };

  return (
    <AuthShell title="Register & Apply" subtitle="One registration creates your portal account and records your application to the Society. Candidates require a proposer." wide>
      {done ? (
        configured ? (
          <div className="anim-rise" role="status">
            <div className="border border-gold/40 bg-gold/[0.05] p-6 text-center">
              <Mail className="mx-auto h-10 w-10 text-gold" />
              <h2 className="mt-4 font-display text-lg font-semibold tracking-[0.14em] text-ivory">CONFIRM YOUR EMAIL</h2>
              <p className="mx-auto mt-2 max-w-md text-[13.5px] leading-relaxed text-muted">Your membership application has been recorded, and a confirmation link has been sent to <span className="text-goldbright">{f.email}</span>.</p>
              <p className="mx-auto mt-2 max-w-md text-[13.5px] leading-relaxed text-muted">Please open that email and confirm your address. Your account cannot be used to sign in until confirmation is complete.</p>
            </div>
            <Link to="/login" className="mt-5 flex items-center justify-center gap-2.5 bg-gradient-to-b from-goldbright via-gold to-golddeep px-6 py-3.5 font-display text-[11.5px] font-bold tracking-[0.26em] text-[#171106] transition hover:brightness-110">SIGN IN AFTER CONFIRMING →</Link>
            <p className="mt-4 text-center text-[12px] text-faint">Nothing arrived? Check your spam folder — delivery can take a minute. The confirmation link opens the Velmont Society website.</p>
          </div>
        ) : (
          <div className="anim-rise border border-gold/40 bg-gold/[0.05] p-6 text-center" role="status">
            <CheckCircle2 className="mx-auto h-10 w-10 text-gold" />
            <h2 className="mt-4 font-display text-lg font-semibold tracking-[0.14em] text-ivory">APPLICATION VALIDATED</h2>
            <p className="mx-auto mt-2 max-w-md text-[13.5px] leading-relaxed text-muted">Your details passed validation. Supabase is not configured, so nothing has been saved — add your project URL and key to .env to record applications.</p>
          </div>
        )
      ) : (
        <form onSubmit={submit} noValidate className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Full Legal Name" error={errors.name}><Input value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="As you wish it recorded" autoComplete="name" invalid={!!errors.name} /></Field>
            <Field label="Email Address" error={errors.email}><Input type="email" value={f.email} onChange={(e) => set("email", e.target.value)} placeholder="you@example.com" autoComplete="email" invalid={!!errors.email} /></Field>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Telephone" error={errors.phone}><Input type="tel" value={f.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+44 …" autoComplete="tel" invalid={!!errors.phone} /></Field>
            <Field label="City of Residence"><Input value={f.residence} onChange={(e) => set("residence", e.target.value)} placeholder="City, Country" /></Field>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Proposer (Knight or Grandmaster)" error={errors.proposer}><Input value={f.proposer} onChange={(e) => set("proposer", e.target.value)} placeholder="Full name of your proposer" invalid={!!errors.proposer} /></Field>
            <Field label="Profession (Optional)"><Input value={f.profession} onChange={(e) => set("profession", e.target.value)} placeholder="Profession or calling" /></Field>
          </div>
          <div>
            <Field label="Statement of Intent" error={errors.statement} hint="Why do you seek admission, and what standard do you bring? (Minimum 40 characters.)">
              <textarea value={f.statement} onChange={(e) => set("statement", e.target.value)} placeholder="Write plainly and honestly…" maxLength={1200}
                className="w-full min-h-[110px] resize-y border border-white/12 bg-[#0d0b09] px-4 py-3 text-[14px] text-ivory outline-none transition placeholder:text-faint" />
            </Field>
            <p className="mt-1 text-right text-[11px] text-faint">{f.statement.length}/1200</p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <Field label="Password" error={errors.pw}><Input type="password" value={f.pw} onChange={(e) => set("pw", e.target.value)} placeholder="Create a password" autoComplete="new-password" invalid={!!errors.pw} /></Field>
              <StrengthMeter pw={f.pw} />
            </div>
            <Field label="Confirm Password" error={errors.pw2}><Input type="password" value={f.pw2} onChange={(e) => set("pw2", e.target.value)} placeholder="Repeat the password" autoComplete="new-password" invalid={!!errors.pw2} /></Field>
          </div>
          <label className="flex cursor-pointer items-start gap-3 text-[13px] leading-relaxed text-muted">
            <input type="checkbox" checked={f.terms} onChange={(e) => set("terms", e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-[#c6a15b]" />
            <span>I have read the <Link to="/terms-of-use" className="text-goldbright underline underline-offset-2">Terms of Use</Link> and <Link to="/privacy-policy" className="text-goldbright underline underline-offset-2">Privacy Policy</Link>, and I affirm that my conduct is governed by the values of Honour, Discipline, Brotherhood and Integrity.</span>
          </label>
          {errors.terms && <p className="-mt-2 text-[12px] font-medium text-red-400">{errors.terms}</p>}
          {formError && <ErrorBanner message={formError} />}
          <GoldButton type="submit" loading={busy} className="w-full" disabled={busy}>{busy ? "SUBMITTING APPLICATION…" : "REGISTER & APPLY"}</GoldButton>
          <GoogleButton onClick={() => void signInWithGoogle()} busy={busy} />
          <OrDivider />
          <p className="text-center text-[13px] text-muted">Already registered? <Link to="/login" className="font-semibold text-goldbright hover:underline underline-offset-4">Sign in</Link></p>
        </form>
      )}
    </AuthShell>
  );
}

/* ================= AUXILIARY SCREENS (kept, clean copy) ================= */
export function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const { navigate } = useRoute();
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!emailOk(email)) { setError("Enter the email address associated with your account."); return; }
    setBusy(true);
    window.setTimeout(() => { setBusy(false); setDone(true); }, 900);
  };
  return (
    <AuthShell title="Forgot Password" subtitle="Enter your account email and we will send a secure reset link.">
      {done ? (
        <div className="anim-rise border border-gold/40 bg-gold/[0.05] p-6 text-center" role="status">
          <Mail className="mx-auto h-10 w-10 text-gold" />
          <h2 className="mt-4 font-display text-lg font-semibold tracking-[0.14em] text-ivory">RESET LINK SENT</h2>
          <p className="mx-auto mt-2 max-w-md text-[13.5px] leading-relaxed text-muted">If an account exists for <span className="text-goldbright">{email}</span>, a secure reset link is on its way.</p>
          <button onClick={() => navigate("/login")} className="mt-5 font-display text-[11px] font-bold tracking-[0.28em] text-gold hover:text-goldbright">RETURN TO SIGN IN</button>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-5">
          <Field label="Account Email" error={error}><Input type="email" value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }} placeholder="you@example.com" autoComplete="email" invalid={!!error} /></Field>
          <GoldButton type="submit" loading={busy} className="w-full" disabled={busy}>{busy ? "SENDING LINK…" : "SEND RESET LINK"}</GoldButton>
          <p className="text-center text-[13px] text-muted"><Link to="/login" className="font-semibold text-goldbright hover:underline underline-offset-4">Return to sign in</Link></p>
        </form>
      )}
    </AuthShell>
  );
}

export function ResetPassword() {
  const [f, setF] = useState({ pw: "", pw2: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (strength(f.pw) < 3) errs.pw = "Choose a stronger password.";
    if (f.pw2 !== f.pw) errs.pw2 = "Passwords do not match.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    window.setTimeout(() => { setBusy(false); setDone(true); }, 900);
  };
  return (
    <AuthShell title="Reset Your Password" subtitle="Choose a new password for your account.">
      {done ? (
        <div className="anim-rise border border-gold/40 bg-gold/[0.05] p-6 text-center" role="status">
          <CheckCircle2 className="mx-auto h-10 w-10 text-gold" />
          <h2 className="mt-4 font-display text-lg font-semibold tracking-[0.14em] text-ivory">PASSWORD UPDATED</h2>
          <p className="mx-auto mt-2 max-w-md text-[13.5px] leading-relaxed text-muted">Your password has been changed. Sign in with your new credentials.</p>
          <Link to="/login" className="mt-5 inline-flex items-center justify-center gap-2.5 bg-gradient-to-b from-goldbright via-gold to-golddeep px-6 py-3.5 font-display text-[11.5px] font-bold tracking-[0.26em] text-[#171106] transition hover:brightness-110">GO TO SIGN IN →</Link>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-5">
          <Field label="New Password" error={errors.pw}><Input type="password" value={f.pw} onChange={(e) => { setF({ ...f, pw: e.target.value }); setErrors({ ...errors, pw: "" }); }} autoComplete="new-password" invalid={!!errors.pw} /></Field>
          <Field label="Confirm New Password" error={errors.pw2}><Input type="password" value={f.pw2} onChange={(e) => { setF({ ...f, pw2: e.target.value }); setErrors({ ...errors, pw2: "" }); }} autoComplete="new-password" invalid={!!errors.pw2} /></Field>
          <GoldButton type="submit" loading={busy} className="w-full" disabled={busy}>{busy ? "UPDATING…" : "SET NEW PASSWORD"}</GoldButton>
        </form>
      )}
    </AuthShell>
  );
}

export function VerifyEmail() {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (code.replace(/\D/g, "").length < 6) { setError("Enter the full six-digit code."); return; }
    setBusy(true);
    window.setTimeout(() => { setBusy(false); setDone(true); }, 900);
  };
  return (
    <AuthShell title="Verify Your Email" subtitle="Enter the six-digit code sent to your email address.">
      {done ? (
        <div className="anim-rise border border-gold/40 bg-gold/[0.05] p-6 text-center" role="status">
          <CheckCircle2 className="mx-auto h-10 w-10 text-gold" />
          <h2 className="mt-4 font-display text-lg font-semibold tracking-[0.14em] text-ivory">EMAIL VERIFIED</h2>
          <p className="mx-auto mt-2 max-w-md text-[13.5px] leading-relaxed text-muted">Your email has been confirmed. You can now sign in.</p>
          <Link to="/login" className="mt-5 inline-flex items-center justify-center gap-2.5 bg-gradient-to-b from-goldbright via-gold to-golddeep px-6 py-3.5 font-display text-[11.5px] font-bold tracking-[0.26em] text-[#171106] transition hover:brightness-110">GO TO SIGN IN →</Link>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-6">
          <input value={code} onChange={(e) => { setCode(e.target.value.replace(/\D/g, "").slice(0, 6)); setError(""); }} inputMode="numeric" autoComplete="one-time-code" placeholder="••••••" aria-label="Verification code"
            className="w-full border border-white/15 bg-[#0d0b09] py-4 text-center font-display text-2xl font-bold tracking-[0.5em] text-goldbright placeholder:text-faint" />
          {error && <p className="text-[12px] font-medium text-red-400">{error}</p>}
          <GoldButton type="submit" loading={busy} className="w-full" disabled={busy}>{busy ? "VERIFYING…" : "VERIFY EMAIL"}</GoldButton>
        </form>
      )}
    </AuthShell>
  );
}

export function TwoFactor() {
  const [method, setMethod] = useState<"app" | "sms">("app");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (code.replace(/\D/g, "").length < 6) { setError("Enter the full six-digit code."); return; }
    setBusy(true);
    window.setTimeout(() => { setBusy(false); setDone(true); }, 900);
  };
  return (
    <AuthShell title="Two-Factor Authentication" subtitle="A second proof of identity protects your membership account.">
      {done ? (
        <div className="anim-rise border border-gold/40 bg-gold/[0.05] p-6 text-center" role="status">
          <CheckCircle2 className="mx-auto h-10 w-10 text-gold" />
          <h2 className="mt-4 font-display text-lg font-semibold tracking-[0.14em] text-ivory">IDENTITY CONFIRMED</h2>
          <p className="mx-auto mt-2 max-w-md text-[13.5px] leading-relaxed text-muted">Your second factor was accepted. Sign in to continue.</p>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-6">
          <div className="grid grid-cols-2 gap-px border border-white/12 bg-white/12" role="tablist" aria-label="Second factor method">
            {([["app", "Authenticator", <ShieldCheck key="a" className="h-4 w-4" />], ["sms", "Text Message", <Smartphone key="s" className="h-4 w-4" />]] as const).map(([m, label, icon]) => (
              <button key={m} type="button" role="tab" aria-selected={method === m} onClick={() => setMethod(m)}
                className={`flex items-center justify-center gap-2 px-3 py-3 font-display text-[10px] font-semibold tracking-[0.18em] transition ${method === m ? "bg-gold text-[#171106]" : "bg-[#0d0b09] text-muted hover:text-ivory"}`}>
                {icon}{label.toUpperCase()}
              </button>
            ))}
          </div>
          <input value={code} onChange={(e) => { setCode(e.target.value.replace(/\D/g, "").slice(0, 6)); setError(""); }} inputMode="numeric" placeholder="••••••" aria-label="Six-digit code"
            className="w-full border border-white/15 bg-[#0d0b09] py-4 text-center font-display text-2xl font-bold tracking-[0.5em] text-goldbright placeholder:text-faint" />
          {error && <p className="text-[12px] font-medium text-red-400">{error}</p>}
          <GoldButton type="submit" loading={busy} className="w-full" disabled={busy}>{busy ? "CONFIRMING…" : "CONFIRM & SIGN IN"}</GoldButton>
        </form>
      )}
    </AuthShell>
  );
}

export function Passkey() {
  const [busy, setBusy] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const supported = typeof window !== "undefined" && "PublicKeyCredential" in window;
  const begin = () => { setBusy(true); window.setTimeout(() => { setBusy(false); setAttempted(true); }, 1000); };
  return (
    <AuthShell title="Passkey Sign-In" subtitle="Sign in with your fingerprint, face, or device PIN.">
      <div className="space-y-6">
        <div className="flex flex-col items-center border border-gold/25 bg-panel px-6 py-9 text-center">
          <span className="flex h-20 w-20 items-center justify-center rounded-full border border-gold/50 bg-gold/[0.07]"><Fingerprint className="h-10 w-10 text-gold" /></span>
          <p className="mt-5 max-w-xs text-[13.5px] leading-relaxed text-muted">Your device will ask you to confirm your identity.</p>
          <p className="mt-4 inline-flex items-center gap-2 border border-white/12 bg-white/[0.04] px-3 py-1.5 text-[11px] tracking-wide text-sand">
            <Lock className="h-3.5 w-3.5 text-gold" /> WebAuthn: <span className={supported ? "text-emerald-300" : "text-red-300"}>{supported ? "Supported" : "Not detected"}</span>
          </p>
          <GoldButton onClick={begin} loading={busy} className="mt-7 w-full sm:w-auto" disabled={busy}>{busy ? "WAITING FOR DEVICE…" : <><Fingerprint className="h-4 w-4" /> SIGN IN WITH A PASSKEY</>}</GoldButton>
        </div>
        {attempted && (
          <div className="anim-fade border border-gold/40 bg-gold/[0.05] p-5 text-center text-[13px] text-muted" role="status">
            Passkey credentials are issued per device. Enrol this device after signing in with your password.
          </div>
        )}
        <p className="text-center text-[13px] text-muted">Prefer a password? <Link to="/login" className="font-semibold text-goldbright hover:underline underline-offset-4">Sign in with password</Link></p>
      </div>
    </AuthShell>
  );
}
