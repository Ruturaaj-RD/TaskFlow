
import {
  registerUser,
  loginUser,
  getUserById,
  createRefreshToken,
  rotateRefreshToken,
  revokeRefreshToken,
  updateUserName,
  changeUserPassword,
  deleteUserAccount,
} from "../services/auth.service.js";

import { generateAccessToken } from "../utils/token.js";

import { generateCsrfToken } from "../utils/csrf.js";

const ACCESS_TOKEN_MAX_AGE = 15 * 60 * 1000;
const REFRESH_TOKEN_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

function getCookieOptions(path) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path,
  };
}

// Issue both authentication cookies.
function setAuthCookies(res, accessToken, refreshToken) {
  res.cookie(
    "access_token",
    accessToken,
    {
      ...getCookieOptions("/api"),
      maxAge: ACCESS_TOKEN_MAX_AGE,
    }
  );

  res.cookie(
    "refresh_token",
    refreshToken,
    {
      ...getCookieOptions("/api/auth"),
      maxAge: REFRESH_TOKEN_MAX_AGE,
    }
  );
}

// Clear both authentication cookies.
function clearAuthCookies(res) {
  res.clearCookie(
    "access_token",
    getCookieOptions("/api")
  );

  res.clearCookie(
    "refresh_token",
    getCookieOptions("/api/auth")
  );
}

export async function registerUserController(req, res, next) {
  try {
    const user = await registerUser(req.body);

    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      user,
    });

  } catch (error) {
    next(error);
  }
}

export async function loginUserController(req, res, next) {
  try {
    // Verify email and password.
    const user = await loginUser(req.body);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Create a new refresh-token family for this login.
    const refreshSession = await createRefreshToken(user.id);

    // Generate access token.
    const accessToken = generateAccessToken(
      user.id,
      refreshSession.familyId
    );

    // Generate the session-bound CSRF token.
    const csrfToken = generateCsrfToken(
      refreshSession.familyId
    );


    // Send both cookies.
    setAuthCookies(
      res,
      accessToken,
      refreshSession.refreshToken
    );

    return res.status(200).json({
      success: true,
      message: "Login successful",
      user: user,
      csrfToken: csrfToken
    });

  } catch (error) {
    next(error);
  }
}

// Exchange an existing refresh token for new tokens.
export async function refreshUserController(req, res, next) {
  try {
    const refreshToken = req.cookies?.refresh_token;

    if (!refreshToken) {
      clearAuthCookies(res);

      return res.status(401).json({
        success: false,
        message: "Refresh token missing. Please log in again.",
      });
    }

    const result = await rotateRefreshToken(refreshToken);

    if (result.status !== "rotated") {
      clearAuthCookies(res);

      return res.status(401).json({
        success: false,
        message: "Session expired or invalid. Please log in again.",
      });
    }

    // Generate a fresh access token.
    const accessToken = generateAccessToken(
      result.user.id,
      result.familyId
    );

    const csrfToken = generateCsrfToken(
      result.familyId
    );

    // Issue replacement access and refresh cookies.
    setAuthCookies(
      res,
      accessToken,
      result.refreshToken
    );

    return res.status(200).json({
      success: true,
      message: "Session refreshed successfully",
      csrfToken: csrfToken
    });

  } catch (error) {
    next(error);
  }
}

export async function getCurrentUserController(req, res, next) {
  try {
    const user = await getUserById(req.user.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User account no longer exists",
      });
    }

    return res.status(200).json({
      success: true,
      user,
      csrfToken: generateCsrfToken(req.user.familyId),
    });

  } catch (error) {
    next(error);
  }
}

export async function logoutUserController(req, res, next) {
  try {
    // Revoke the refresh-token family before clearing cookies.
    await revokeRefreshToken(req.cookies?.refresh_token);

    clearAuthCookies(res);

    return res.status(200).json({
      success: true,
      message: "Logout successful",
    });

  } catch (error) {
    next(error);
  }
}

export async function updateProfileController(req, res) {
  try {
    const { name } = req.body;

    // Validate the new name.
    if (typeof name !== "string" || !name.trim() || name.trim().length > 100) {
      return res.status(400).json({
        success: false,
        message: "Name must contain between 1 and 100 characters.",
      });
    }

    // Use the authenticated user's ID.
    const updatedUser = await updateUserName(req.user.id, name);

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Update profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update profile.",
    });
  }
}

export async function changePasswordController(req, res) {
  try {
    const { currentPassword, newPassword } = req.body;

    if (
      typeof currentPassword !== "string" ||
      !currentPassword ||
      typeof newPassword !== "string" ||
      newPassword.length < 8 ||
      newPassword.length > 128
    ) {
      return res.status(400).json({
        success: false,
        message: "Provide a valid current password and a new password between 8 and 128 characters.",
      });
    }

    if (!req.user?.familyId) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication session.",
      });
    }

    const result = await changeUserPassword(
      req.user.id,
      currentPassword,
      newPassword,
      req.user.familyId
    );

    if (result.status === "not_found") {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (result.status === "invalid_current_password") {
      return res.status(400).json({
        success: false,
        message: "Your current password is incorrect.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Password changed successfully.",
    });

  } catch (error) {
    console.error("Change password error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to change password.",
    });
  }
}

export async function deleteAccountController(req, res) {
  try {
    const { currentPassword } = req.body;

    if (
      typeof currentPassword !== "string" ||
      !currentPassword
    ) {
      return res.status(400).json({
        success: false,
        message: "Current password is required.",
      });
    }

    const result = await deleteUserAccount(
      req.user.id,
      currentPassword
    );

    if (result.status === "not_found") {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (result.status === "invalid_password") {
      return res.status(400).json({
        success: false,
        message: "Your current password is incorrect.",
      });
    }

    // Clear authentication cookies after successful deletion.
    clearAuthCookies(res);

    return res.status(200).json({
      success: true,
      message: "Your account has been permanently deleted.",
    });

  } catch (error) {
    console.error("Delete account error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete your account.",
    });
  }
}