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
        " mb-24 grid items-start gap-12 lg:grid-cols-[1fr_1.8fr] lg:gap-20"
      }
    >
      <aside className="border-t-2 pt-6 lg:sticky lg:top-32">
        <h2 className="mb-4 font-bold text-3xl">
          {hiring ? "What we look for" : "Planning an event?"}
        </h2>
        {hiring ? (
          <p className="leading-7">
            Tell us about a time you helped someone feel welcome. Include the
            days and times you can work in Lagos.
          </p>
        ) : (
          <Link
            className="mt-2 inline-flex rounded-full bg-black px-5 py-3 text-sm font-bold text-white"
            href="/book"
          >
            Request a staffing quote
          </Link>
        )}
      </aside>
      <form
        className="min-w-0 rounded-2xl border border-neutral-200 bg-white p-5 sm:p-9"
        noValidate
        onSubmit={handleSubmit(() => set(true))}
      >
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
              <Button className="sm:col-start-2">
                Preview {hiring ? "application" : "message"}
              </Button>
            </>
          )}
        </motion.div>
      </form>
    </div>
  );
}
