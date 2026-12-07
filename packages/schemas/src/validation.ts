import { z } from "zod";

export const ValidationSeveritySchema = z.enum(["error", "warning", "info"]);

export const ValidationIssueSchema = z.object({
  code: z.string().min(1),
  severity: ValidationSeveritySchema,
  message: z.string().min(1),
  // e.g. ["members", "2", "statAllocation"] for a path into a Team
  path: z.array(z.union([z.string(), z.number()])),
});

export const ValidationResultSchema = z.object({
  valid: z.boolean(),
  issues: z.array(ValidationIssueSchema),
});

export type ValidationSeverity = z.infer<typeof ValidationSeveritySchema>;
export type ValidationIssue = z.infer<typeof ValidationIssueSchema>;
export type ValidationResult = z.infer<typeof ValidationResultSchema>;
