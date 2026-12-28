import { wrap, title, label } from "./brand";
export function Intro({
  eyebrow,
  heading,
  children,
}: {
  eyebrow: string;
  heading: string;
  children?: React.ReactNode;
}) {
  return (
    <section className={wrap + " pb-14 pt-14 md:pt-24"}>
      <p className={label + " text-wine"}>{eyebrow}</p>
      <h1 className={title + " mt-5 max-w-4xl text-wine"}>{heading}</h1>
      {children && <div className="mt-6 max-w-xl leading-7">{children}</div>}
    </section>
  );
}
