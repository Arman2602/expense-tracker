import budgetBodySchema from "./budgetValidator.js";

const budgetUpdatedSchema = budgetBodySchema
.partial()
.refine(
    (data) => Object.keys(data).length > 0,
    { message: "At least one field must be provided" }
);

export default budgetUpdatedSchema;