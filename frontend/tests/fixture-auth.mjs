// Only loaded by the isolated staff browser test, never by the application.
if (
  process.env.NEON_AUTH_BASE_URL !== "https://staff.invalid/auth" ||
  process.env.API_ORIGIN !== "http://127.0.0.1:4021"
)
  throw Error("Use isolated staff fixture only");
const original = globalThis.fetch;
globalThis.fetch = async (input, options) => {
  const url = new URL(
    typeof input === "string" ? input : input.url || input.href,
  );
  if (url.hostname !== "staff.invalid") return original(input, options);
  if (url.pathname.endsWith("/get-session"))
    return Response.json({
      user: { id: "tester", name: "Test" },
      session: { userId: "tester", expiresAt: "2099-01-01T00:00:00Z" },
    });
  if (url.pathname.endsWith("/token"))
    return Response.json({ token: process.env.TEST_STAFF_JWT });
  return new Response(null, { status: 404 });
};
