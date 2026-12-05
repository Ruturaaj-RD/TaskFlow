import "dotenv/config";

import app from "./app.js";
import pool from "./config/db.js";

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    // Test PostgreSQL connection
    await pool.query("SELECT 1");

    console.log("Database connection successful!");

    // Start Express server
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`TaskFlow server is running on port ${PORT}`);
    });

  } catch (error) {
    console.error("Database connection failed:", error.message);

    process.exit(1);
  }
}

startServer();