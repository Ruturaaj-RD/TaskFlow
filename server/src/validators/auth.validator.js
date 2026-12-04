import { z } from "zod";

export const registerSchema = z.object({
  name: z.string()
    .trim()
    .min(1, "Name is required")
    .max(100, "Name is too long"),

  email: z.string()
    .trim()
    .toLowerCase()
    .email("Enter a valid email address"),

  password: z.string()
    .min(8, "Password must contain at least 8 characters")
    .max(128, "Password cannot exceed 128 characters"),
});

export const loginSchema = z.object({
  email: z.string()
    .trim()
    .toLowerCase()
    .email("Enter a valid email address"),

  password: z.string()
    .min(1, "Password is required")
    .max(128, "Password cannot exceed 128 characters"),
});