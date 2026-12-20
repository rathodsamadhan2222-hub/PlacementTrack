
import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema(
  {
    // Student who owns this application
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // Company details
    companyName: {
      type: String,
      required: [true, "Company name is required"],
      trim: true,
      maxlength: 100,
    },

    jobRole: {
      type: String,
      required: [true, "Job role is required"],
      trim: true,
      maxlength: 100,
    },

    jobType: {
      type: String,
      required: true,
      enum: ["Internship", "Full-time", "Part-time", "Contract"],
    },

    location: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    workMode: {
      type: String,
      enum: ["On-site", "Remote", "Hybrid"],
      default: "On-site",
    },

    // Compensation: supports values such as 6 LPA or ₹25,000/month
    ctc: {
      type: String,
      trim: true,
      maxlength: 50,
      default: "",
    },

    appliedAt: {
      type: Date,
      default: Date.now,
    },

    status: {
      type: String,
      enum: [
        "Applied",
        "Shortlisted",
        "Assessment",
        "Interview",
        "Offered",
        "Rejected",
        "Withdrawn",
      ],
      default: "Applied",
    },

    jobUrl: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    notes: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

// Optimize retrieval of a student's applications by application date
applicationSchema.index({ userId: 1, appliedAt: -1 });

const Application = mongoose.model(
  "Application",
  applicationSchema
);

export default Application;
