
import { z } from "zod";

const jobTypes = [
  "Internship",
  "Full-time",
  "Part-time",
  "Contract",
];

const workModes = [
  "On-site",
  "Remote",
  "Hybrid",
];

const applicationStatuses = [
  "Applied",
  "Shortlisted",
  "Assessment",
  "Interview",
  "Offered",
  "Rejected",
  "Withdrawn",
];

// Create application validation
export const createApplicationSchema = z.object({
  companyName: z
    .string()
    .trim()
    .min(2, "Company name must contain at least 2 characters")
    .max(100, "Company name cannot exceed 100 characters"),

  jobRole: z
    .string()
    .trim()
    .min(2, "Job role must contain at least 2 characters")
    .max(100, "Job role cannot exceed 100 characters"),

  jobType: z.enum(jobTypes),

  location: z
    .string()
    .trim()
    .max(100, "Location cannot exceed 100 characters")
    .optional(),

  workMode: z.enum(workModes).optional(),

  ctc: z
    .string()
    .trim()
    .max(50, "CTC cannot exceed 50 characters")
    .optional(),

  appliedAt: z.coerce.date().optional(),

  status: z.enum(applicationStatuses).optional(),

  jobUrl: z.union([
    z
      .string()
      .trim()
      .url()
      .max(500)
      .refine((value) => /^https?:\/\//i.test(value), {
        message: "Job URL must use HTTP or HTTPS",
      }),
    z.literal(""),
  ]).optional(),

  notes: z
    .string()
    .trim()
    .max(2000, "Notes cannot exceed 2000 characters")
    .optional(),
}).strict();

// Update application validation
export const updateApplicationSchema =
  createApplicationSchema
    .partial()
    .strict()
    .refine(
      (data) => Object.keys(data).length > 0,
      "At least one field must be provided"
    );

    // Application search, filtering and pagination validation
export const applicationQuerySchema = z.object({
  search: z
    .string()
    .trim()
    .max(100, "Search cannot exceed 100 characters")
    .optional(),

  status: z.enum(applicationStatuses).optional(),

  jobType: z.enum(jobTypes).optional(),

  workMode: z.enum(workModes).optional(),

  page: z.coerce
    .number()
    .int()
    .min(1)
    .default(1),

  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(50)
    .default(10),
});