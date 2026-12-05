
import pg from "pg";

const { Pool } = pg;

let poolConfig;

// Production or any environment using a connection string.
if (process.env.DATABASE_URL) {
  poolConfig = {
    connectionString: process.env.DATABASE_URL,
  };
} else {
  // Existing local PostgreSQL configuration.
  poolConfig = {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  };
}

const pool = new Pool(poolConfig);

// Handle unexpected errors from idle database connections.
pool.on("error", (error) => {
  console.error("Unexpected database error:", error.message);
});

export default pool;
