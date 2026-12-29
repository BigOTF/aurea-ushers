"use server";
import { staffAuth } from "@/services/staff";
import { redirect } from "next/navigation";
import { z } from "zod";
export async function signIn(_: string, form: FormData) {
  const email = z
    .email()
    .max(254)
    .safeParse(String(form.get("email") || "").trim());
  const password = form.get("password");
  if (
    !email.success ||
    typeof password !== "string" ||
    !password ||
    password.length > 1024
  )
    return "Enter your work email and password.";
  const auth = staffAuth();
  if (!auth) return "Staff sign-in is not configured.";
  try {
    const { error } = await auth.signIn.email({ email: email.data, password });
    if (error) return "Sign-in failed. Check your email and password.";
  } catch {
    return "Sign-in is temporarily unavailable. Please try again.";
  }
  redirect("/staff");
}
export async function signOut() {
  const auth = staffAuth();
  if (auth) {
    try {
      const { error } = await auth.signOut();
      if (error) throw Error();
    } catch {
      redirect("/staff?signout=failed");
    }
  }
  redirect("/staff");
}
