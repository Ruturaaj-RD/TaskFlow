import {
  registerUser,
  loginUser,
  getUserById,
} from "../services/auth.service.js";

import { generateAccessToken } from "../utils/token.js";

export async function registerUserController(req, res, next) {
  try {
    const user = await registerUser(req.body);

    res.status(201).json({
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
    // First verify the user
    const user = await loginUser(req.body);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // After successful verification generate access token and send
    const accessToken = generateAccessToken(user.id);

    res.cookie("access_token", accessToken, {
      httpOnly: true,
      // Requires HTTPS in production.
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      // Make cookie available to /api/ paths
      path: "/api",
      // Expires the cookie after 15 minutes
      maxAge: 15 * 60 * 1000,
    });

    res.status(200).json({
      success: true,
      message: "Login successful",
      user,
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

    res.status(200).json({
      success: true,
      user,
    });

  } catch (error) {
    next(error);
  }
}

export async function logoutUserController(req, res, next) {
  try {
    res.clearCookie("access_token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/api",
    });

    res.status(200).json({
      success: true,
      message: "Logout successful",
    });

  } catch (error) {
    next(error);
  }
}