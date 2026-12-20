import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";
import { getDashboardStats } from "../controllers/dashboardController.js";

const router = express.Router();

// Protect dashboard endpoint
router.use(authMiddleware);

// Get dashboard statistics
router.get("/stats", getDashboardStats);

export default router;