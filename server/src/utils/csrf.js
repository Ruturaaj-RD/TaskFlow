import {
  createHmac,
  timingSafeEqual,
} from "node:crypto";

function getCsrfSecret() {
  const secret = process.env.CSRF_TOKEN_SECRET;

  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error(
      "CSRF_TOKEN_SECRET must contain at least 32 bytes"
    );
  }

  return secret;
}

// Generate a CSRF token bound to one login session.
export function generateCsrfToken(familyId) {
  if (typeof familyId !== "string" || !familyId) {
    throw new Error("A valid session family ID is required");
  }

  return createHmac("sha256", getCsrfSecret())
    .update(`taskflow-csrf:${familyId}`)
    .digest("hex");
}

// Verify that a submitted token belongs to the session.
export function verifyCsrfToken(token, familyId) {
  if (
    typeof token !== "string" ||
    !/^[a-f0-9]{64}$/.test(token) ||
    typeof familyId !== "string" ||
    !familyId
  ) {
    return false;
  }

  const expectedToken = Buffer.from(
    generateCsrfToken(familyId),
    "hex"
  );

  const submittedToken = Buffer.from(token, "hex");

  return timingSafeEqual(
    submittedToken,
    expectedToken
  );
}