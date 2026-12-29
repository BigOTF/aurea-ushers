export function Stripes({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1440 600"
      preserveAspectRatio="none"
      className={"pointer-events-none absolute inset-0 size-full " + className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
    >
      {Array.from({ length: 34 }, (_, i) => {
        const y = 90 + i * 17;
        return (
          <path
            key={i}
            d={`M-60 ${y - 20} C 330 ${y + 235 - i * 6} 780 ${y - 195 + i * 4} 1500 ${y + 65}`}
          />
        );
      })}
    </svg>
  );
}
