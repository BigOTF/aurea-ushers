import { Intro } from "@/components/intro";
import { serviceById } from "@/lib/services";
export default async function Book({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  return (
    <Intro eyebrow="Booking preview" heading="Plan your event">
      {serviceById((await searchParams).service)?.name ?? "Choose a service"}
    </Intro>
  );
}
