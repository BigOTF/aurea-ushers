import { Intro } from "@/components/layout/intro";
import { serviceById } from "@/data/services";
import { Booking } from "@/features/booking/booking";
export default async function Book({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const selected = serviceById((await searchParams).service)?.id ?? "";
  return (
    <>
      <Intro eyebrow="Booking request" heading="Plan your event">
        Check team availability in Lagos and request a quote. We review each
        request before confirming a date.
      </Intro>
      <Booking key={selected} initial={selected} />
    </>
  );
}
