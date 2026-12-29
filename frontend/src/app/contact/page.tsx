import { Intro } from "@/components/layout/intro";
import { Enquiry } from "@/features/enquiries/enquiry";
export default function Contact() {
  return (
    <>
      <Intro image="staff/reception" heading="Contact the team">
        For venue questions, partnerships or a special request, start a
        conversation with our Lagos team.
      </Intro>
      <Enquiry />
    </>
  );
}
