"use server";

import { redirect } from "next/navigation";
import { account, client } from "../lib/server";
import { config } from "../lib/config";

function field(form: FormData, key: string) {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function authenticate(form: FormData) {
  const db = await client(true);
  const email = field(form, "email");
  const password = form.get("password");
  const name = field(form, "name");
  const register = form.get("mode") === "register";
  const failure = register ? "/?register=1&notice=signup" : "/?notice=failed";
  if (!/^\S+@\S+\.\S+$/.test(email) || email.length > 254 || typeof password !== "string" ||
      !password || password.length > 256) redirect(failure);
  if (register) {
    if (!name || name.length > 60 || password.length < 8) redirect(failure);
    const { error } = await db.auth.signUp({
      email, password, options: {
        data: { display_name: name },
        emailRedirectTo: config()!.site + "/auth/callback",
      },
    });
    redirect(error ? failure : "/?notice=sent");
  }
  const { error } = await db.auth.signInWithPassword({ email, password });
  redirect(error ? failure : "/dashboard");
}

export async function google() {
  const env = config();
  if (!env?.google) redirect("/?notice=setup");
  const db = await client(true);
  const { data, error } = await db.auth.signInWithOAuth({
    provider: "google", options: { redirectTo: env.site + "/auth/callback" },
  });
  redirect(error ? "/?notice=failed" : data.url);
}

export async function signOut() {
  const db = await client(true);
  const { error } = await db.auth.signOut({ scope: "local" });
  redirect(error ? "/dashboard?notice=logout" : "/");
}

export async function rename(form: FormData) {
  const { db, user } = await account(true);
  const display_name = field(form, "name");
  if (!display_name || display_name.length > 60) redirect("/dashboard?notice=profile");
  const { error } = await db.from("profiles").update({ display_name }).eq("id", user.id).select("id").single();
  redirect(error ? "/dashboard?notice=profile" : "/dashboard?notice=saved");
}

function validDate(value: string) {
  const date = new Date(value);
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !value.startsWith("0000") &&
    Number.isFinite(date.valueOf()) && date.toISOString().slice(0,10) === value;
}

export async function createTrip(form: FormData) {
  const { db } = await account(true);
  const p_name = field(form, "name");
  const p_destination = field(form, "destination");
  const p_start = field(form, "start");
  const p_end = field(form, "end");
  if (!p_name || p_name.length > 100 || !p_destination || p_destination.length > 120 ||
    !validDate(p_start) || !validDate(p_end) || p_end < p_start) redirect("/dashboard?notice=invalid");
  const { error } = await db.rpc("create_trip", { p_name, p_destination, p_start, p_end });
  if (error) redirect("/dashboard?notice=create");
  const today = new Date().toISOString().slice(0,10);
  redirect("/dashboard?notice=created" + (p_end < today ? "&view=past" : ""));
}
