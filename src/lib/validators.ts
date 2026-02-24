import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export type LoginFormData = z.infer<typeof loginSchema>;

export const signupSchema = z
  .object({
    email: z.string().email("Please enter a valid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(6, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type SignupFormData = z.infer<typeof signupSchema>;

export const newProjectSchema = z.object({
  title: z
    .string()
    .min(1, "Title is required")
    .max(100, "Title must be 100 characters or less"),
  idea: z
    .string()
    .min(10, "Please describe your project idea in at least 10 characters")
    .max(2000, "Description must be 2000 characters or less"),
});

export type NewProjectFormData = z.infer<typeof newProjectSchema>;

export const aiStepSchema = z.object({
  step_number: z.number(),
  title: z.string(),
  description: z.string(),
  youtube_search_query: z.string(),
});

export const aiStepGenerationResponseSchema = z.object({
  summary: z.string(),
  steps: z.array(aiStepSchema),
});

export type AIStep = z.infer<typeof aiStepSchema>;
export type AIStepGenerationResponse = z.infer<
  typeof aiStepGenerationResponseSchema
>;
