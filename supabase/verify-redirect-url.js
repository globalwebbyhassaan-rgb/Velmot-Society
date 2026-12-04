/**
 * Verify the EXACT redirect URL Supabase will send to Google.
 * Run:  node supabase/verify-redirect-url.js
 * Add the printed URL to Supabase → Authentication → URL Configuration
 * → Redirect URLs (one entry, exactly as printed — no extra slashes).
 */
const base = process.env.VERIFY_BASE_URL ?? "http://localhost:5173/";
const url = base.replace(/\/+$/, "") + "#/dashboard";
console.log("\nRegister this exact URL in Supabase → Auth → URL Configuration → Redirect URLs:\n");
console.log("   " + url + "\n");
console.log("Also ensure Google is enabled in Auth → Providers → Google\n");
