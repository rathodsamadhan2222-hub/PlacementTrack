
import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";

import {
  createApplication,
  getApplications,
  getApplicationById,
  updateApplication,
  deleteApplication,
} from "../controllers/applicationController.js";

const router = express.Router();

// Protect all application endpoints
router.use(authMiddleware);

// Create application
router.post("/", createApplication);

// Get all applications
router.get("/", getApplications);

// Get one application
router.get("/:id", getApplicationById);

// Update application
router.patch("/:id", updateApplication);

// Delete application
router.delete("/:id", deleteApplication);

export default router;
