import { Intro } from "@/components/layout/intro";
import { Enquiry } from "@/features/enquiries/enquiry";
export default function Join() {
  return (
    <>
      <Intro image="planning" heading="Join our team">
        Our ushers help guests find their way, keep arrivals organised and work
        closely with event planners.
      </Intro>
      <Enquiry hiring />
    </>
  );
}
