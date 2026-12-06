// for routes that do not exist
exports.notFound = (req, res, next) => {
  res.status(404);
  next(new Error("Route not found"));
};

// one place to handle all errors
exports.errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message;

  // mongoose validation error (like short password)
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(", ");
  }

  // wrong id format
  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid id";
  }

  // duplicate key (like same email)
  if (err.code === 11000) {
    statusCode = 400;
    message = "Already exists";
  }

  // bad or expired token
  if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Invalid or expired token";
  }

  // dont show internal error details in production
  if (statusCode === 500 && process.env.NODE_ENV === "production") {
    message = "Something went wrong";
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
};