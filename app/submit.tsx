"use client";

import { useFormStatus } from "react-dom";

export function Submit({ children, secondary = false }: { children: string; secondary?: boolean }) {
  const { pending } = useFormStatus();
  return <button disabled={pending} className={secondary ? "secondary" : ""}>
    {pending ? "Working…" : children}
  </button>;
}
