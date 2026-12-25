"use server";
import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/utils/supabase/server";

const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://www.clickpayrich.site";
const cents = (f: FormData, k: string) => Math.round(Number(text(f, k)) * 100) || 0;

function done(path: string, error?: { message: string } | null, ok = "Saved"): never {
  revalidatePath(path);
  redirect(`${path}?msg=${encodeURIComponent(error ? error.message : ok)}`);
}

export async function signIn(f: FormData) {
  const db = await createClient();
  const email = text(f, "email").toLowerCase();
  const { error } = await db.auth.signInWithPassword({ email, password: String(f.get("password")) });
  if (error) done("/login", error);
  redirect("/dashboard");
}
export async function signUp(f: FormData) {
  const db = await createClient();
  const email = text(f, "email").toLowerCase();
  const { data, error } = await db.auth.signUp({
    email,
    password: String(f.get("password")),
    options: { emailRedirectTo: `${APP_URL}/auth/callback` }
  });
  if (error) done("/signup", error);
  if (data.session) redirect("/dashboard");
  done("/signup", null, "Check your email to confirm your account");
}
export async function signOut() {
  await (await createClient()).auth.signOut();
  redirect("/");
}
export async function addCampaign(f: FormData) {
  const db = await createClient();
  const { error } = await db.from("campaigns").insert({ name: text(f, "name"), url: text(f, "url"), daily_budget_cents: cents(f, "budget") });
  done("/dashboard", error && { message: "Check the fields: https:// address and a budget from $0.10 to $1000" }, "Campaign sent for review");
}
export async function updateCampaign(f: FormData) {
  const db = await createClient();
  const id = text(f, "id");
  const name = text(f, "name");
  const url = text(f, "url");
  const budget = cents(f, "budget");
  const { error } = await db.from("campaigns").update({ name, url, daily_budget_cents: budget }).eq("id", id);
  done("/dashboard", error && { message: "Failed to update campaign" }, "Campaign updated successfully");
}
export async function getLink(f: FormData) {
  const db = await createClient();
  const h = await headers();
  const ip = h.get("x-real-ip") || h.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const { data: { user } } = await db.auth.getUser();
  const { error } = await db.from("links").insert({ campaign: text(f, "campaign") });
  if (!error && user?.id) {
    const key = process.env.SUPABASE_SECRET_KEY;
    const ip_hash = key ? createHmac("sha256", key).update(ip).digest("hex") : null;
    if (ip_hash) { try { await db.rpc("record_publisher_ip", { p_ip_hash: ip_hash }); } catch { /* non-fatal */ } }
  }
  done("/dashboard", error && { message: "You already have this link, or the campaign is not active" }, "Link created");
}
export async function requestMoney(f: FormData) {
  const db = await createClient();
  const { error } = await db.rpc("request_money", { p_kind: text(f, "kind"), p_cents: cents(f, "amount"), p_details: text(f, "details") });
  done("/dashboard", error, "Request sent for review");
}
export async function setStatus(f: FormData) {
  const db = await createClient();
  const back = text(f, "back") === "/admin" ? "/admin" : "/dashboard";
  const { error } = await db.rpc("set_campaign_status", { p_id: text(f, "id"), p_status: text(f, "status") });
  done(back, error);
}
export async function decide(f: FormData) {
  const db = await createClient();
  const { error } = await db.rpc("decide_request", { p_id: text(f, "id"), p_approve: text(f, "ok") === "1" });
  done("/admin", error);
}
export async function testCredit() {
  const db = await createClient();
  const { error } = await db.rpc("add_test_credit");
  done("/admin", error, "$10 test credit added");
}
export async function sendReset(f: FormData) {
  const db = await createClient();
  const email = text(f, "email").toLowerCase();
  const { error } = await db.auth.resetPasswordForEmail(email, { redirectTo: `${APP_URL}/auth/reset` });
  if (error) done("/login", error);
  done("/login", null, "If that account exists, we sent a reset link. Open it in this same browser.");
}
export async function newPassword(f: FormData) {
  const db = await createClient();
  const { error } = await db.auth.updateUser({ password: String(f.get("password")) });
  if (error) done("/reset", error);
  done("/dashboard", null, "Password changed");
}
