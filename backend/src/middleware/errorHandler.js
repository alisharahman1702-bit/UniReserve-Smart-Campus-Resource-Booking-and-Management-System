// Runs when a request does not match any route.
export const notFound = (req, res) => {
  res
    .status(404)
    .json({ success: false, message: `Route not found: ${req.originalUrl}` });
};

// One central place that turns any thrown error into a clean JSON reply,
// so the frontend always receives a consistent { success, message } shape.
export const errorHandler = (err, req, res, next) => {
  console.error("API error:", err.message);

  // Mongoose duplicate key (e.g. email already used).
  if (err.code === 11000) {
    return res
      .status(409)
      .json({ success: false, message: "That value is already in use." });
  }

  // Mongoose validation errors.
  if (err.name === "ValidationError") {
    const firstMessage = Object.values(err.errors)[0]?.message || "Invalid data.";
    return res.status(400).json({ success: false, message: firstMessage });
  }

  const status = err.statusCode || 500;
  res.status(status).json({
    success: false,
    message: err.message || "Something went wrong on the server.",
  });
};
