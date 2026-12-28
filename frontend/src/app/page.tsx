import { Wordmark, title } from "@/components/brand";
export default function Home() {
  return (
    <main className="grid min-h-svh place-content-center gap-8 text-center">
      <Wordmark />
      <h1 className={title}>Grace in Every Detail.</h1>
    </main>
  );
}
