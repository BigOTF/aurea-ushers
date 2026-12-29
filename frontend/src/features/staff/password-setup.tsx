"use client";
import { useActionState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/shared/form-error";
import { fieldStyle } from "@/styles/forms";
import { passwordSetup } from "./actions";
export function PasswordSetup() {
  const [{ email, message, done }, action, pending] = useActionState(
    passwordSetup,
    { email: "", message: "", done: false },
  );
  return (
    <div className="mt-6">
      {done ? (
        <p role="status">Password saved. Sign in with your new password.</p>
      ) : (
        <form action={action}>
          <motion.fieldset
            key={email || "request"}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            disabled={pending}
            className="space-y-5 text-sm font-bold"
          >
            {email ? (
              <>
                <p role="status" className="break-words font-normal">
                  If there’s an account for {email}, check your inbox for a
                  code.
                </p>
                <input type="hidden" name="email" value={email} />
                <label className="block">
                  Email code
                  <input
                    required
                    name="otp"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    className={fieldStyle}
                  />
                </label>
                <label className="block">
                  New password (12–128 characters)
                  <input
                    required
                    type="password"
                    name="password"
                    minLength={12}
                    maxLength={128}
                    autoComplete="new-password"
                    className={fieldStyle}
                  />
                </label>
                <label className="block">
                  Confirm password
                  <input
                    required
                    type="password"
                    name="repeat"
                    autoComplete="new-password"
                    className={fieldStyle}
                  />
                </label>
              </>
            ) : (
              <label className="block">
                Work email
                <input
                  type="email"
                  required
                  autoComplete="username"
                  name="email"
                  className={fieldStyle}
                />
              </label>
            )}
            <Button className="w-full">
              {pending ? "Please wait…" : email ? "Save password" : "Send code"}
            </Button>
          </motion.fieldset>
          <FormError message={message} />
          {email && (
            <a
              href="/staff/sign-in?password=setup"
              className="mt-5 block text-sm underline"
            >
              Request another code
            </a>
          )}
        </form>
      )}
      <Link
        href="/staff/sign-in"
        className="mt-6 block text-sm font-bold underline underline-offset-4"
      >
        Back to sign-in
      </Link>
    </div>
  );
}
