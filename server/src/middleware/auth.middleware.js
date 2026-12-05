
import { verifyAccessToken } from "../utils/token.js";
import {
  isSessionFamilyActive,
} from "../services/auth.service.js";

export async function authenticateUser(req, res, next) {
  const token = req.cookies?.access_token;

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Authentication required.",
    });
  }

  let decoded;

  // Step 1: Verify the JWT signature and expiration.
  try {
    decoded = verifyAccessToken(token);
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired access token.",
    });
  }

  // Step 2: Ensure the token contains both identity and session ID.
  if (!decoded?.sub || !decoded?.sid) {
    return res.status(401).json({
      success: false,
      message: "Invalid authentication session.",
    });
  }

  try {
    // Step 3: Check whether this session family is still active.
    const isActive = await isSessionFamilyActive(
      decoded.sub,
      decoded.sid
    );

    if (!isActive) {
      return res.status(401).json({
        success: false,
        message: "Your session has been revoked. Please log in again.",
      });
    }

    // Step 4: Attach authenticated user information.
    req.user = {
      id: decoded.sub,
      familyId: decoded.sid,
    };

    return next();

  } catch (error) {
    // Database errors should reach Express error handling,
    // rather than being incorrectly treated as invalid credentials.
    return next(error);
  }
}
