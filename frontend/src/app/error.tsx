"use client";
import { Button } from "@/components/ui/button";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="p-16 text-center">
      <h1 className="mb-6 font-serif text-4xl">We couldn’t load this page.</h1>
      <Button onClick={reset}>Try again</Button>
    </div>
  );
}
