"use client";
import { displayReference } from "@/utils/reference";
import { useRef, useState, useTransition } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { StaffShell } from "./shell";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/shared/form-error";
import { displayTime } from "@/utils/shifts";
import { manage } from "./manage-action";
import type { Applicant, Article, Change } from "@/types/management";
import { Editor } from "./editor";
export function Management({
  articles,
  applications,
  admin,
}: {
  articles?: Article[];
  applications?: Applicant[];
  admin: boolean;
}) {
  const list = useRef<HTMLDivElement>(null);
  const { scrollYProgress, scrollY } = useScroll({ container: list });
  const topFade = useTransform(scrollY, [0, 36], [0, 1]);
  const bottomFade = useTransform(scrollYProgress, [0.85, 1], [1, 0]);
  const [id, select] = useState("");
  const [message, report] = useState("");
  const [success, say] = useState("");
  const [pending, start] = useTransition();
  const current = articles?.find((row) => row.content.id === id);
  function save(change: Change) {
    say("");
    report("");
    start(async () => {
      const problem = await manage(change);
      report(problem);
      if (!problem) {
        if (change.section === "portfolio") select(change.data.id);
        say(
          change.section === "recruitment"
            ? "Decision saved"
            : change.data.published
              ? "Published"
              : "Draft saved",
        );
      }
    });
  }
  return (
    <StaffShell
      current={articles ? "Portfolio" : "Recruitment"}
      title={articles ? "Portfolio" : "Recruitment"}
      role={admin ? "admin" : "recruiter"}
    >
      <fieldset
        disabled={pending}
        className="grid min-w-0 items-start gap-5 md:grid-cols-[1fr_2fr] [&>div]:rounded-2xl [&>div]:bg-white [&>div]:p-5 [&>div]:shadow-sm"
      >
        <aside className="rounded-2xl bg-white p-3 shadow-sm">
          {articles && (
            <Button
              className="mb-3 w-full"
              onClick={() => {
                select("");
                report("");
                say("");
              }}
            >
              New plan
            </Button>
          )}
          <div className="relative">
            <motion.div
              aria-hidden
              style={{ opacity: topFade }}
              className="pointer-events-none absolute inset-x-0 top-0 z-10 h-7 bg-linear-to-b from-white to-transparent"
            />
            <div
              tabIndex={0}
              aria-label={articles ? "Event plans" : "Candidates"}
              role="region"
              ref={list}
              className="max-h-64 overflow-y-auto rounded-lg pb-5 md:max-h-[62vh]"
            >
              {!articles && !applications?.length && (
                <p>No applications yet.</p>
              )}
              {(
                articles?.map((a) => ({
                  key: a.content.id,
                  name: a.content.name,
                  status: a.published ? "Published" : "Draft",
                })) ??
                applications?.map((a) => ({
                  key: a.reference,
                  name: a.payload.name,
                  status: a.decision,
                })) ??
                []
              ).map((row) => (
                <motion.button
                  key={row.key}
                  whileTap={{ scale: 0.98 }}
                  aria-pressed={id === row.key}
                  className="flex w-full cursor-pointer flex-wrap items-center justify-between gap-2 rounded-lg border-b border-neutral-100 px-3 py-4 text-sm hover:bg-neutral-100 text-left wrap-anywhere aria-pressed:bg-black aria-pressed:text-white"
                  onClick={() => {
                    select(row.key);
                    report("");
                    say("");
                  }}
                >
                  <strong>{row.name}</strong>
                  <span className="block text-xs capitalize opacity-80">
                    {row.status}
                  </span>
                </motion.button>
              ))}
            </div>
            <motion.div
              aria-hidden
              style={{ opacity: bottomFade }}
              className="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-linear-to-t from-white to-transparent"
            />
          </div>
        </aside>
        <div className="min-w-0 wrap-anywhere">
          {articles ? (
            <Editor
              key={id + ":" + current?.version}
              article={current}
              save={save}
            />
          ) : (
            applications
              ?.filter((a) => a.reference === id)
              .map(({ payload: p, reference, decision, created }) => (
                <section key={reference} className="space-y-5">
                  <p className="font-mono text-sm">
                    {displayReference(reference)}
                  </p>
                  <h2 className="text-3xl font-bold">{p.name}</h2>
                  <p>
                    Applied {displayTime(created)} · {p.location}
                  </p>
                  <p>
                    <a className="underline" href={"mailto:" + p.email}>
                      {p.email}
                    </a>{" "}
                    · {p.phone}
                  </p>
                  <p>Availability · {p.availability}</p>
                  <p className="whitespace-pre-wrap">{p.message}</p>
                  <h3 className="font-bold">Internal decision</h3>
                  <div className="flex flex-wrap gap-2">
                    {[
                      "new",
                      "shortlisted",
                      "interview",
                      "accepted",
                      "declined",
                    ].map((to) => (
                      <motion.button
                        key={to}
                        aria-pressed={decision === to}
                        disabled={decision === to}
                        whileTap={{ scale: 0.96 }}
                        animate={{
                          backgroundColor:
                            decision === to ? "#111111" : "#ffffff",
                          color: decision === to ? "#ffffff" : "#111111",
                        }}
                        transition={{ duration: 0.4 }}
                        className="rounded-lg border px-4 py-3 text-sm font-bold capitalize"
                        onClick={() =>
                          save({
                            section: "recruitment",
                            data: { reference, from: decision, to },
                          })
                        }
                      >
                        {to}
                      </motion.button>
                    ))}
                  </div>
                  <p className="text-sm text-neutral-600">
                    Decisions don’t send email or grant staff access.
                  </p>
                </section>
              ))
          )}
          {!articles && !!applications?.length && !id && (
            <p>Select an application to review.</p>
          )}
          <FormError message={message} />
          <p role="status" className="mt-4 font-semibold">
            {pending ? "Saving…" : success}
          </p>
        </div>
      </fieldset>
    </StaffShell>
  );
}
