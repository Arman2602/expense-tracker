import { z } from "zod";

const budgetBodySchema = z.object({
    category: z.enum(["Food", "Travel", "Shopping", "Bills"]),
    amount: z.coerce.number().positive("Budget amount must be greater then zero"),
    month: z.coerce
        .number()
        .int("Month must be an integer")
        .min(1, "Month must be between 1 and 12")
        .max(12, "Month must be between 1 and 12"),

    year: z.coerce
        .number()
        .int("Year must be an integer")
        .min(2020, "Year must be at least 2020")
        .max(2100, "Year cannot exceed 2100"),
});

export default budgetBodySchema;