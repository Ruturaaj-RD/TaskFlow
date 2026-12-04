function errorHandler(err, req, res, next) {
  console.error("Error:", err.message);

    // Duplicate email
  if (
    err.code === "23505" &&
    err.constraint === "users_email_key"
  ) {
    return res.status(409).json({
      success: false,
      message: "An account with this email already exists",
    });
  }

  // Generic server error
  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
}

export default errorHandler;