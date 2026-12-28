import { Intro } from "@/components/intro";
import { serviceById } from "@/lib/services";
import { Booking } from "./booking";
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
