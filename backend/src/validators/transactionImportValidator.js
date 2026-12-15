
import { z } from "zod";
import transactionBodySchema from "./transactionBodyValidator.js";

const transactionImportSchema = z.object({
    transactions: z
        .array(
            transactionBodySchema.extend({
                backupId: z.string().min(1).max(100).optional(),
            })
        )
        .min(1, "At least one transaction is required")
        .max(500, "Maximum 500 transactions can be imported at once"),
});

export default transactionImportSchema;
