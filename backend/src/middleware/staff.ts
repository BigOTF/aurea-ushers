import type { RequestHandler } from "express";
import {
  createRemoteJWKSet,
  jwtVerify,
  errors,
  type JWTVerifyGetKey,
} from "jose";
import type { Settings } from "../config/env.js";
import type { DB } from "../database/connection.js";
import { ApiError } from "../utils/api-error.js";
import { staffRole, grants, type Permission } from "../services/staff.js";

export function staffGuard(
  db: DB,
  config: Settings,
  keys?: JWTVerifyGetKey,
): RequestHandler {
  const {
    NEON_AUTH_ISSUER: issuer,
    NEON_AUTH_AUDIENCE: audience,
    NEON_AUTH_JWKS_URL: url,
  } = config;
  const jwks = keys ?? (url ? createRemoteJWKSet(new URL(url)) : undefined);
  return async (req, res, next) => {
    const token = req.get("Authorization")?.match(/^Bearer ([^\s]+)$/i)?.[1];
    if (!token) throw new ApiError(401, "sign_in_required");
    if (!jwks || !issuer || !audience)
      throw new ApiError(503, "auth_unavailable");
    let subject;
    try {
      const { payload } = await jwtVerify(token, jwks, {
        issuer,
        audience,
        requiredClaims: ["exp", "sub"],
        algorithms: ["EdDSA", "ES256", "RS256"],
      });
      subject = payload.sub;
    } catch (e) {
      if (
        e instanceof errors.JOSEError &&
        !(e instanceof errors.JWKSTimeout || e instanceof errors.JWKSInvalid)
      )
        throw new ApiError(401, "invalid_session");
      throw new ApiError(503, "auth_unavailable");
    }
    if (typeof subject !== "string" || !subject.trim())
      throw new ApiError(401, "invalid_session");
    const role = await staffRole(db, issuer, subject);
    if (!role) throw new ApiError(403, "staff_only");
    res.locals.staff = { subject, role, permissions: grants[role] };
    next();
  };
}
export function requirePermission(permission: Permission): RequestHandler {
  return (_, res, next) => {
    if (!res.locals.staff?.permissions.includes(permission))
      throw new ApiError(403, "permission_denied");
    next();
  };
}
