
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "node:path";
import { fileURLToPath } from "node:url";

import healthRoutes from "./routes/health.routes.js";
import taskRoutes from "./routes/task.routes.js";
import authRoutes from "./routes/auth.routes.js";

import errorHandler from "./middleware/error.middleware.js";

const app = express();

// Resolve the React production build directory.
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const clientDistPath = path.resolve(
  __dirname,
  "../../client/dist"
);

// CORS is needed locally because Vite and Express
// run on different ports during development.
if (process.env.NODE_ENV !== "production") {
  app.use(
    cors({
      origin: process.env.CLIENT_URL || "http://localhost:5173",
      credentials: true,
    })
  );
}

// Parse incoming JSON requests.
app.use(express.json());

// Request logging.
app.use((req, res, next) => {
  console.log(req.method, req.url);
  next();
});

// Parse authentication cookies.
app.use(cookieParser());

// API routes.
app.use("/api", healthRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/auth", authRoutes);

// Serve the React production build in production.
if (process.env.NODE_ENV === "production") {
  app.use(express.static(clientDistPath));

  // React Router fallback.
  app.use((req, res, next) => {
    const isApiRequest =
      req.path === "/api" || req.path.startsWith("/api/");

    if (req.method !== "GET" || isApiRequest) {
      return next();
    }

    res.sendFile(
      path.join(clientDistPath, "index.html"),
      (error) => {
        if (error) {
          next(error);
        }
      }
    );
  });
}

// Centralized error handling.
app.use(errorHandler);

export default app;
