export const wrap =
  "mx-auto w-full max-w-[1440px] px-6 sm:px-10 lg:px-[6vw] 2xl:px-20";
export const label = "text-xs font-bold uppercase tracking-[.14em]";
export const title =
  "text-5xl font-extrabold leading-[1.03] tracking-[-.045em] sm:text-7xl";
export function Wordmark() {
  return (
    <span className="inline-flex items-center gap-2.5 max-[365px]:gap-1.5">
      <svg
        viewBox="0 0 40 36"
        aria-hidden
        className="w-9 fill-current max-[365px]:w-7"
      >
        <path d="M0 35 15 1h9L9 35zm14 0L26 8l14 27H30l-4-9-4 9z" />
      </svg>
      <span className="text-xl max-[365px]:text-base font-extrabold leading-none tracking-[-.055em] sm:text-2xl">
        Auréa Ushers
      </span>
    </span>
  );
}
