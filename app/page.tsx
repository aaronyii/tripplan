import { ThemePicker } from "./theme-picker";

export default function Home() {
  return (
    <div className="shell">
      <header>
        <strong><span aria-hidden="true">✳</span> TripPlan</strong>
        <ThemePicker />
      </header>
      <main className="card">
        <div>
          <small>Coming soon</small>
          <h1>One trip.<br />One shared plan.</h1>
          <p>Gather your friends’ favorite places and build a day-by-day itinerary together.</p>
        </div>
        <svg viewBox="0 0 400 440" aria-hidden="true">
          <rect width="400" height="440" fill="#dbe8dc"/>
          <circle cx="275" cy="115" r="52" fill="#ffcd89"/>
          <path fill="#96b7a0" d="M0 215 125 75 310 285H0Z"/>
          <path fill="#faf9ef" d="m80 125 45-50 52 59-32-12-16 14-21-18Z"/>
          <path fill="#59866f" d="M0 264Q95 276 245 186T400 160V440H0Z"/>
          <path fill="#245746" d="M0 188Q125 228 204 286T400 303V440H0Z"/>
          <path fill="#f9edcf" d="M325 225C90 268 442 300 188 349Q65 373 54 440H175C138 378 395 364 318 307S243 248 325 225"/>
          <path fill="#aa492b" d="M325 225q-28-33-28-49a28 28 0 1 1 56 0q0 16-28 49"/>
          <circle cx="325" cy="176" r="10" fill="#fff9ed"/>
        </svg>
      </main>
    </div>
  );
}
