import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";

import {
  createInterview,
  getInterviews,
  getInterviewById,
  updateInterview,
  deleteInterview,
} from "../controllers/interviewController.js";

const router = express.Router();

// Protect all interview endpoints
router.use(authMiddleware);

// Schedule an interview
router.post("/", createInterview);

// Get all interviews
router.get("/", getInterviews);

// Get one interview
router.get("/:id", getInterviewById);

// Update an interview
router.patch("/:id", updateInterview);

// Delete an interview
router.delete("/:id", deleteInterview);

export default router;