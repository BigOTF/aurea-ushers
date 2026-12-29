import Link from "next/link";
import { wrap } from "@/components/layout/brand";
import { displayTime } from "@/utils/shifts";
type Entry = {
  at: string;
  actor: string | null;
  kind: string;
  action: string;
  target: string;
  delivery: string | null;
  detail: null | { from?: string; to?: string; reason?: string };
};
export function Activity({ rows }: { rows: Entry[] }) {
  return (
    <section className={wrap + " py-10"}>
      <Link
        href="/staff"
        className="text-sm font-bold underline underline-offset-4"
      >
        Back to inbox
      </Link>
      <h1 className="mt-8 text-4xl font-extrabold tracking-tight">
        Activity log
      </h1>
      <p className="my-5 text-sm text-neutral-600">
        Latest 200 changes · Lagos time
      </p>
      {!rows.length && <p>No activity yet.</p>}
      {rows.map((row, i) => (
        <article
          key={i}
          className="grid gap-2 border-t border-neutral-300 py-5 text-sm wrap-anywhere md:grid-cols-[1fr_2fr_2fr_1fr]"
        >
          <time dateTime={row.at}>{displayTime(row.at)}</time>
          <div>
            <strong className="capitalize">
              {row.kind} · {row.action.split(":")[0]}
            </strong>
            <p>{row.target}</p>
            {row.action.includes(":") && (
              <p>Usher · {row.action.split(":")[1]}</p>
            )}
            {row.detail?.reason && <p>{row.detail.reason}</p>}
            {row.detail?.to && (
              <p>
                {row.action === "rescheduled"
                  ? displayTime(row.detail.from!) +
                    " → " +
                    displayTime(row.detail.to)
                  : row.detail.from + " → " + row.detail.to}
              </p>
            )}
          </div>
          <span>{row.actor ? "Staff · " + row.actor : "Public form"}</span>
          <span>{row.delivery && "Email · " + row.delivery}</span>
        </article>
      ))}
    </section>
  );
}
