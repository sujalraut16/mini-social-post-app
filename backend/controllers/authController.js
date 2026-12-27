import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/user.js";

// Send a token plus safe user details (never the hash)
const sendAuth = (res, status, user) => {
  const token = jwt.sign({ id: user._id, username: user.username }, process.env.JWT_SECRET, { expiresIn: "7d" });
  res.status(status).json({ token, user: { id: user._id, username: user.username, email: user.email } });
};

export const register = async (req, res) => {
  const { username, email, password } = req.body ?? {};
  if (![username, email, password].every((v) => typeof v === "string" && v.trim()) || password.length < 6) {
    return res.status(400).json({ message: "Username, email and a 6+ character password are required" });
  }
  try {
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ username, email, passwordHash });
    sendAuth(res, 201, user);
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "Email or username already taken" });
    throw error;
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== "string" || typeof password !== "string") {
    return res.status(400).json({ message: "Email and password are required" });
  }
  const user = await User.findOne({ email: email.trim().toLowerCase() });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ message: "Invalid email or password" });
  }
  sendAuth(res, 200, user);
};