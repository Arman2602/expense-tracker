
import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema({
    amount: {
        type: Number,
        required: true,
        min: [0.01, "Amount must be greater than zero"]
    },

    category: {
        type: String,
        enum: ["Food", "Travel", "Shopping", "Bills", "Salary", "Freelance"],
        required: true
    },

    type: {
        type: String,
        enum: ["income", "expense"],
        required: true
    },

    description: {
        type: String,
        trim: true,
        maxlength: [200, "Description cannot exceed 200 characters"]
    },

    date: {
        type: Date,
        required: true
    },

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    backupId: {
        type: String,
        immutable: true,
        default: () => new mongoose.Types.ObjectId().toString()
    },
}, {
    timestamps: true
});

transactionSchema.index(
    { user: 1, backupId: 1 },
    {
        unique: true,
        partialFilterExpression: {
            backupId: { $type: "string" }
        }
    }
);

const Transaction = mongoose.model("Transaction", transactionSchema);

export default Transaction;
