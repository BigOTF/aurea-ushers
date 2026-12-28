import { useState, useRef } from "react";
import {
  send,
  RequestProblem,
  type Submission,
  type Receipt,
} from "@/services/api";
export function useSubmission() {
  const [receipt, setReceipt] = useState<Receipt>();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const attempt = useRef<{ payload: string; key: string } | null>(null);
  const busy = useRef(false);
  async function submit(request: Submission) {
    if (busy.current || receipt) return;
    busy.current = true;
    setPending(true);
    setError("");
    try {
      const payload = JSON.stringify(request);
      if (attempt.current?.payload !== payload)
        attempt.current = { payload, key: crypto.randomUUID() };
      setReceipt(await send(request, attempt.current.key));
      attempt.current = null;
    } catch (e) {
      setError(
        e instanceof RequestProblem
          ? e.message
          : "We couldn’t confirm delivery. Retry with the same details to avoid a duplicate.",
      );
    } finally {
      busy.current = false;
      setPending(false);
    }
  }
  return { submit, pending, error, setError, receipt };
}
