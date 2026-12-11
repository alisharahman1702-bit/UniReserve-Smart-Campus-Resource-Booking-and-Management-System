import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { signToken } from "../utils/token.js";
import { PUBLIC_ROLES } from "../utils/constants.js";

// POST /api/auth/register
// Public sign-up. Can only create a student or teacher — NEVER an admin.
export const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    // --- Basic validation (also enforced by the schema) ---
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required.",
      });
    }
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters.",
      });
    }

    // Force the role into the allowed public set. Anything else (like
    // "admin") is ignored and defaults to student.
    const safeRole = PUBLIC_ROLES.includes(role) ? role : "student";

    // Reject duplicate emails with a clear message.
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res
        .status(409)
        .json({ success: false, message: "Email is already registered." });
    }

    // Hash the password. We store only this hash, never the plain text.
    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      passwordHash,
      role: safeRole,
    });

    const token = signToken(user._id);

    res.status(201).json({
      success: true,
      message: "Registration successful.",
      token,
      user, // toJSON() already removes the password hash
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/login
// Works for students, teachers and the admin (same endpoint).
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Email and password are required." });
    }

    const user = await User.findOne({ email: email.toLowerCase() });

    // Use the SAME message for "no user" and "wrong password" so we do
    // not reveal which emails exist.
    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid email or password." });
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid email or password." });
    }

    const token = signToken(user._id);

    res.json({
      success: true,
      message: "Login successful.",
      token,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/auth/me
// Returns the currently logged-in user (used by the frontend on reload
// to restore the session from a saved token).
export const getMe = async (req, res) => {
  res.json({ success: true, user: req.user });
};
