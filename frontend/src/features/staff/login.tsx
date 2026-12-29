"use client";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { useState } from "react";
import { Eye, EyeOff, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/shared/form-error";
import { fieldStyle } from "@/styles/forms";
import { signIn } from "./actions";
function Submit() {
  const { pending } = useFormStatus();
  return (
    <Button disabled={pending} className="w-full">
      {pending ? "Signing in…" : "Sign in"}
      <ArrowRight size={16} />
    </Button>
  );
}
export function Login({ configured }: { configured: boolean }) {
  const [message, action] = useActionState(signIn, "");
  const [show, toggle] = useState(false);
  return (
    <form action={action} className="mt-8">
      <fieldset disabled={!configured} className="space-y-5">
        <label className="block text-sm font-bold">
          Work email
          <input
            name="email"
            type="email"
            required
            autoComplete="username"
            className={fieldStyle}
          />
        </label>
        <div className="relative">
          <label className="block text-sm font-bold">
            Password
            <input
              name="password"
              type={show ? "text" : "password"}
              required
              autoComplete="current-password"
              className={fieldStyle + " pr-12"}
            />
          </label>
          <motion.button
            whileTap={{ scale: 0.9 }}
            animate={{ rotate: show ? 180 : 0 }}
            transition={{ duration: 0.45 }}
            type="button"
            aria-label={show ? "Hide password" : "Show password"}
            onClick={() => toggle(!show)}
            className="absolute bottom-0 right-0 grid size-12 place-items-center"
          >
            {show ? (
              <EyeOff size={18} className="rotate-180" />
            ) : (
              <Eye size={18} />
            )}
          </motion.button>
        </div>
        <Submit />
      </fieldset>
      <FormError
        message={configured ? message : "Staff sign-in is awaiting setup."}
      />
    </form>
  );
}
