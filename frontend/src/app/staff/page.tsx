import { redirect } from "next/navigation";
import { Activity } from "@/features/staff/activity";
import { Management } from "@/features/staff/management";
import { operationsRequest } from "@/services/operations";
import { Workspace } from "@/features/staff/workspace";
import { overview } from "@/services/operations";
import { lagosToday } from "@/utils/dates";
import { staffSession } from "@/services/staff";
import { signOut } from "@/features/staff/actions";
import { Button } from "@/components/ui/button";
import Link from "next/link";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Staff workspace | Auréa Ushers",
  description: "Manage event bookings, staffing and client requests.",
  robots: { index: false, follow: false },
};
export default async function Staff({
  searchParams,
}: {
  searchParams: Promise<{ signout?: string; view?: string }>;
}) {
  const access = await staffSession();
  if (access.state !== "ready") redirect("/staff/sign-in");
  const view = (await searchParams).view;
  if (view === "activity" && access.permissions.includes("access")) {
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
    view === "portfolio" ||
    view === "recruitment" ||
    access.role === "recruiter"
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
  if (access.permissions.includes("bookings")) {
    const data = await overview();
    if (data)
      return (
        <Workspace
          initialTab={
            view === "calendar"
              ? "Calendar"
              : view === "team"
                ? "Team"
                : "Inbox"
          }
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
  return <Link href="/staff/sign-in">Access restricted</Link>;
}
