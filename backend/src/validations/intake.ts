import Ajv from "ajv";
import formats from "ajv-formats";
import { z } from "zod";
import { spec } from "../config/openapi.js";
import { ApiError } from "../utils/api-error.js";
import type { components } from "../types/contract.js";
const ajv = new Ajv({ ownProperties: true });
formats(ajv);
type Models = components["schemas"];
const validator = <K extends keyof Models>(name: K) =>
  ajv.compile<Models[K]>(spec.components.schemas[name]);
const slot = validator("Slot");
const writes = {
  bookings: validator("Booking"),
  contacts: validator("Contact"),
  applications: validator("Application"),
};
function normalize(body: unknown) {
  if (!body || Array.isArray(body) || typeof body !== "object")
    throw new ApiError(422, "invalid_fields");
  return Object.fromEntries(
    Object.entries(body).map(([k, v]) => {
      if (typeof v === "string" && v.includes("\0"))
        throw new ApiError(422, "invalid_fields");
      return [k, typeof v === "string" ? v.trim() : v];
    }),
  );
}
export type Kind = keyof typeof writes;
export const kinds = Object.keys(writes) as Kind[];
export function schedule(input: unknown) {
  const body = normalize(input);
  if (!slot(body)) throw new ApiError(422, "invalid_schedule");
  return body;
}
export function submission(kind: Kind, input: unknown, header?: string) {
  const validate = writes[kind];
  const key = z.uuid().safeParse(header);
  if (!key.success) throw new ApiError(400, "invalid_request_key");
  const body = normalize(input);
  if (!validate(body) || !/^\d{7,15}$/.test(body.phone.replace(/\D/g, "")))
    throw new ApiError(422, "invalid_fields");
  return { body, key: key.data, kind };
}
