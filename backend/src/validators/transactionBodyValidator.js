import {z} from "zod";

const transactionBodySchema = z.object({
    amount: z.coerce.number().positive(),
     category: z.enum([
            "Food",
            "Travel",
            "Shopping",
            "Bills",
            "Salary",
            "Freelance"
        ]),
        type: z.enum(["income", "expense"]),
        description: z.string().trim().max(500).optional(),
        date: z.coerce.date().optional()
})

export default transactionBodySchema;