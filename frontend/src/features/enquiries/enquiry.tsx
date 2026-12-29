"use client";
import { Receipt } from "@/components/shared/receipt";
import { useSubmission } from "@/hooks/useSubmission";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { wrap } from "@/components/layout/brand";
import { FormError } from "@/components/shared/form-error";
import { fieldStyle } from "@/styles/forms";
import { enquirySchema } from "@/validations/enquiry";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
export function Enquiry({ hiring = false }: { hiring?: boolean }) {
  const { submit, pending, error, setError, receipt } = useSubmission();
  const schema = enquirySchema(hiring);
  const [preview, set] = useState(false);
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { location: "", availability: "" },
  });
  const fields = {
    name: "Full name",
    email: "Email",
    phone: "Phone",
    location: "City",
    availability: "Availability",
    message: hiring ? "Relevant experience and motivation" : "Message",
  };
  const keys = (Object.keys(fields) as (keyof typeof fields)[]).filter(
    (k) => hiring || !["location", "availability"].includes(k),
  );
  const send = handleSubmit((body) => {
    const { name, email, phone, message } = body;
    return submit(
      hiring
        ? { kind: "applications", body }
        : { kind: "contacts", body: { name, email, phone, message } },
    );
  });
  if (receipt) return <Receipt receipt={receipt} />;
  return (
    <div
      className={
        wrap +
        (hiring
          ? " mb-24 grid items-start gap-12 lg:grid-cols-[1fr_1.8fr] lg:gap-20"
          : " grid items-start gap-8 lg:grid-cols-[1fr_1.15fr] lg:gap-16")
      }
    >
      {!hiring ? (
        <aside>
          <h1 className="text-5xl font-extrabold leading-[1.04] tracking-tight md:text-7xl">
            Contact the team
          </h1>
          <p className="my-6 max-w-md text-lg leading-8 text-neutral-700">
            Ask us about your venue, guest access or working with our Lagos
            team.
          </p>
          <div className="relative isolate overflow-hidden rounded-2xl bg-black px-6 pt-28 pb-7 text-white sm:pt-44">
            <Image
              src="/staff/reception.webp"
              fill
              preload
              sizes="(min-width:1024px) 40vw,100vw"
              alt=""
              className="absolute -z-20 object-cover object-top grayscale"
            />
            <div className="absolute inset-0 -z-10 bg-linear-to-t from-black via-black/50 to-transparent" />
            <h2 className="mb-4 text-2xl font-bold">Planning an event?</h2>
            <Link
              href="/book"
              className="inline-flex items-center gap-3 rounded-full bg-white px-5 py-3 text-sm font-bold text-black"
            >
              Request a staffing quote <ArrowUpRight size={16} />
            </Link>
            <Link
              className="mt-5 block text-sm font-semibold underline underline-offset-4"
              href="/quote"
            >
              Reschedule or change staffing
            </Link>
          </div>
        </aside>
      ) : (
        <aside className="border-t-2 pt-6 lg:sticky lg:top-32">
          <h2 className="mb-4 font-bold text-3xl">What we look for</h2>
          <p className="leading-7">
            Tell us about a time you helped someone feel welcome. Include the
            days and times you can work in Lagos.
          </p>
        </aside>
      )}
      <form
        className="min-w-0 [&_input]:border-neutral-300 [&_textarea]:border-neutral-300 rounded-2xl border border-neutral-200 bg-white p-5 sm:p-9"
        noValidate
        onSubmit={handleSubmit(() => set(true))}
      >
        {!hiring && (
          <h2 className="mb-6 text-2xl font-bold">
            {preview ? "Review your message" : "Send a message"}
          </h2>
        )}
        <motion.div
          key={String(preview)}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid gap-6 sm:grid-cols-2"
        >
          {preview ? (
            <>
              <p role="status" className="font-semibold sm:col-span-2">
                Review your details before sending.
              </p>
              <dl className="sm:col-span-2">
                {keys.map((k) => (
                  <div key={k} className="mb-4">
                    <dt className="font-semibold">{fields[k]}</dt>
                    <dd className="whitespace-pre-wrap wrap-anywhere">
                      {getValues(k)}
                    </dd>
                  </div>
                ))}
              </dl>
              <Button
                type="button"
                className="border border-black bg-white text-black hover:bg-neutral-100"
                disabled={pending}
                onClick={() => {
                  setError("");
                  set(false);
                }}
              >
                Edit details
              </Button>
              <Button
                className="w-full"
                type="button"
                disabled={pending}
                onClick={send}
              >
                {pending
                  ? "Sending…"
                  : hiring
                    ? "Send application"
                    : "Send message"}
              </Button>
              <FormError message={error} />
            </>
          ) : (
            <>
              {keys.map((k) => (
                <div
                  key={k}
                  className={
                    k === "message" || k === "name" ? "sm:col-span-2" : ""
                  }
                >
                  <label className="block font-semibold">
                    {fields[k]}
                    {k === "message" ? (
                      <textarea
                        rows={5}
                        className={fieldStyle}
                        {...register(k)}
                        aria-invalid={!!errors[k]}
                        aria-describedby={errors[k] ? "error-" + k : undefined}
                      />
                    ) : (
                      <input
                        type={
                          k === "email"
                            ? "email"
                            : k === "phone"
                              ? "tel"
                              : "text"
                        }
                        className={fieldStyle}
                        {...register(k)}
                        aria-invalid={!!errors[k]}
                        aria-describedby={errors[k] ? "error-" + k : undefined}
                      />
                    )}
                  </label>
                  <FormError field={k} message={errors[k]?.message} />
                </div>
              ))}
              <Button className="rounded-full sm:col-start-2">
                Preview {hiring ? "application" : "message"}
              </Button>
            </>
          )}
        </motion.div>
      </form>
    </div>
  );
}
