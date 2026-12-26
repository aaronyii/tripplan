import { redirect } from "next/navigation";
import { client } from "../../../lib/server";

export async function GET(request: Request) {
  const code = new URL(request.url).searchParams.get("code");
  if (code) {
    const db = await client(true);
    const { error } = await db.auth.exchangeCodeForSession(code);
    if (!error) redirect("/dashboard");
  }
  redirect("/?notice=callback");
}
