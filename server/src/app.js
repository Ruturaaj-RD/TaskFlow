import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import healthRoutes from "./routes/health.routes.js";
import taskRoutes from "./routes/task.routes.js";
import authRoutes from "./routes/auth.routes.js";

import errorHandler from "./middleware/error.middleware.js";

const app = express();

// Configure CORS
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

// Parse incoming JSON requests
app.use(express.json());

// Example Middleware
app.use((req, res, next) => {
  console.log(req.method, req.url);

  next();
});

app.use(cookieParser());

// Routes
app.use("/api", healthRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/auth", authRoutes);

// Error Handling Middleware
app.use(errorHandler);

export default app;