
import { z } from "zod";

const transactionQuerySchema = z.object({
    type: z.enum(["income", "expense"]).optional(),

    category: z.enum([
        "Food",
        "Travel",
        "Shopping",
        "Bills",
        "Salary",
        "Freelance"
    ]).optional(),

    search: z.string().optional(),

    startDate: z.coerce.date().optional(),
    endDate: z.coerce.date().optional(),

    sort: z.enum([
        "newest",
        "oldest",
        "highest",
        "lowest"
    ]).optional(),

    page: z.coerce.number()
        .int()
        .min(1)
        .default(1),

    limit: z.coerce.number()
        .int()
        .min(1)
        .max(100)
        .default(10)
}).refine(
    (data) => {
        if (data.startDate && data.endDate) {
            return data.startDate <= data.endDate;
        }

        return true;
    },
    {
        message: "Start date cannot be after end date",
        path: ["startDate"]
    }
);

export default transactionQuerySchema;
