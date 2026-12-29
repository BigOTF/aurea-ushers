import { serviceById } from "@/data/services";
import { Booking } from "@/features/booking/booking";
export default async function Book({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const selected = serviceById((await searchParams).service)?.id ?? "";
  return <Booking key={selected} initial={selected} />;
}
