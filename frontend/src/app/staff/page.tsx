import { Activity } from "@/features/staff/activity";
import { Management } from "@/features/staff/management";
import { operationsRequest } from "@/services/operations";
import { Workspace } from "@/features/staff/workspace";
import { overview } from "@/services/operations";
import { lagosToday } from "@/utils/dates";
import { staffSession } from "@/services/staff";
import { Login } from "@/features/staff/login";
import { signOut } from "@/features/staff/actions";
import { Button } from "@/components/ui/button";
import { Wordmark } from "@/components/layout/brand";
import Link from "next/link";
import Image from "next/image";
import { Check } from "lucide-react";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Staff access | Auréa Ushers",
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
  searchParams: Promise<{ signout?: string; view?: string }>;
}) {
  const access = await staffSession();
  const view = (await searchParams).view;
  if (
    access.state === "ready" &&
    view === "activity" &&
    access.permissions.includes("access")
  ) {
    const response = await operationsRequest(undefined, "activity").catch(
      () => null,
    );
    return response?.ok ? (
      <Activity rows={await response.json()} />
    ) : (
      <Link href="/staff">Activity unavailable. Return to staff</Link>
    );
  }
  if (
    access.state === "ready" &&
    (view === "portfolio" ||
      view === "recruitment" ||
      access.role === "recruiter")
  ) {
    const section = view === "portfolio" ? "portfolio" : "recruitment";
    if (!access.permissions.includes(section))
      return <Link href="/staff">Access restricted · Return to staff</Link>;
    const response = await operationsRequest(undefined, section).catch(
      () => null,
    );
    if (!response?.ok)
      return <Link href="/staff">Unable to load records. Return to staff</Link>;
    const rows = await response.json();
    return (
      <Management
        key={section}
        admin={access.role === "admin"}
        articles={section === "portfolio" ? rows : undefined}
        applications={section === "recruitment" ? rows : undefined}
      />
    );
  }
  if (access.state === "ready" && access.permissions.includes("bookings")) {
    const data = await overview();
    if (data)
      return (
        <Workspace
          role={access.role}
          data={data}
          today={lagosToday()}
          initialTime={data.asOf}
          failed={(await searchParams).signout === "failed"}
        />
      );
    return (
      <section className="mx-auto max-w-lg p-10">
        <h1 className="text-2xl font-bold">Inbox unavailable</h1>
        <a className="my-5 block underline" href="/staff">
          Retry
        </a>
        <form action={signOut}>
          <Button>Sign out</Button>
        </form>
      </section>
    );
  }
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
            {titles[access.state]}
          </h1>
          {access.state === "setup" || access.state === "login" ? (
            <Login configured={access.state === "login"} />
          ) : (
            <>
              {access.state === "ready" ? (
                <>
                  <p className="my-6 font-bold capitalize">{access.role}</p>
                  <ul>
                    {access.permissions.map((p) => (
                      <li
                        key={p}
                        className="flex items-center gap-3 border-t border-neutral-200 py-3 capitalize"
                      >
                        <Check size={16} />
                        {p}
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="my-5 leading-7">{messages[access.state]}</p>
              )}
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
