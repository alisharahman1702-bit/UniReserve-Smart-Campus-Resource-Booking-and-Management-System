import express from "express";
import { register, login, getMe } from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.post("/register", register); // public (student/teacher only)
router.post("/login", login); // public
router.get("/me", protect, getMe); // current logged-in user

export default router;
