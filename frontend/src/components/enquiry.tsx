"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "./ui/button";
import { wrap } from "./brand";
import { contactFields, fieldStyle, errorStyle } from "@/lib/forms";
import { Photo } from "./editorial";
import Link from "next/link";
export function Enquiry({ hiring = false }: { hiring?: boolean }) {
  const schema = z.object({
    ...contactFields,
    location: hiring ? z.string().trim().min(2, "Enter your city") : z.string(),
    availability: hiring
      ? z.string().trim().min(3, "Tell us when you can work")
      : z.string(),
    message: z
      .string()
      .trim()
      .min(10, "Write at least 10 characters")
      .max(2000),
  });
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
  return (
    <div
      className={wrap + " mb-24 grid items-start gap-12 lg:grid-cols-[1fr_2fr]"}
    >
      <aside>
        <Photo id={hiring ? "circle" : "roses"} className="mb-6 aspect-[3/2]" />
        <h2 className="mb-4 font-serif text-3xl">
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
          Preview only. Use sample details. Nothing is sent to the agency or
          saved to a database.
        </p>
      </aside>
      <form
        className="border border-wine/15 bg-white/60 p-5 md:p-10"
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
              <Button type="button" onClick={() => set(false)}>
                Edit details
              </Button>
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
