import Budget from "../models/budgetModel.js";
import Transaction from "../models/transactionModel.js";
import mongoose from "mongoose";

const createBudget = async (req, res, next) => {
    try {
        const { category, amount, month, year } = req.validatedBody;
        const budget = await Budget.create({
            user: req.user.id,
            category,
            amount,
            month,
            year,
        });

        return res.status(201).json({
            message: "Budget created successfully",
            budget,
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "A budget for this category and month already exists",
            });
        }

        next(error);
    }
}

const getBudgets = async (req, res, next) => {
    try {
        const budgets = await Budget.find({
            user: req.user.id
        }).sort({ year: -1, month: -1, category: 1 });
        return res.status(200).json({
            count: budgets.length,
            budgets,
        });
    } catch (error) {
        next(error);
    }
}

const getBudgetByid = async (req, res, next) => {
    try {
        const budget = await Budget.findOne({
            _id: req.params.id,
            user: req.user.id
        });
        if (!budget) {
            return res.status(404).json({
                message: "Budget not found",
            });
        }

        return res.status(200).json({ budget });
    } catch (error) {
        next(error);
    }
}

const updateBudget = async (req, res, next) => {
    try {
        const updates = req.validatedBody;
        const budget = await Budget.findOneAndUpdate({
            _id: req.params.id,
            user: req.user.id,
        },
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        if (!budget) {
            return res.status(404).json({
                message: "Budget not found",
            });
        }

        return res.status(200).json({
            message: "Budget updated successfully",
            budget,
        });
    } catch (error) {
        next(error)
    }
}

const clearBudgets = async (req, res, next) => {
    try {
        const result = await Budget.deleteMany({
            user: req.user.id
        });

        return res.status(200).json({
            message: "All budgets deleted successfully",
            deleted: result.deletedCount
        });
    } catch (error) {
        next(error);
    }
};

const deleteBudget = async (req, res, next) => {
    try {
        const budget = await Budget.findOneAndDelete(
            {
                _id: req.params.id,
                user: req.user.id
            }
        );

        if (!budget) {
            return res.status(404).json({
                message: "Budget not found",
            });
        }
        return res.status(200).json({
            message: "Budget deleted successfully",
            budget,
        });
    } catch (error) {
        next(error);
    }
}


const getBudgetUsage = async (req, res, next) => {
    try {
        const budget = await Budget.findOne({
            _id: req.params.id,
            user: req.user.id,
        });

        if (!budget) {
            return res.status(404).json({
                message: "Budget not found",
            });
        }
        const startDate = new Date(
            Date.UTC(budget.year, budget.month - 1, 1)
        );

        const endDate = new Date(
            Date.UTC(budget.year, budget.month, 1)
        );

        const result = await Transaction.aggregate([
            {
                $match: {
                    user: budget.user,
                    category: budget.category,
                    type: "expense",
                    date: {
                        $gte: startDate,
                        $lt: endDate,
                    },
                },
            },
            {
                $group: {
                    _id: null,
                    totalSpent: { $sum: "$amount" },
                },
            },
        ]);

        const spent = result[0]?.totalSpent ?? 0;
        const remaining = budget.amount - spent;
        const percentageUsed =
            (spent / budget.amount) * 100;

        return res.status(200).json({
            budget,
            spent,
            remaining,
            percentageUsed: Number(percentageUsed.toFixed(2)),
            exceeded: spent > budget.amount,
        });
    } catch (error) {
        next(error);
    }
};


const getMonthlyBudgetOverview = async (req, res, next) => {
    try {
        const { month, year } = req.validatedQuery;

        // 1. Get all budgets for this user and selected month/year
        const budgets = await Budget.find({
            user: req.user.id,
            month,
            year
        });

        // 2. Calculate the UTC date range for the selected month
        const startDate = new Date(Date.UTC(year, month - 1, 1));
        const endDate = new Date(Date.UTC(year, month, 1));

        // 3. Calculate total expenses grouped by category
        const spending = await Transaction.aggregate([
            {
                $match: {
                    user: new mongoose.Types.ObjectId(req.user.id),
                    type: "expense",
                    date: {
                        $gte: startDate,
                        $lt: endDate
                    }
                }
            },
            {
                $group: {
                    _id: "$category",
                    totalSpent: { $sum: "$amount" }
                }
            }
        ]);

        // 4. Create a Map for quick category-wise spending lookup
        const spendingMap = new Map(
            spending.map(item => [item._id, item.totalSpent])
        );

        // 5. Combine budget and spending information
        const overview = budgets.map(budget => {
            const spent = spendingMap.get(budget.category) ?? 0;
            const remaining = budget.amount - spent;
            const percentageUsed = (spent / budget.amount) * 100;

            return {
                budgetId: budget._id,
                category: budget.category,
                budgetAmount: budget.amount,
                spent,
                remaining,
                percentageUsed: Number(percentageUsed.toFixed(2)),
                exceeded: spent > budget.amount
            };
        });

        // 6. Send response
        return res.status(200).json({
            month,
            year,
            count: overview.length,
            overview
        });

    } catch (error) {
        next(error);
    }
};



const importBudgets = async (req, res, next) => {
    try {
        const budgets = req.validatedBody.budgets;

        const operations = budgets.map((budget) => ({
            updateOne: {
                filter: {
                    user: req.user.id,
                    category: budget.category,
                    month: budget.month,
                    year: budget.year,
                },
                update: {
                    $setOnInsert: {
                        ...budget,
                        user: req.user.id,
                    },
                },
                upsert: true,
            },
        }));

        const result = await Budget.bulkWrite(operations, {
            ordered: false,
        });

        return res.status(201).json({
            message: "Budgets imported successfully",
            imported: result.upsertedCount,
            skipped: budgets.length - result.upsertedCount,
        });
    } catch (error) {
        next(error);
    }
};





export { createBudget, getBudgets, updateBudget, deleteBudget, getBudgetByid, getBudgetUsage, getMonthlyBudgetOverview, importBudgets, clearBudgets };