
import { z } from "zod";

const interviewModes = [
  "Online",
  "In-person",
  "Phone",
];

const interviewResults = [
  "Pending",
  "Passed",
  "Failed",
];

// Create interview validation
export const createInterviewSchema = z.object({
  applicationId: z
    .string()
    .regex(
      /^[0-9a-fA-F]{24}$/,
      "Valid application ID is required"
    ),

  roundName: z
    .string()
    .trim()
    .min(2, "Round name must contain at least 2 characters")
    .max(100, "Round name cannot exceed 100 characters"),

  scheduledAt: z.coerce.date(),

  mode: z.enum(interviewModes),

  result: z.enum(interviewResults).optional(),

  notes: z
    .string()
    .trim()
    .max(2000, "Notes cannot exceed 2000 characters")
    .optional(),
}).strict();

// Update interview validation
export const updateInterviewSchema = z.object({
  roundName: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .optional(),

  scheduledAt: z.coerce.date().optional(),

  mode: z.enum(interviewModes).optional(),

  result: z.enum(interviewResults).optional(),

  notes: z
    .string()
    .trim()
    .max(2000)
    .optional(),
})
.strict()
.refine(
  (data) => Object.keys(data).length > 0,
  "At least one field must be provided"
);
