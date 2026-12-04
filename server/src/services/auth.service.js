import argon2 from "argon2";
import pool from "../config/db.js";

export async function registerUser({ name, email, password }) {

  // Hash the user's password
  const passwordHash = await argon2.hash(password, {
    type: argon2.argon2id,
  });

  // Insert the user into PostgreSQL
  const result = await pool.query(
    `INSERT INTO users (name, email, password_hash)
     VALUES ($1, $2, $3)
     RETURNING id, name, email, created_at`,
    [name, email, passwordHash]
  );

  return result.rows[0];
}

export async function loginUser({ email, password }) {

  // Find user by email
  const result = await pool.query(
    `SELECT id, name, email, password_hash, created_at
     FROM users
     WHERE email = $1`,
    [email]
  );

  const user = result.rows[0];

  // User doesn't exist
  if (!user) {
    return null;
  }

  // Verify password
  const isPasswordValid = await argon2.verify(
    user.password_hash,
    password
  );

  if (!isPasswordValid) {
    return null;
  }

  // Return safe user information
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    created_at: user.created_at,
  };
}

export async function getUserById(userId) {
  const result = await pool.query(
    `SELECT id, name, email, created_at
     FROM users
     WHERE id = $1`,
    [userId]
  );

  return result.rows[0] ?? null;
}