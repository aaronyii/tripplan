import Link from "next/link";
import { account } from "../../lib/server";
import { createTrip, rename, signOut } from "../actions";
import { Submit } from "../submit";

const messages = new Map([
  ["invalid", "Enter a name, destination and valid dates. End date must be on or after the start."],
  ["create", "Could not save your trip. Check your trips before trying again."],
  ["created", "Trip created. You’re the host."],
  ["profile", "Could not update your name. Please try again."],
  ["saved", "Display name saved."],
  ["logout", "Could not sign out. Please try again."],
]);

const format = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ view?: string; notice?: string }> }) {
  const { db, user } = await account();
  const [profile, trips] = await Promise.all([
    db.from("profiles").select("display_name").eq("id", user.id).single(),
    db.from("trips").select("id,name,start_date,end_date,status,timezone,trip_destinations(label,is_primary),trip_members(role)")
      .order("start_date"),
  ]);
  const { view, notice = "" } = await searchParams;
  const past = view === "past";
  const now = new Date();
  const visible = (trips.data ?? []).filter(trip => {
    const today = new Intl.DateTimeFormat("sv-SE", { timeZone: trip.timezone }).format(now);
    return (trip.status === "completed" || trip.end_date < today) === past;
  });
  if (past) visible.reverse();
  return (
    <main>
      <div className="row">
        <details>
          <summary>Profile · {profile.data?.display_name ?? "Traveler"}</summary>
          <form className="stack" action={rename}>
            <label>Display name<input name="name" required maxLength={60} defaultValue={profile.data?.display_name} /></label>
            <Submit>Save name</Submit>
          </form>
        </details>
        <form action={signOut}><Submit secondary>Sign out</Submit></form>
      </div>
      <h1>My trips</h1>
      {messages.has(notice) && <p role="status">{messages.get(notice)}</p>}
      {profile.error && <p role="alert">Your profile couldn’t be loaded.</p>}
      <details className="create" open={notice === "invalid" || notice === "create"}>
        <summary>＋ Create trip</summary>
        <form className="fields" action={createTrip}>
          <label>Trip name<input name="name" required maxLength={100} placeholder="Spring getaway" /></label>
          <label>Primary destination<input name="destination" required maxLength={120} placeholder="Kyoto, Japan" /></label>
          <label>Start date<input type="date" name="start" required /></label>
          <label>End date<input type="date" name="end" required /></label>
          <Submit>Save trip</Submit>
        </form>
      </details>
      <nav aria-label="Filter trips">
        <Link href="/dashboard" aria-current={!past ? "page" : undefined}>Active</Link>
        <Link href="/dashboard?view=past" aria-current={past ? "page" : undefined}>Past</Link>
      </nav>
      {trips.error ? <p role="alert">Trips couldn’t be loaded. Refresh to try again.</p> :
        !visible.length ? <section className="empty">
          <h2>{past ? "No past trips yet" : "Where to next?"}</h2>
          <p>{past ? "Trips appear here after their last day or when completed." : "Create a trip to start planning your next adventure."}</p>
        </section> :
        <div className="grid">{visible.map(trip => (
          <article key={trip.id}>
            <div className="cover" />
            <section>
              <small>{trip.trip_members[0]?.role} · {trip.status}</small>
              <h2>{trip.name}</h2>
              <p>{trip.trip_destinations.find(d => d.is_primary)?.label}</p>
              <span>{format.format(new Date(trip.start_date))} – {format.format(new Date(trip.end_date))}</span>
            </section>
          </article>
        ))}</div>}
    </main>
  );
}
