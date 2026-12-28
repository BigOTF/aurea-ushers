import { Intro } from "@/components/intro";
import { Enquiry } from "@/components/enquiry";
export default function Join() {
  return (
    <>
      <Intro eyebrow="Join our team" heading="A talent for welcoming people">
        Our ushers help guests find their way, keep arrivals organised and work
        closely with event planners.
      </Intro>
      <Enquiry hiring />
    </>
  );
}
