import { z } from "zod";

export const enquiryUpdateSchema = z.object({
  status: z.enum(["NEW", "IN_PROGRESS", "RESOLVED", "SPAM"]).optional(),
  adminNotes: z.string().trim().max(5000).nullable().optional(),
}).refine((data) => data.status !== undefined || data.adminNotes !== undefined, "Provide a status or admin note to update.");
