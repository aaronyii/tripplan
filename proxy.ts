import { createServerClient } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";
import { config as settings } from "./lib/config";

export async function proxy(request: NextRequest) {
  const env = settings();
  if (!env) return NextResponse.next();
  let response = NextResponse.next({ request });
  const db = createServerClient(env.url, env.key, {
    cookieOptions: { httpOnly: true, secure: env.site.startsWith("https:") },
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(items, headers) {
        items.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        items.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers).forEach(([name, value]) => response.headers.set(name, value));
      },
    },
  });
  await db.auth.getClaims();
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = { matcher: ["/", "/dashboard/:path*"] };
