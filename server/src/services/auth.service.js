import argon2 from "argon2";
import pool from "../config/db.js";

import {
  createHash,
  randomBytes,
  randomUUID,
} from "node:crypto";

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

export function hashRefreshToken(token) {
  return createHash("sha256")
    .update(token)
    .digest("hex");
}

export async function createRefreshToken(userId, familyId = randomUUID()) {
  // Generate a cryptographically secure random token.
  const refreshToken = randomBytes(64).toString("hex");

  // Hash the original token before database storage.
  const tokenHash = hashRefreshToken(refreshToken);

  // Store only the hash in PostgreSQL.
  const result = await pool.query(
    `INSERT INTO refresh_tokens (
       user_id,
       family_id,
       token_hash,
       expires_at
     )
     VALUES (
       $1,
       $2,
       $3,
       NOW() + INTERVAL '7 days'
     )
     RETURNING id, family_id, expires_at`,
    [
      userId,
      familyId,
      tokenHash,
    ]
  );

  const savedToken = result.rows[0];

  // Return the original token to the caller.
  // Never store the original token in the database.
  return {
    refreshToken,
    tokenId: savedToken.id,
    familyId: savedToken.family_id,
    expiresAt: savedToken.expires_at,
  };
}

export async function rotateRefreshToken(refreshToken) {

  // Reject malformed tokens before querying the database.
  if (
    typeof refreshToken !== "string" ||
    !/^[a-f0-9]{128}$/.test(refreshToken)
  ) {
    return { status: "invalid" };
  }

  // Hash the incoming refresh token.
  const tokenHash = hashRefreshToken(refreshToken);

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Find the token and lock its database row.
    const tokenResult = await client.query(
      `SELECT
         id,
         user_id,
         family_id,
         expires_at,
         used_at,
         revoked_at,
         expires_at <= CURRENT_TIMESTAMP AS is_expired
       FROM refresh_tokens
       WHERE token_hash = $1
       FOR UPDATE`,
      [tokenHash]
    );

    const storedToken = tokenResult.rows[0];

    // Token doesn't exist.
    if (!storedToken) {
      await client.query("COMMIT");

      return { status: "invalid" };
    }

    // Previously used or revoked token detected.
    if (storedToken.used_at || storedToken.revoked_at) {

      // Revoke every token belonging to this login session.
      await client.query(
        `UPDATE refresh_tokens
         SET revoked_at = COALESCE(
           revoked_at,
           CURRENT_TIMESTAMP
         )
         WHERE family_id = $1`,
        [storedToken.family_id]
      );

      await client.query("COMMIT");

      return { status: "reuse" };
    }

    // Token has expired.
    if (storedToken.is_expired) {

      await client.query(
        `UPDATE refresh_tokens
         SET revoked_at = CURRENT_TIMESTAMP
         WHERE id = $1`,
        [storedToken.id]
      );

      await client.query("COMMIT");

      return { status: "expired" };
    }

    // Retrieve safe user information.
    const userResult = await client.query(
      `SELECT id, name, email, created_at
       FROM users
       WHERE id = $1`,
      [storedToken.user_id]
    );

    const user = userResult.rows[0];

    if (!user) {
      await client.query(
        `UPDATE refresh_tokens
         SET revoked_at = CURRENT_TIMESTAMP
         WHERE family_id = $1`,
        [storedToken.family_id]
      );

      await client.query("COMMIT");

      return { status: "invalid" };
    }

    // Generate a completely new refresh token.
    const newRefreshToken = randomBytes(64).toString("hex");

    const newTokenHash = hashRefreshToken(newRefreshToken);

    // Store the replacement token in the same family.
    const newTokenResult = await client.query(
      `INSERT INTO refresh_tokens (
         user_id,
         family_id,
         token_hash,
         expires_at
       )
       VALUES (
         $1,
         $2,
         $3,
         CURRENT_TIMESTAMP + INTERVAL '7 days'
       )
       RETURNING id, expires_at`,
      [
        storedToken.user_id,
        storedToken.family_id,
        newTokenHash,
      ]
    );

    const newStoredToken = newTokenResult.rows[0];

    // Mark the old token as used and link it to its replacement.
    const updateResult = await client.query(
      `UPDATE refresh_tokens
       SET
         used_at = CURRENT_TIMESTAMP,
         replaced_by_token_id = $1
       WHERE id = $2
         AND used_at IS NULL
         AND revoked_at IS NULL`,
      [
        newStoredToken.id,
        storedToken.id,
      ]
    );

    if (updateResult.rowCount !== 1) {
      throw new Error("Refresh token rotation failed.");
    }

    // Save the complete rotation.
    await client.query("COMMIT");

    return {
      status: "rotated",
      refreshToken: newRefreshToken,
      user: user,
      familyId: storedToken.family_id,
      expiresAt: newStoredToken.expires_at,
    };

  } catch (error) {

    await client.query("ROLLBACK").catch(() => { });

    throw error;

  } finally {
    client.release();
  }
}

export async function revokeRefreshToken(refreshToken) {
  // Ignore missing or malformed tokens.
  if (
    typeof refreshToken !== "string" ||
    !/^[a-f0-9]{128}$/.test(refreshToken)
  ) {
    return false;
  }

  const tokenHash = hashRefreshToken(refreshToken);

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Find and lock the supplied refresh token.
    const result = await client.query(
      `SELECT family_id
       FROM refresh_tokens
       WHERE token_hash = $1
       FOR UPDATE`,
      [tokenHash]
    );

    const storedToken = result.rows[0];

    if (!storedToken) {
      await client.query("COMMIT");
      return false;
    }

    // Revoke the complete login session.
    await client.query(
      `UPDATE refresh_tokens
       SET revoked_at = COALESCE(
         revoked_at,
         CURRENT_TIMESTAMP
       )
       WHERE family_id = $1`,
      [storedToken.family_id]
    );

    await client.query("COMMIT");

    return true;

  } catch (error) {
    await client.query("ROLLBACK").catch(() => { });
    throw error;

  } finally {
    client.release();
  }
}

export async function updateUserName(userId, name) {
  const result = await pool.query(
    `UPDATE users
     SET name = $1
     WHERE id = $2
     RETURNING id, name, email, created_at, updated_at`,
    [name.trim(), userId]
  );

  return result.rows[0] || null;
}

export async function changeUserPassword(
  userId,
  currentPassword,
  newPassword,
  currentFamilyId
) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Get the user's existing password hash.
    const result = await client.query(
      `SELECT password_hash
       FROM users
       WHERE id = $1
       FOR UPDATE`,
      [userId]
    );

    if (result.rowCount === 0) {
      await client.query("ROLLBACK");
      return { status: "not_found" };
    }

    // Verify the current password.
    const isValid = await argon2.verify(
      result.rows[0].password_hash,
      currentPassword
    );

    if (!isValid) {
      await client.query("ROLLBACK");
      return { status: "invalid_current_password" };
    }

    // Hash the new password using Argon2id.
    const newPasswordHash = await argon2.hash(
      newPassword,
      {
        type: argon2.argon2id,
      }
    );

    // Update the password.
    await client.query(
      `UPDATE users
       SET password_hash = $1
       WHERE id = $2`,
      [newPasswordHash, userId]
    );

    // Revoke all other login sessions.
    await client.query(
      `UPDATE refresh_tokens
       SET revoked_at = CURRENT_TIMESTAMP
       WHERE user_id = $1
       AND family_id <> $2
       AND revoked_at IS NULL`,
      [userId, currentFamilyId]
    );

    await client.query("COMMIT");

    return { status: "updated" };

  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function isSessionFamilyActive(userId, familyId) {
  const result = await pool.query(
    `SELECT EXISTS (
       SELECT 1
       FROM refresh_tokens
       WHERE user_id = $1
         AND family_id = $2
         AND revoked_at IS NULL
         AND used_at IS NULL
         AND expires_at > CURRENT_TIMESTAMP
     ) AS active`,
    [userId, familyId]
  );

  return result.rows[0].active;
}

export async function deleteUserAccount(userId, currentPassword) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const result = await client.query(
      `SELECT password_hash
       FROM users
       WHERE id = $1
       FOR UPDATE`,
      [userId]
    );

    if (result.rowCount === 0) {
      await client.query("ROLLBACK");
      return { status: "not_found" };
    }

    const isValid = await argon2.verify(
      result.rows[0].password_hash,
      currentPassword
    );

    if (!isValid) {
      await client.query("ROLLBACK");
      return { status: "invalid_password" };
    }

    await client.query(
      `DELETE FROM users
       WHERE id = $1`,
      [userId]
    );

    await client.query("COMMIT");

    return { status: "deleted" };

  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}