import Link from "next/link";
import { redirect } from "next/navigation";
import { config } from "../lib/config";
import { client } from "../lib/server";
import { authenticate, google } from "./actions";
import { Submit } from "./submit";

const messages = new Map([
  ["sent", "Check your inbox. Open the confirmation link in this browser to finish signing up."],
  ["signup", "Could not register. Check your details or try signing in."],
  ["failed", "Sign-in failed. Check your details and confirm your email first."],
  ["signin", "Please sign in to see your trips."],
  ["callback", "That link could not be verified. Try signing in again in the original browser."],
  ["setup", "Sign-in is unavailable until this workspace is configured."],
]);

export default async function Home({ searchParams }: { searchParams: Promise<{ register?: string; notice?: string }> }) {
  const env = config();
  if (env && (await (await client()).auth.getUser()).data.user?.email_confirmed_at) redirect("/dashboard");
  const params = await searchParams;
  const register = params.register === "1";
  const message = messages.get(params.notice ?? "");
  return (
    <main className="card welcome">
      <section className="intro">
        <h1>One trip.<br />One shared plan.</h1>
        <p>Gather your friends’ favorite places and build a day-by-day itinerary together.</p>
      </section>
      <section className="panel">
        <h2>{register ? "Create your account" : "Sign in to TripPlan"}</h2>
        {!env ? <p role="status">Preview mode. Connect Supabase to enable sign-in and registration.</p> :
          message && <p role="status">{message}</p>}
        {env?.google && <form action={google}><Submit secondary>Continue with Google</Submit></form>}
        <form action={authenticate} className="stack">
          <fieldset disabled={!env} className="stack">
            <input type="hidden" name="mode" value={register ? "register" : "login"} />
            {register && <label>Display name<input name="name" autoComplete="nickname" maxLength={60} required /></label>}
            <label>Email<input type="email" name="email" autoComplete="email" maxLength={254} required /></label>
            <label>Password<input type="password" name="password" autoComplete={register ? "new-password" : "current-password"}
              minLength={register ? 8 : 1} maxLength={256} required /></label>
            {register && <span>Use at least 8 characters. We’ll email a confirmation link.</span>}
            <Submit>{register ? "Create account" : "Sign in"}</Submit>
          </fieldset>
        </form>
        <Link href={register ? "/" : "/?register=1"}>{register ? "Back to sign in" : "Create an account"}</Link>
      </section>
    </main>
  );
}
