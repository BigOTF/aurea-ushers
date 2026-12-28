import { Intro } from "@/components/intro";
import { Questions } from "@/components/questions";
import { wrap } from "@/components/brand";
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
