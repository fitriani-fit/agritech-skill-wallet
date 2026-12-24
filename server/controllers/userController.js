const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { AppError, asyncHandler, pick } = require("../utils/helpers");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

const publicUser = (u) => ({
  _id: u._id, name: u.name, email: u.email, phone: u.phone, address: u.address, role: u.role, status: u.status,
});

// POST /api/auth/register  (always creates a farmer; admins are created by the seed script)
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, phone, address } = req.body;
  if (!name || !email || !password) throw new AppError("Name, email and password are required");
  if (!EMAIL_RE.test(email)) throw new AppError("Email is not valid");
  if (password.length < 6) throw new AppError("Password must be at least 6 characters");
  if (await User.findOne({ email: email.toLowerCase() })) throw new AppError("Email is already registered", 409);

  const hashed = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, password: hashed, phone, address, role: "farmer" });
  res.status(201).json({ token: signToken(user), user: publicUser(user) });
});

// POST /api/auth/login
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new AppError("Email and password are required");
  const user = await User.findOne({ email: String(email).toLowerCase() }).select("+password");
  if (!user || !(await bcrypt.compare(password, user.password))) throw new AppError("Wrong email or password", 401);
  if (user.status === "disabled") throw new AppError("Account is disabled. Contact the admin.", 403);
  res.json({ token: signToken(user), user: publicUser(user) });
});

// GET /api/auth/me
exports.me = asyncHandler(async (req, res) => res.json({ user: publicUser(req.user) }));

// PUT /api/auth/me  (update own profile)
exports.updateMe = asyncHandler(async (req, res) => {
  Object.assign(req.user, pick(req.body, ["name", "phone", "address"]));
  await req.user.save();
  res.json({ user: publicUser(req.user) });
});
