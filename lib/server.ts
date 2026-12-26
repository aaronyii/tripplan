import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { config } from "./config";

export async function client(writable = false) {
  const env = config();
  if (!env) redirect("/?notice=setup");
  const jar = await cookies();
  return createServerClient(env.url, env.key, {
    cookieOptions: { httpOnly: true, secure: env.site.startsWith("https:") },
    cookies: {
      getAll: () => jar.getAll(),
      setAll(items) {
        // Proxy refreshes cookies before Server Components render.
        if (writable) items.forEach(({ name, value, options }) => jar.set(name, value, options));
      },
    },
  });
}

export async function account(writable = false) {
  const db = await client(writable);
  const { data: { user } } = await db.auth.getUser();
  if (!user?.email_confirmed_at) redirect("/?notice=signin");
  return { db, user };
}
