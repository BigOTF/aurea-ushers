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

export async function passwordSetup(
  _: { email: string; message: string; done: boolean },
  form: FormData,
) {
  const email = String(form.get("email") || "").trim();
  const confirm = form.has("otp");
  const fail = (message: string) => ({
    email: confirm ? email : "",
    message,
    done: false,
  });
  const auth = staffAuth();
  if (!auth || !z.email().max(254).safeParse(email).success)
    return fail("Check your work email.");
  try {
    if (!confirm) {
      const { error } = await auth.emailOtp.sendVerificationOtp({
        email,
        type: "forget-password",
      });
      if (error)
        return fail(
          "Couldn’t request a code. Try again later or contact your administrator.",
        );
      return { email, message: "", done: false };
    }
    const otp = String(form.get("otp") || "").trim();
    const password = String(form.get("password") || "");
    if (
      !otp ||
      otp.length > 16 ||
      password.length < 12 ||
      password.length > 128
    )
      return fail("Enter your code and a password of 12 to 128 characters.");
    if (password !== form.get("repeat"))
      return fail("Passwords don’t match. Enter the code and passwords again.");
    const { error } = await auth.emailOtp.resetPassword({
      email,
      otp,
      password,
    });
    if (error)
      return fail(
        "Couldn’t set your password. Check the code or request another.",
      );
    return { email: "", message: "", done: true };
  } catch {
    return fail("Password setup is unavailable. Please try again later.");
  }
}
