import { pageMetadata } from "@/utils/metadata";
export const metadata = pageMetadata(
  "/privacy",
  "Privacy policy | Auréa Ushers",
  "How Auréa Ushers handles your information and how to exercise your rights.",
);
import { Policy } from "@/components/shared/policy";

export default function Page() {
  return (
    <Policy
      title="Privacy policy"
      sections={[
        [
          "Information we collect",
          <>
            Auréa Ushers in Lagos, Nigeria handles the details you send through
            this site. These may include your name, email, phone number and
            messages. Booking requests include the venue address, schedule,
            guest count, staffing needs and special instructions. Applications
            include your location, experience and availability. Please leave out
            guest lists, payment details and sensitive personal information.
          </>,
        ],
        [
          "How we use it",
          <>
            We use your details to answer enquiries, assess applications, check
            availability, prepare quotes and coordinate staffing. We rely on
            steps you request before entering an agreement and on performing our
            agreements. Our legitimate interests include responding to general
            messages, preventing abuse and resolving disputes. We also process
            records when required by law. Without the required details we may be
            unable to respond or provide a quote.
          </>,
        ],
        [
          "Website and email services",
          <>
            Vercel and Render host the site and API. Neon provides database
            storage and staff authentication. We use Google for email
            notifications. These providers may process information outside
            Nigeria. Staff sign-in uses session cookies. Technical logs may
            include IP addresses, request times and browser information for
            security and troubleshooting.
          </>,
        ],
        [
          "Storage and retention",
          <>
            Access to the dashboard is restricted to authorised staff. Retention
            depends on how long we need to handle the enquiry, recruitment
            process or event, meet record-keeping duties and resolve disputes.
            Email copies and backups may have separate retention periods.
          </>,
        ],
        [
          "Your privacy rights",
          <>
            You can request access, correction, deletion, restriction or a
            portable copy of your data, object to processing or withdraw consent
            where applicable. Send a privacy request through{" "}
            <a href="/contact">Contact</a> with the email used for your
            submission. We may need to verify your identity. You can also raise
            a complaint with the{" "}
            <a href="https://ndpc.gov.ng/">
              Nigeria Data Protection Commission
            </a>
            .
          </>,
        ],
      ]}
    />
  );
}
