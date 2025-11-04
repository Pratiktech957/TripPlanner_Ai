export const errorHandler = (err, req, res, next) => {
  console.error("🚨 Unhandled error:", err);

  const isDev = process.env.NODE_ENV !== "production";

  res.status(err.status || 500).json({
    success: false,
    error: isDev ? err.message : "Internal server error. Please try again later.",
    ...(isDev && { stack: err.stack }),
  });
};
