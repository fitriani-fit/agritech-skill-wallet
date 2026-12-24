const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { AppError, asyncHandler } = require("../utils/helpers");

/** Requires a valid "Authorization: Bearer <token>" header and loads req.user. */
const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) throw new AppError("Not logged in", 401);

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new AppError("Invalid or expired token", 401);
  }
  const user = await User.findById(payload.id);
  if (!user) throw new AppError("User no longer exists", 401);
  if (user.status === "disabled") throw new AppError("Account is disabled", 403);
  req.user = user;
  next();
});

/** Allows only the listed roles, e.g. restrictTo("admin"). Use after protect. */
const restrictTo =
  (...roles) =>
  (req, res, next) => {
    if (!roles.includes(req.user.role)) return next(new AppError("You do not have permission", 403));
    next();
  };

/** Central error handler: turns errors into consistent JSON responses. */
function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  let status = err.statusCode || 500;
  let message = err.message || "Server error";
  if (err.name === "ValidationError") {
    status = 400;
    message = Object.values(err.errors).map((e) => e.message).join(", ");
  } else if (err.name === "CastError") {
    status = 400;
    message = `Invalid ${err.path}`;
  } else if (err.code === 11000) {
    status = 409;
    message = "That value already exists";
  }
  if (status === 500) console.error(err);
  res.status(status).json({ message });
}

module.exports = { protect, restrictTo, errorHandler };
