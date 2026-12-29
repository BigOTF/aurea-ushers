import { staffAuth } from "@/services/staff";
import { z } from "zod";
type Context = { params: Promise<{ id: string }> };
export const maxDuration = 60;
async function proxy(req: Request, ctx: Context) {
  const { id } = await ctx.params;
  if (!z.uuid().safeParse(id).success)
    return new Response(null, { status: 404 });
  const write = req.method === "PUT",
    staff = write || new URL(req.url).searchParams.has("staff");
  const headers = new Headers();
  if (staff) {
    if (
      write &&
      (req.headers.get("content-type") !== "application/octet-stream" ||
        Number(req.headers.get("content-length")) > 3145728)
    )
      return new Response(null, { status: 413 });
    const token = (await staffAuth()?.token())?.data?.token;
    if (!token) return new Response(null, { status: 401 });
    headers.set("Authorization", "Bearer " + token);
  }
  for (const h of write
    ? ["content-type", "x-file-size", "x-offset"]
    : ["range"]) {
    const value = req.headers.get(h);
    if (value) headers.set(h, value);
  }
  const origin = process.env.API_ORIGIN || "http://127.0.0.1:4018";
  const result = await fetch(
    origin + "/api/v1/" + (staff ? "staff/" : "") + "media/" + id,
    {
      method: req.method,
      headers,
      body: write ? await req.arrayBuffer() : null,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(50000),
    },
  );
  const responseHeaders = new Headers({
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  });
  for (const h of [
    "content-type",
    "content-range",
    "accept-ranges",
    "content-length",
  ]) {
    const value = result.headers.get(h);
    if (value) responseHeaders.set(h, value);
  }
  return new Response(result.body, {
    status: result.status,
    headers: responseHeaders,
  });
}
export { proxy as GET, proxy as PUT };
