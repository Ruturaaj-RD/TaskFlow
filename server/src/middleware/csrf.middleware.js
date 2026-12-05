import { verifyCsrfToken } from "../utils/csrf.js";

export function requireCsrfToken(req, res, next) {
  const csrfToken = req.get("X-CSRF-Token");
  const familyId = req.user?.familyId;

  const isValid = verifyCsrfToken(csrfToken, familyId);

  if (!isValid) {
    return res.status(403).json({
      success: false,
      message: "Invalid or missing CSRF token",
    });
  }

  next();
}