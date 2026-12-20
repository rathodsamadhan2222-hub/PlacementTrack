import { z } from "zod";

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must contain at least 2 characters")
    .max(50, "Name cannot exceed 50 characters"),

  email: z
    .string()
    .trim()
    .email("Please enter a valid email")
    .max(100, "Email cannot exceed 100 characters")
    .transform((value) => value.toLowerCase()),

  password: z
    .string()
    .min(8, "Password must contain at least 8 characters")
    .refine(
      (value) => Buffer.byteLength(value, "utf8") <= 72,
      "Password is too long"
    ),
});

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Please enter a valid email")
    .max(100, "Email cannot exceed 100 characters")
    .transform((value) => value.toLowerCase()),

  password: z
    .string()
    .min(1, "Password is required")
    .refine(
      (value) => Buffer.byteLength(value, "utf8") <= 72,
      "Password is too long"
    ),
});


// export const applicationQuerySchema = z.object({
//   search: z
//     .string()
//     .trim()
//     .max(100, "Search cannot exceed 100 characters")
//     .optional(),

//   status: z.enum(applicationStatuses).optional(),

//   jobType: z.enum(jobTypes).optional(),

//   workMode: z.enum(workModes).optional(),

//   page: z.coerce
//     .number()
//     .int()
//     .min(1)
//     .default(1),

//   limit: z.coerce
//     .number()
//     .int()
//     .min(1)
//     .max(50)
//     .default(10),
// });

export const updateProfileSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must contain at least 2 characters")
      .max(50, "Name cannot exceed 50 characters")
      .optional(),

    college: z
      .string()
      .trim()
      .max(100, "College cannot exceed 100 characters")
      .optional(),

    graduationYear: z
      .union([
        z.number().int().min(2000).max(2100),
        z.null(),
      ])
      .optional(),
  })
  .strict()
  .refine(
    (data) => Object.keys(data).length > 0,
    "At least one profile field must be provided"
  );
