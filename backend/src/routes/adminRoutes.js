import express from "express";
import {
  listUsers,
  dashboard,
  usageReport,
} from "../controllers/adminController.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();

// All admin routes require a logged-in admin.
router.get("/users", protect, adminOnly, listUsers);
router.get("/dashboard", protect, adminOnly, dashboard);
router.get("/report", protect, adminOnly, usageReport);

export default router;
