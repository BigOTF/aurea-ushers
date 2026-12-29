import { useState, useTransition } from "react";
import { motion } from "framer-motion";
import { Dialog } from "radix-ui";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Plus,
  Search,
  Trash2,
  Pencil,
  MapPin,
} from "lucide-react";
import { StaffShell } from "./shell";
import { Editor } from "./editor";
import { manage } from "./manage-action";
import { serviceById } from "@/data/services";
import { Cover } from "@/components/shared/plan-media";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import type { Article, Change } from "@/types/management";

export function Library({ articles }: { articles: Article[] }) {
  const [id, select] = useState<string | null>(null);
  const [query, search] = useState("");
  const [filter, choose] = useState("All");
  const [pending, start] = useTransition();
  const [message, report] = useState("");
  const [error, fail] = useState("");
  const current = articles.find((a) => a.content.id === id);
  const matches = articles.filter(
    ({ content: c, published }) =>
      (filter === "All" || published === (filter === "Published")) &&
      [c.name, c.area, serviceById(c.service)?.name]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  function open(next: string | null) {
    select(next);
    report("");
    fail("");
    window.scrollTo(0, 0);
  }
  function save(change: Change) {
    if (change.section !== "portfolio") return;
    const data = change.data;
    start(async () => {
      report("");
      fail("");
      const problem = await manage(change);
      if (problem) {
        fail(problem);
        return;
      }
      if ("action" in data) {
        open(null);
        report("Plan deleted");
      } else {
        select(data.id);
        report(data.published ? "Published" : "Draft saved");
      }
    });
  }
  const remove = (row: Article) => (
    <Modal
      title="Delete plan?"
      trigger={
        <button
          type="button"
          disabled={pending}
          aria-label={"Delete " + row.content.name}
          className="rounded-full bg-white p-3 text-neutral-600 shadow-sm transition-colors hover:bg-red-50 hover:text-red-700"
        >
          <Trash2 size={17} />
        </button>
      }
    >
      <p className="mb-7 leading-7 wrap-anywhere">
        “{row.content.name}” and its uploaded media will be permanently removed
        from the portfolio.
      </p>
      <div className="flex justify-end gap-3">
        <Dialog.Close asChild>
          <button className="px-3 font-semibold">Cancel</button>
        </Dialog.Close>
        <Dialog.Close asChild>
          <Button
            className="bg-red-700 hover:bg-red-800"
            onClick={() =>
              save({
                section: "portfolio",
                data: {
                  action: "delete",
                  id: row.content.id,
                  version: row.version,
                },
              })
            }
          >
            Delete plan
          </Button>
        </Dialog.Close>
      </div>
    </Modal>
  );
  return (
    <StaffShell
      title="Portfolio"
      current="Portfolio"
      role="admin"
      pending={pending}
    >
      {(message || pending || error) && (
        <p
          role={error ? "alert" : "status"}
          className={
            "sticky top-3 z-30 mb-4 rounded-xl p-4 text-sm font-bold shadow " +
            (error ? "bg-red-50 text-red-900" : "bg-black text-white")
          }
        >
          {pending ? "Saving…" : error || message}
        </p>
      )}
      {id === null ? (
        <section aria-label="Event plans">
          <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-1 rounded-xl border border-neutral-200 bg-white p-1">
              {["All", "Published", "Drafts"].map((f) => (
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  transition={{ duration: 0.45 }}
                  key={f}
                  aria-pressed={filter === f}
                  onClick={() => choose(f)}
                  className="rounded-lg px-3 py-2.5 text-sm font-bold aria-pressed:bg-black aria-pressed:text-white"
                >
                  {f}{" "}
                  <span className="ml-1 opacity-70">
                    {
                      articles.filter(
                        (a) =>
                          f === "All" || a.published === (f === "Published"),
                      ).length
                    }
                  </span>
                </motion.button>
              ))}
            </div>
            <div className="flex w-full flex-wrap gap-3 xl:w-auto">
              <label className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-neutral-200 bg-white px-4">
                <Search size={17} />
                <input
                  type="search"
                  placeholder="Search plans"
                  aria-label="Search plans"
                  value={query}
                  onChange={(ev) => search(ev.target.value)}
                  className="h-12 w-full min-w-20 text-sm outline-none"
                />
              </label>
              <Button
                className="gap-2 rounded-xl px-4"
                disabled={pending}
                onClick={() => open("")}
              >
                <Plus size={18} />
                New plan
              </Button>
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {matches.map((row) => (
              <motion.article
                key={row.content.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="group relative min-w-0 overflow-hidden rounded-3xl border border-black/5 bg-white shadow-sm"
              >
                <button
                  disabled={pending}
                  onClick={() => open(row.content.id)}
                  className="block w-full text-left"
                >
                  <Cover plan={row.content} staff className="aspect-[1.65]" />
                  <span className="absolute top-4 left-4 rounded-full bg-white px-3 py-1.5 text-xs font-bold">
                    <span
                      className={
                        "mr-2 inline-block size-2 rounded-full " +
                        (row.published ? "bg-emerald-600" : "bg-neutral-400")
                      }
                    />
                    {row.published ? "Published" : "Draft"}
                  </span>
                  <div className="p-5">
                    <p className="text-xs font-semibold text-neutral-500">
                      {serviceById(row.content.service)?.name}
                    </p>
                    <h2 className="mt-2 text-xl font-extrabold tracking-tight wrap-anywhere">
                      {row.content.name}
                    </h2>
                    <p className="mt-2 flex items-center gap-2 text-sm text-neutral-600 wrap-anywhere">
                      <MapPin size={15} />
                      {row.content.area}
                    </p>
                  </div>
                </button>
                <div className="mx-5 flex items-center justify-between border-t border-neutral-200 py-3 text-sm font-bold">
                  <button
                    className="flex items-center gap-2"
                    onClick={() => open(row.content.id)}
                  >
                    <Pencil size={15} />
                    Edit plan
                  </button>
                  <div className="flex items-center gap-2">
                    {row.published && (
                      <Link
                        aria-label={"View " + row.content.name}
                        href={"/portfolio/" + row.content.id}
                        target="_blank"
                        className="p-2"
                      >
                        <ArrowUpRight size={18} />
                      </Link>
                    )}
                    {remove(row)}
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
          {!matches.length && (
            <p className="rounded-2xl bg-white px-6 py-20 text-center">
              {articles.length
                ? "No plans match your search."
                : "Create your first plan to start the portfolio."}
            </p>
          )}
        </section>
      ) : (
        <fieldset disabled={pending} className="mx-auto min-w-0 max-w-5xl">
          <div className="mb-5 flex items-center justify-between">
            <button
              onClick={() => open(null)}
              className="flex items-center gap-2 text-sm font-bold"
            >
              <ArrowLeft size={17} />
              All plans
            </button>
            {current && remove(current)}
          </div>
          <Editor
            key={id + ":" + current?.version}
            article={current}
            save={save}
          />
        </fieldset>
      )}
    </StaffShell>
  );
}
