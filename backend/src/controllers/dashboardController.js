
import mongoose from "mongoose";

import Application from "../models/Application.js";
import Interview from "../models/Interview.js";

const applicationStatuses = [
  "Applied",
  "Shortlisted",
  "Assessment",
  "Interview",
  "Offered",
  "Rejected",
  "Withdrawn",
];

const interviewResults = [
  "Pending",
  "Passed",
  "Failed",
];

export const getDashboardStats = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.userId);
    const now = new Date();

    // Run independent database queries concurrently
    const [
      totalApplications,
      totalInterviews,
      applicationCounts,
      interviewCounts,
      upcomingInterviews,
      recentApplications,
    ] = await Promise.all([
      // Total applications belonging to this student
      Application.countDocuments({
        userId,
      }),

      // Total interviews belonging to this student
      Interview.countDocuments({
        userId,
      }),

      // Group applications by status
      Application.aggregate([
        { $match: { userId } },
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]),

      // Group interviews by result
      Interview.aggregate([
        { $match: { userId } },
        {
          $group: {
            _id: "$result",
            count: { $sum: 1 },
          },
        },
      ]),

      // Find the next five pending interviews
      Interview.find({
        userId,
        scheduledAt: { $gte: now },
        result: "Pending",
      })
        .sort({ scheduledAt: 1 })
        .limit(5)
        .populate(
          "applicationId",
          "companyName jobRole status"
        ),

      // Find the five most recently created applications
      Application.find({ userId })
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

    // Include statuses with zero applications
    const applicationStatusCounts = applicationStatuses.map(
      (status) => ({
        status,
        count:
          applicationCounts.find(
            (item) => item._id === status
          )?.count ?? 0,
      })
    );

    // Include interview results with zero counts
    const interviewResultCounts = interviewResults.map(
      (result) => ({
        result,
        count:
          interviewCounts.find(
            (item) => item._id === result
          )?.count ?? 0,
      })
    );

    return res.status(200).json({
      success: true,

      stats: {
        totalApplications,
        totalInterviews,
        applicationStatusCounts,
        interviewResultCounts,
      },

      upcomingInterviews,
      recentApplications,
    });
  } catch (error) {
    console.error("Dashboard statistics error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to load dashboard statistics",
    });
  }
};
