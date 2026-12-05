import jwt from "jsonwebtoken";

export function generateAccessToken(userId, familyId) {
  const secret = process.env.ACCESS_TOKEN_SECRET;

  if (!secret) {
    throw new Error("ACCESS_TOKEN_SECRET is not configured");
  }

  if (!familyId) {
    throw new Error("Session family ID is required");
  }

  return jwt.sign(
    {
      sub: String(userId),
      sid: familyId,
    },
    secret,
    {
      expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || "15m",
      algorithm: "HS256",
    }
  );
}

export function verifyAccessToken(token) {
  const secret = process.env.ACCESS_TOKEN_SECRET;

  if (!secret) {
    throw new Error("ACCESS_TOKEN_SECRET is not configured");
  }

  return jwt.verify(token, secret, {
    algorithms: ["HS256"],
  });
}