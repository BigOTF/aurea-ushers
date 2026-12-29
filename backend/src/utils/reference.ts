export function displayReference(reference: string) {
  const raw = reference.replaceAll("-", "").slice(0, 12).toUpperCase();
  return raw.match(/.{1,4}/g)?.join("-") ?? reference;
}
