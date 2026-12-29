import { Slot } from "radix-ui";
import { cn } from "@/utils/cn";
export function Button({
  asChild,
  className,
  ...props
}: React.ComponentProps<"button"> & { asChild?: boolean }) {
  const Component = asChild ? Slot.Root : "button";
  return (
    <Component
      className={cn(
        "inline-flex items-center justify-center gap-4 rounded-md bg-black px-6 py-4 text-sm font-semibold text-white transition-colors enabled:cursor-pointer hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-4 disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}
