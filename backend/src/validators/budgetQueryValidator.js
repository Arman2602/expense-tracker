
import { z } from "zod";

const budgetQuerySchema = z.object({
  month: z.coerce
    .number()
    .int()
    .min(1, "Month must be between 1 and 12")
    .max(12, "Month must be between 1 and 12"),

  year: z.coerce
    .number()
    .int()
    .min(2020, "Year must be at least 2020")
    .max(2100, "Year cannot exceed 2100"),
});

export default budgetQuerySchema;
