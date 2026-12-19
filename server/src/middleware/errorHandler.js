export function notFoundHandler(req, res) {
  res.status(404).json({ message: "Route not found." });
}

export function errorHandler(error, req, res, next) {
  console.error(error);

  if (error.name === "ValidationError") {
    const message = Object.values(error.errors)
      .map((item) => item.message)
      .join(" ");
    return res.status(400).json({ message });
  }

  if (error.name === "CastError") {
    return res.status(400).json({ message: "Invalid value provided." });
  }

  if (error.type === "entity.parse.failed") {
    return res
      .status(400)
      .json({ message: "Request body must be valid JSON." });
  }

  const statusCode =
    Number.isInteger(error.status) && error.status >= 400 && error.status <= 599
      ? error.status
      : 500;

  return res
    .status(statusCode)
    .json({ message: "Something went wrong. Please try again." });
}