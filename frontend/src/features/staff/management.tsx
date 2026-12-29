"use client";
import { useState, useTransition } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Wordmark, wrap } from "@/components/layout/brand";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/shared/form-error";
import { displayTime } from "@/utils/shifts";
import { signOut } from "./actions";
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
    <div className={wrap + " py-8"}>
      <header className="flex flex-wrap items-center justify-between gap-6 border-b pb-6">
        <Wordmark />
        <nav className="flex flex-wrap gap-5 text-sm font-bold">
          {admin && (
            <>
              <Link href="/staff">Inbox</Link>
              <Link
                href={"/staff?view=" + (articles ? "recruitment" : "portfolio")}
              >
                {articles ? "Recruitment" : "Portfolio"}
              </Link>
            </>
          )}
          <form action={signOut}>
            <button>Sign out</button>
          </form>
        </nav>
      </header>
      <h1 className="my-10 text-4xl font-extrabold tracking-tight">
        {articles ? "Portfolio" : "Recruitment"}
      </h1>
      <fieldset
        disabled={pending}
        className="grid min-w-0 items-start gap-8 md:grid-cols-[1fr_2fr]"
      >
        <aside className="max-h-72 overflow-y-auto md:max-h-[70vh]">
          {articles && (
            <Button
              className="mb-4"
              onClick={() => {
                select("");
                report("");
                say("");
              }}
            >
              New plan
            </Button>
          )}
          {!articles && !applications?.length && <p>No applications yet.</p>}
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
              className="block w-full border-t p-4 text-left wrap-anywhere aria-pressed:bg-black aria-pressed:text-white"
              onClick={() => {
                select(row.key);
                report("");
                say("");
              }}
            >
              <strong>{row.name}</strong>
              <span className="block text-sm capitalize">{row.status}</span>
            </motion.button>
          ))}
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
    </div>
  );
}
