import { Intro } from "@/components/layout/intro";
import { Questions } from "@/features/faq/questions";
import { wrap } from "@/components/layout/brand";
export default function FAQ() {
  return (
    <>
      <Intro image="staff/desk" heading="Frequently asked questions" />
      <div className={wrap + " mb-24"}>
        <Questions />
      </div>
    </>
  );
}
