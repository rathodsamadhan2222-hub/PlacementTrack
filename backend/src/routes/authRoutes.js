
import express from "express";
import { rateLimit } from "express-rate-limit";

import authMiddleware from "../middleware/authMiddleware.js";

import {
  register,
  login,
  getMe,
  logout,
  updateProfile,
} from "../controllers/authController.js";

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts. Please try again later.",
  },
});

// Student registration
router.post("/register", register);

// Student login
router.post("/login", loginLimiter, login);

// Get authenticated student profile
router.get("/me", authMiddleware, getMe);

// Update authenticated student profile
router.patch("/me", authMiddleware, updateProfile);

// Student logout
router.post("/logout", logout);

export default router;
