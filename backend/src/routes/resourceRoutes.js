import express from "express";
import {
  listResources,
  getResource,
  createResource,
  updateResource,
  archiveResource,
} from "../controllers/resourceController.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();

// Public browsing
router.get("/", listResources);
router.get("/:id", getResource);

// Admin management
router.post("/", protect, adminOnly, createResource);
router.put("/:id", protect, adminOnly, updateResource);
router.delete("/:id", protect, adminOnly, archiveResource); // archive, not hard delete

export default router;
