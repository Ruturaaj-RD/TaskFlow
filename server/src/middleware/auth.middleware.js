import { verifyAccessToken } from "../utils/token.js";

export function authenticateUser(req, res, next) {
  try {
    // Get access token from cookie
    const token = req.cookies.access_token;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    // Verify the token
    const decoded = verifyAccessToken(token);

    // Attach authenticated user to request
    req.user = {
      id: decoded.sub,
    };

    next();

  } catch (error) {
    if (
      error.name === "TokenExpiredError" ||
      error.name === "JsonWebTokenError" ||
      error.name === "NotBeforeError"
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired access token",
      });
    }

    next(error);
  }
}