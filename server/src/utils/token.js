import jwt from "jsonwebtoken";

export function generateAccessToken(userId) {
  const secret = process.env.ACCESS_TOKEN_SECRET;

  if (!secret) {
    throw new Error("ACCESS_TOKEN_SECRET is not configured");
  }

  return jwt.sign(
    {
      sub: String(userId),
    },
    secret,
    {
      expiresIn: "1500m",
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