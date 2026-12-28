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
import { fieldStyle, errorStyle } from "@/styles/forms";
import { enquirySchema } from "@/validations/enquiry";
import { Photo } from "@/components/shared/editorial";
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
      className={wrap + " mb-24 grid items-start gap-12 lg:grid-cols-[1fr_2fr]"}
    >
      <aside>
        <Photo id={hiring ? "circle" : "roses"} className="mb-6 aspect-[3/2]" />
        <h2 className="mb-4 font-bold text-3xl">
          {hiring ? "What we look for" : "Planning an event?"}
        </h2>
        {hiring ? (
          <p className="leading-7">
            Tell us about a time you helped someone feel welcome. Include the
            days and times you can work in Lagos.
          </p>
        ) : (
          <Link className="underline underline-offset-4" href="/book">
            Explore the booking form
          </Link>
        )}
        <p className="mt-6 text-sm leading-6">
          Review before sending. We save your details when you submit so our
          team can follow up.
        </p>
      </aside>
      <form
        className="border border-black/15 bg-white/60 p-5 md:p-10"
        noValidate
        onSubmit={handleSubmit(() => set(true))}
      >
        <motion.div
          key={String(preview)}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {preview ? (
            <>
              <p role="status" className="font-semibold">
                Preview ready. Nothing was submitted.
              </p>
              <dl>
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
                disabled={pending}
                onClick={() => {
                  setError("");
                  set(false);
                }}
              >
                Edit details
              </Button>
              <Button
                className="ml-2"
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
              {error && (
                <p role="alert" className={errorStyle}>
                  {error}
                </p>
              )}
            </>
          ) : (
            <>
              {keys.map((k) => (
                <div key={k}>
                  <label className="block font-semibold">
                    {fields[k]}
                    {k === "message" ? (
                      <textarea
                        rows={5}
                        className={fieldStyle}
                        {...register(k)}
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
                      />
                    )}
                  </label>
                  {errors[k] && (
                    <span role="alert" className={errorStyle}>
                      {errors[k]?.message}
                    </span>
                  )}
                </div>
              ))}
              <Button>Preview {hiring ? "application" : "message"}</Button>
            </>
          )}
        </motion.div>
      </form>
    </div>
  );
}
