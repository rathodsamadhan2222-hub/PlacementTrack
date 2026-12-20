
import mongoose from "mongoose";

const interviewSchema = new mongoose.Schema(
  {
    // Student who owns this interview
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Application associated with this interview
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Application",
      required: true,
    },

    // Example: Technical Round 1, HR Round, Managerial Round
    roundName: {
      type: String,
      required: [true, "Interview round name is required"],
      trim: true,
      maxlength: 100,
    },

    scheduledAt: {
      type: Date,
      required: [true, "Interview date and time are required"],
    },

    mode: {
      type: String,
      enum: ["Online", "In-person", "Phone"],
      required: true,
    },

    result: {
      type: String,
      enum: ["Pending", "Passed", "Failed"],
      default: "Pending",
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

// Optimize retrieval of a student's scheduled interviews
interviewSchema.index({
  userId: 1,
  scheduledAt: 1,
});

// Optimize retrieval of interviews for an application
interviewSchema.index({
  applicationId: 1,
  scheduledAt: 1,
});

const Interview = mongoose.model("Interview", interviewSchema);

export default Interview;
