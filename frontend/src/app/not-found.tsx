import Link from "next/link";
export default function Missing() {
  return (
    <div className="p-16 text-center">
      <h1 className="mb-6 font-serif text-5xl">Page not found</h1>
      <Link className="underline" href="/">
        Return home
      </Link>
    </div>
  );
}
