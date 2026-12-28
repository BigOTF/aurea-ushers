import { Intro } from "@/components/layout/intro";
import { Questions } from "@/features/faq/questions";
import { wrap } from "@/components/layout/brand";
export default function FAQ() {
  return (
    <>
      <Intro eyebrow="FAQ" heading="Before your event" />
      <div className={wrap + " mb-24"}>
        <Questions />
      </div>
    </>
  );
}
