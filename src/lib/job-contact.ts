import { z } from "zod";

export const jobContactFieldsSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Enter the person's name.")
    .max(120, "Keep the name under 120 characters."),
  roleLabel: z
    .string()
    .trim()
    .min(1, "Enter a role label.")
    .max(80, "Keep the role label under 80 characters."),
});

export const jobContactInputSchema = jobContactFieldsSchema.extend({
  jobId: z.string().uuid("Choose a valid job."),
});

export type JobContactFields = z.infer<typeof jobContactFieldsSchema>;
