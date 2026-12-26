import "./globals.css";
import { ThemePicker } from "./theme-picker";

export const metadata = {
  title: "TripPlan | Plan together",
  description: "A shared space for planning trips with friends.",
  referrer: "no-referrer",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><div className="shell">
    <header>
      <strong><span aria-hidden="true">✳</span> TripPlan</strong>
      <ThemePicker />
    </header>
    {children}
  </div></body></html>;
}
