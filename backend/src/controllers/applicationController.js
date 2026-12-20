
import mongoose from "mongoose";

import Application from "../models/Application.js";

import {
  createApplicationSchema,
  updateApplicationSchema,
  applicationQuerySchema,
} from "../validators/applicationSchemas.js";

// CREATE APPLICATION
export const createApplication = async (req, res) => {
  try {
    const validation = createApplicationSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    // Ownership comes from the verified JWT, never the request body.
    const application = await Application.create({
      ...validation.data,
      userId: req.userId,
    });

    return res.status(201).json({
      success: true,
      message: "Application created successfully",
      application,
    });
  } catch (error) {
    console.error("Create application error:", error.message);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: "Invalid application data",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// GET ALL APPLICATIONS

export const getApplications = async (req, res) => {
  try {
    // Validate search, filter and pagination parameters
    const validation = applicationQuerySchema.safeParse(req.query);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid query parameters",
        errors: validation.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    const {
      search,
      status,
      jobType,
      workMode,
      page,
      limit,
    } = validation.data;

    // Always restrict results to the authenticated student
    const filter = {
      userId: req.userId,
    };

    // Filter by application status
    if (status) {
      filter.status = status;
    }

    // Filter by job type
    if (jobType) {
      filter.jobType = jobType;
    }

    // Filter by work mode
    if (workMode) {
      filter.workMode = workMode;
    }

    // Search company name or job role
    if (search) {
      const escapedSearch = search.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.$or = [
        { companyName: { $regex: escapedSearch, $options: "i" } },
        { jobRole: { $regex: escapedSearch, $options: "i" } },
      ];
    }

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Fetch records and total count concurrently
    const [applications, total] = await Promise.all([
      Application.find(filter)
        .sort({ appliedAt: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit),

      Application.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(total / limit);

    return res.status(200).json({
      success: true,
      applications,
      pagination: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    console.error("Get applications error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// GET SINGLE APPLICATION
export const getApplicationById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID",
      });
    }

    // Check both application ID and ownership.
    const application = await Application.findOne({
      _id: id,
      userId: req.userId,
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    return res.status(200).json({
      success: true,
      application,
    });
  } catch (error) {
    console.error("Get application error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// UPDATE APPLICATION
export const updateApplication = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID",
      });
    }

    const validation = updateApplicationSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    // The ownership condition prevents editing another student's record.
    const application = await Application.findOneAndUpdate(
      {
        _id: id,
        userId: req.userId,
      },
      {
        $set: validation.data,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Application updated successfully",
      application,
    });
  } catch (error) {
    console.error("Update application error:", error.message);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: "Invalid application data",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// DELETE APPLICATION
export const deleteApplication = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID",
      });
    }

    // Delete only if the application belongs to the logged-in student.
    const application = await Application.findOneAndDelete({
      _id: id,
      userId: req.userId,
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Application deleted successfully",
    });
  } catch (error) {
    console.error("Delete application error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
