export function config() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const site = process.env.SITE_URL;
  if (!url || !key || !site) return null;
  try {
    for (const value of [url, site]) {
      const parsed = new URL(value);
      if (parsed.origin !== value || (parsed.protocol !== "https:" &&
        !(parsed.protocol === "http:" && ["localhost", "127.0.0.1"].includes(parsed.hostname)))) return null;
    }
    return { url, key, site, google: process.env.GOOGLE_AUTH_ENABLED === "true" };
  } catch { return null; }
}
