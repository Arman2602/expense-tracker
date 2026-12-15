
import { z } from "zod";
import budgetBodySchema from "./budgetValidator.js";

const budgetImportSchema = z.object({
    budgets: z
        .array(budgetBodySchema)
        .min(1, "At least one budget is required")
        .max(500, "Maximum 500 budgets can be imported at once"),
});

export default budgetImportSchema;
