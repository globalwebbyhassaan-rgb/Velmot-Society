/**
 * Print the exact auth redirect settings for Supabase.
 * Run: node supabase/verify-redirect-url.js
 */
const SITE = "https://velmot-society-01.vercel.app/";
console.log("\nSupabase Dashboard → Authentication → URL Configuration\n");
console.log("  Site URL:");
console.log(`    ${SITE}\n`);
console.log("  Redirect URLs (add all three):");
console.log(`    ${SITE}`);
console.log(`    ${SITE}#/auth/redirect`);
console.log(`    ${SITE}#/dashboard\n`);
console.log("  (A wildcard such as https://velmot-society-01.vercel.app/** also works.)\n");
console.log("The sign-up call sets emailRedirectTo to:");
console.log(`    ${SITE}\n`);
