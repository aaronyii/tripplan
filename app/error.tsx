"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return <main><p role="alert">TripPlan is temporarily unavailable.</p><button onClick={reset}>Try again</button></main>;
}
