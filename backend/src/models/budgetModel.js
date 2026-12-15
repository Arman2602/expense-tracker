
import mongoose from "mongoose";

const budgetSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        category: {
            type: String,
            enum: ["Food", "Travel", "Shopping", "Bills"],
            required: true,
        },

        amount: {
            type: Number,
            required: true,
            min: [0.01, "Budget amount must be greater than zero"],
        },

        month: {
            type: Number,
            required: true,
            min: 1,
            max: 12,
        },

        year: {
            type: Number,
            required: true,
            min: 2020,
            max: 2100,
        },
    },
    {
        timestamps: true,
    }
);

// One budget per user, category, month, and year
budgetSchema.index(
    { user: 1, category: 1, month: 1, year: 1 },
    { unique: true }
);

const Budget = mongoose.model("Budget", budgetSchema);

export default Budget;
