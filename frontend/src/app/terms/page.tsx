import { pageMetadata } from "@/utils/metadata";
export const metadata = pageMetadata(
  "/terms",
  "Terms and conditions | Auréa Ushers",
  "How event requests, quotes and staffing agreements work at Auréa Ushers.",
);
import { Policy } from "@/components/shared/policy";

export default function Page() {
  return (
    <Policy
      title="Terms and conditions"
      sections={[
        [
          "Using this website",
          <>
            These terms cover enquiries, staffing requests and applications
            submitted to Auréa Ushers in Lagos, Nigeria. Use accurate contact
            details and only provide information you have permission to share.
            See our <a href="/privacy">privacy policy</a> for how we handle your
            details.
          </>,
        ],
        [
          "Quotes and availability",
          <>
            An availability check or request reference does not reserve staff.
            We review the venue, schedule and team size before sending a quote.
            Check the scope, charges and expiry in your quote. Temporary holds
            expire at the stated time. Wait for written confirmation before
            relying on a booking.
          </>,
        ],
        [
          "Event arrangements",
          <>
            Agree on staffing numbers, duties, timing, access arrangements and
            any dress requirements with our team. Tell us about venue
            restrictions or safety concerns before the event. The agreed event
            details and payment terms are set out in your individual booking
            agreement.
          </>,
        ],
        [
          "Changes and cancellations",
          <>
            Contact us with your reference as soon as your plans change. New
            dates and additional staff depend on availability. We will explain
            any price changes, cancellation charges or refunds under your
            agreement and applicable law.
          </>,
        ],
        [
          "Staff applications",
          <>
            Sending an application does not guarantee work. We may contact you
            about your experience and availability. Any assignment and its terms
            must be agreed separately.
          </>,
        ],
        [
          "Questions and disputes",
          <>
            Nigerian law applies. Contact our team with your reference and a
            description of the issue. These terms do not limit your statutory
            rights. You can also contact the{" "}
            <a href="https://fccpc.gov.ng/consumers/complaint-handling/">
              Federal Competition and Consumer Protection Commission
            </a>
            .
          </>,
        ],
      ]}
    />
  );
}
