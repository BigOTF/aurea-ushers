import { Mail, Phone, ArrowUpRight } from "lucide-react";
export function ContactDetails({
  email,
  phone,
}: {
  email: string;
  phone: string;
}) {
  return (
    <dl className="mt-5 divide-y divide-neutral-200 rounded-xl border border-neutral-200">
      {(
        [
          ["Email", email, "mailto:", Mail],
          ["Phone number", phone, "tel:", Phone],
        ] as const
      ).map(([label, value, scheme, Icon]) => (
        <div
          key={scheme}
          className="grid items-center gap-1 px-4 py-3 text-sm sm:grid-cols-[9rem_minmax(0,1fr)]"
        >
          <dt className="flex items-center gap-2 text-xs font-semibold text-neutral-600">
            <Icon size={16} />
            {label}
          </dt>
          <dd className="min-w-0">
            <a
              href={scheme + value}
              className="group flex items-center justify-between gap-2 py-1 font-semibold wrap-anywhere underline-offset-4 hover:underline"
            >
              {value}
              <ArrowUpRight
                size={15}
                className="shrink-0 text-neutral-500 transition-transform group-hover:translate-x-0.5"
              />
            </a>
          </dd>
        </div>
      ))}
    </dl>
  );
}
