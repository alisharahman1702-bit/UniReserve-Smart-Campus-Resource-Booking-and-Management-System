import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/User.js";

// ------------------------------------------------------------------
// Controlled setup for the FIRST admin account.
// Run once with: npm run create-admin
//
// The email and password come from .env (ADMIN_EMAIL / ADMIN_PASSWORD).
// This is the ONLY way to create an admin — public registration cannot.
// ------------------------------------------------------------------
const run = async () => {
  const { MONGODB_URI, ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.error("❌ Set ADMIN_EMAIL and ADMIN_PASSWORD in your .env first.");
    process.exit(1);
  }

  await mongoose.connect(MONGODB_URI);
  console.log("Connected to MongoDB.");

  const email = ADMIN_EMAIL.toLowerCase();
  const existing = await User.findOne({ email });

  if (existing) {
    // If the account exists, make sure it is an admin (do not duplicate).
    existing.role = "admin";
    await existing.save();
    console.log(`ℹ️  User ${email} already existed; ensured role = admin.`);
  } else {
    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
    await User.create({
      name: ADMIN_NAME || "System Admin",
      email,
      passwordHash,
      role: "admin",
    });
    console.log(`✅ Admin created: ${email}`);
  }

  await mongoose.disconnect();
  console.log("Done.");
  process.exit(0);
};

run().catch((err) => {
  console.error("Error creating admin:", err.message);
  process.exit(1);
});
