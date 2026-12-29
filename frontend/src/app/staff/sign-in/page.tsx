import { redirect } from "next/navigation";
import { staffSession } from "@/services/staff";
import { Login } from "@/features/staff/login";
import { signOut } from "@/features/staff/actions";
import { Button } from "@/components/ui/button";
import { Wordmark } from "@/components/layout/brand";
import Link from "next/link";
import Image from "next/image";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Staff sign-in | Auréa Ushers",
  description: "Sign in to the Auréa Ushers team portal.",
  robots: { index: false, follow: false },
};
const titles = {
  login: "Staff sign-in",
  setup: "Staff sign-in",
  denied: "Access restricted",
  expired: "Session unavailable",
  offline: "Connection interrupted",
  ready: "Staff access",
};
const messages = {
  denied:
    "Your account has no active staff role. Contact your agency administrator.",
  expired:
    "Sign out and try again. If this continues, contact your administrator.",
  offline: "We couldn’t verify your access. Please retry.",
};
export default async function Staff({
  searchParams,
}: {
  searchParams: Promise<{ signout?: string; password?: string }>;
}) {
  const access = await staffSession();
  if (access.state === "ready") redirect("/staff");
  const setup =
    (await searchParams).password === "setup" && access.state === "login";
  return (
    <div className="grid min-h-svh md:grid-cols-2">
      <div className="relative hidden bg-black md:block">
        <Image
          src="/staff/briefing.webp"
          alt=""
          fill
          preload
          sizes="50vw"
          className="object-cover grayscale"
        />
      </div>
      <section className="mx-auto flex w-full max-w-lg flex-col px-7 py-10 md:px-12">
        <Link href="/" className="self-start">
          <Wordmark />
        </Link>
        <div className="my-auto py-16">
          <h1 className="text-4xl font-extrabold tracking-tight">
            {setup ? "Set password" : titles[access.state]}
          </h1>
          {access.state === "setup" || access.state === "login" ? (
            setup ? (
              <PasswordSetup />
            ) : (
              <>
                <Login configured={access.state === "login"} />
                {access.state === "login" && (
                  <Link
                    className="mt-6 block text-center text-sm font-semibold underline underline-offset-4"
                    href="/staff/sign-in?password=setup"
                  >
                    Set or reset password
                  </Link>
                )}
              </>
            )
          ) : (
            <>
              <p className="my-5 leading-7">{messages[access.state]}</p>
              {access.state === "offline" && (
                <a href="/staff" className="underline">
                  Retry
                </a>
              )}
              <form action={signOut}>
                <Button className="mt-7">Sign out</Button>
              </form>
            </>
          )}
          {(await searchParams).signout === "failed" && (
            <p role="alert">
              Sign-out failed. Retry before leaving this device.
            </p>
          )}
        </div>
        <Link href="/" className="text-sm underline underline-offset-4">
          Back to website
        </Link>
      </section>
    </div>
  );
}

import { PasswordSetup } from "@/features/staff/password-setup";
