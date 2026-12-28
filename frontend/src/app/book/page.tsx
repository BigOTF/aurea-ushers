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
      <Intro eyebrow="Booking preview" heading="Plan your event">
        Try the form with sample details. Nothing is sent or reserved. Dates do
        not indicate availability.
      </Intro>
      <Booking key={selected} initial={selected} />
    </>
  );
}
