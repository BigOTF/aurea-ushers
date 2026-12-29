"use client";
import { useState, type ReactNode } from "react";
import { motion, MotionConfig, AnimatePresence } from "framer-motion";
import Link from "next/link";
import {
  Inbox,
  CalendarDays,
  Users,
  UserRoundPlus,
  Images,
  History,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";
import { Wordmark } from "@/components/layout/brand";
import { signOut } from "./actions";
const pages = [
  ["Inbox", Inbox],
  ["Calendar", CalendarDays],
  ["Team", Users],
  ["Recruitment", UserRoundPlus],
  ["Portfolio", Images],
  ["Activity log", History],
] as const;
export function StaffShell({
  role,
  current,
  title,
  children,
  onTab,
  pending,
  refresh,
}: {
  role: string;
  current: string;
  title: string;
  children: ReactNode;
  onTab?: (v: string) => void;
  pending?: boolean;
  refresh?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const nav = (
    <nav aria-label="Operations" className="space-y-1 px-4 py-4 lg:py-9">
      {pages.map(([name, Icon], i) => {
        if (role === "recruiter" ? i !== 3 : role !== "admin" && i >= 3)
          return null;
        const selected = name === current;
        const style =
          "relative flex items-center gap-3 w-full px-4 py-3 rounded-lg text-sm font-semibold cursor-pointer " +
          (selected
            ? "text-black"
            : "text-neutral-300 hover:bg-white/10 hover:text-white");
        const content = (
          <>
            {selected && (
              <motion.span
                layoutId="active-page"
                className="absolute inset-0 rounded-lg bg-white"
                transition={{ duration: 0.45, ease: "easeOut" }}
              />
            )}
            <Icon className="relative" size={18} />
            <span className="relative">{name}</span>
          </>
        );
        return (
          <div key={name}>
            {(i === 0 || i === 3) && (
              <div className="px-4 pb-3 pt-4 text-[10px] font-bold tracking-[.16em] text-neutral-400 uppercase">
                {i === 0 ? "Operations" : "Management"}
              </div>
            )}
            {i < 3 && onTab ? (
              <button
                className={style}
                disabled={pending}
                aria-pressed={selected}
                onClick={() => {
                  onTab(name);
                  setOpen(false);
                }}
              >
                {content}
              </button>
            ) : (
              <Link
                className={style}
                aria-current={selected ? "page" : undefined}
                href={
                  "/staff" +
                  (i ? "?view=" + name.toLowerCase().split(" ")[0] : "")
                }
                onClick={() => setOpen(false)}
              >
                {content}
              </Link>
            )}
          </div>
        );
      })}
    </nav>
  );
  const account = (
    <form
      action={signOut}
      className="mx-5 flex items-center gap-3 border-t border-white/15 py-6 text-sm"
    >
      <ShieldCheck size={19} />
      <span className="flex-1 capitalize">{role}</span>
      <button
        aria-label="Sign out"
        title="Sign out"
        className="cursor-pointer rounded-lg p-2 hover:bg-white/15"
      >
        <LogOut size={18} />
      </button>
    </form>
  );
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-svh bg-neutral-100 lg:grid lg:grid-cols-[224px_minmax(0,1fr)]">
        <aside className="sticky top-0 z-30 flex flex-col bg-neutral-950 bg-[url(/grain.png)] text-white lg:h-svh lg:overflow-y-auto">
          <div className="flex items-center justify-between px-5 py-4 lg:pt-8">
            <div className="whitespace-nowrap [&_span_span]:text-xl [&_svg]:w-8">
              <Wordmark />
            </div>
            <button
              className="p-2 lg:hidden"
              aria-label="Toggle navigation"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
          <div className="hidden flex-1 flex-col justify-between lg:flex">
            {nav}
            {account}
          </div>
          <AnimatePresence>
            {open && (
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: "auto" }}
                exit={{ height: 0 }}
                transition={{ duration: 0.45 }}
                className="max-h-[80svh] overflow-y-auto lg:hidden"
              >
                {nav}
                {account}
              </motion.div>
            )}
          </AnimatePresence>
        </aside>
        <div className="mx-auto w-full min-w-0 max-w-[1500px] px-4 pb-20 sm:px-7 xl:px-10">
          <header className="flex items-center justify-between gap-3 py-7 sm:py-9">
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              {title}
            </h1>
            <div className="flex items-center gap-4">
              <span className="hidden text-sm text-neutral-600 sm:block">
                Lagos · WAT
              </span>
              {refresh && (
                <button
                  aria-label="Refresh workspace"
                  disabled={pending}
                  onClick={refresh}
                  className="flex cursor-pointer items-center gap-2 rounded-lg border border-neutral-200 bg-white p-3 text-sm font-semibold shadow-sm hover:border-neutral-400"
                >
                  <RefreshCw
                    size={16}
                    className={pending ? "motion-safe:animate-spin" : ""}
                  />
                  <span className="hidden sm:inline">Refresh</span>
                </button>
              )}
            </div>
          </header>
          {children}
        </div>
      </div>
    </MotionConfig>
  );
}
