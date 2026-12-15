
import { z } from "zod";
import transactionBodySchema from "./transactionBodyValidator.js";

const transactionUpdateSchema = transactionBodySchema
    .partial()
    .refine(
        (data) => Object.keys(data).length > 0,
        {
            message: "At least one field must be provided"
        }
    );

export default transactionUpdateSchema;
