import jwt from "jsonwebtoken";
import User from "../models/User.js";

// ------------------------------------------------------------------
// protect: makes sure a valid JWT was sent, then loads the real user
// from the database. We NEVER trust a role or user id sent in the body;
// the identity always comes from the verified token + the database.
// ------------------------------------------------------------------
export const protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization || "";

    // Expected format: "Authorization: Bearer <token>"
    if (!header.startsWith("Bearer ")) {
      return res
        .status(401)
        .json({ success: false, message: "Not logged in. No token provided." });
    }

    const token = header.split(" ")[1];

    // Verify the signature. Throws if the token is fake or expired.
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Load the user fresh from the DB so the role is always current.
    const user = await User.findById(decoded.id);
    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: "User no longer exists." });
    }

    req.user = user; // attach for later handlers
    next();
  } catch (error) {
    return res
      .status(401)
      .json({ success: false, message: "Invalid or expired token." });
  }
};

// ------------------------------------------------------------------
// adminOnly: use AFTER protect. Blocks anyone who is not an admin.
// ------------------------------------------------------------------
export const adminOnly = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return res
      .status(403)
      .json({ success: false, message: "Admin access only." });
  }
  next();
};
