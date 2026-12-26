import "./globals.css";

export const metadata = {
  title: "TripPlan | Plan together",
  description: "A shared space for planning trips with friends.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
