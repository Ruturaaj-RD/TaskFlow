import express from "express";

import { validateBody } from "../middleware/validate.middleware.js";
import { authenticateUser } from "../middleware/auth.middleware.js";

import {
  registerSchema,
  loginSchema,
} from "../validators/auth.validator.js";

import {
  registerUserController,
  loginUserController,
  getCurrentUserController,
  logoutUserController,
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

router.post(
  "/logout",
  logoutUserController
);

router.get(
  "/me",
  authenticateUser,
  getCurrentUserController
);

router.get("/test-auth", authenticateUser, (req, res) => {
  res.status(200).json({
    success: true,
    message: "Authentication successful",
    user: req.user,
  });
});

export default router;



