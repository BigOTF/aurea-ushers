import { Intro } from "@/components/intro";
import { Enquiry } from "@/components/enquiry";
export default function Contact() {
  return (
    <>
      <Intro eyebrow="Contact" heading="Tell us what you have in mind.">
        For venue questions, partnerships or a special request, start a
        conversation with our Lagos team.
      </Intro>
      <Enquiry />
    </>
  );
}
