
const notFound = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: "API route not found"
  });
};

const errorHandler = (err, req, res, next) => {
  console.error(err.message);

  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal Server Error";

  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map(error => error.message)
      .join(", ");
  }

  if (err.code === 11000) {
    statusCode = 409;
    message = "Duplicate value already exists";
  }

  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid ID or data format";
  }

  res.status(statusCode).json({
    success: false,
    message
  });
};

module.exports = {
  notFound,
  errorHandler
};
