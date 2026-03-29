import { z } from "zod";

export const JobStatusSchema = z.enum([
  "QUEUED",
  "RUNNING",
  "COMPLETED",
  "FAILED",
  "PARTIAL",
]);

export const JobIdSchema = z.object({
  id: z.string().trim().min(1),
});
