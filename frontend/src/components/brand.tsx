export const wrap = "mx-auto w-full max-w-7xl px-6 sm:px-10 lg:px-16";
export const label = "text-xs font-semibold uppercase tracking-[0.22em]";
export const title =
  "font-serif text-5xl font-medium leading-[1.02] tracking-tight sm:text-7xl";
export function Wordmark() {
  return (
    <span className="inline-flex flex-col items-center gap-1">
      <span className="font-serif text-4xl font-semibold leading-none">
        Auréa
      </span>
      <span className="pl-1 text-[9px] font-bold uppercase tracking-[.4em]">
        Ushers
      </span>
    </span>
  );
}
