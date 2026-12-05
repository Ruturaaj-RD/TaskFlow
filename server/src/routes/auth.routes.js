
import express from "express";

import { validateBody } from "../middleware/validate.middleware.js";
import { authenticateUser } from "../middleware/auth.middleware.js";
import { requireCsrfToken } from "../middleware/csrf.middleware.js";

import {
  registerSchema,
  loginSchema,
} from "../validators/auth.validator.js";

import {
  registerUserController,
  loginUserController,
  refreshUserController,
  getCurrentUserController,
  logoutUserController,
  updateProfileController,
  changePasswordController,
  deleteAccountController,
} from "../controllers/auth.controller.js";

const router = express.Router();

router.post(
  "/register",
  validateBody(registerSchema),
  registerUserController
);

router.post(
  "/login",
  validateBody(loginSchema),
  loginUserController
);

// Refresh token does not require a valid access token.
router.post(
  "/refresh",
  refreshUserController
);

router.post(
  "/logout",
  logoutUserController
);

router.get(
  "/me",
  authenticateUser,
  getCurrentUserController
);

router.patch(
  "/profile",
  authenticateUser,
  requireCsrfToken,
  updateProfileController
);

router.patch(
  "/change-password",
  authenticateUser,
  requireCsrfToken,
  changePasswordController
);

router.delete(
  "/account",
  authenticateUser,
  requireCsrfToken,
  deleteAccountController
);

router.get("/test-auth", authenticateUser, (req, res) => {
  res.status(200).json({
    success: true,
    message: "Authentication successful",
    user: req.user,
  });
});

export default router;
