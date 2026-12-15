import { toast } from "sonner";
import api from "../services/api";

export const exportData = async () => {
    try {
        // Fetch first page
        const firstResponse = await api.get("/transactions", {
            params: {
                page: 1,
                limit: 100,
            },
        });

        const allTransactions = [
            ...firstResponse.data.transactions,
        ];

        const totalPages = firstResponse.data.pagination.total_pages;

        // Fetch remaining pages
        if (totalPages > 1) {
            const remainingPages = await Promise.all(
                Array.from(
                    { length: totalPages - 1 },
                    (_, index) =>
                        api.get("/transactions", {
                            params: {
                                page: index + 2,
                                limit: 100,
                            },
                        })
                )
            );

            remainingPages.forEach((response) => {
                allTransactions.push(...response.data.transactions);
            });
        }

        // Prepare backup data
        const data = {
            version: 1,
            exportedAt: new Date().toISOString(),
            transactions: allTransactions.map((transaction) => ({
                backupId: transaction.backupId || transaction._id,
                amount: transaction.amount,
                category: transaction.category,
                type: transaction.type,
                description: transaction.description,
                date: transaction.date,
            })),

            budgets: (
                await api.get("/budgets")
            ).data.budgets.map((budget) => ({
                category: budget.category,
                amount: budget.amount,
                month: budget.month,
                year: budget.year,
            })),
        };

        // Generate JSON file
        const blob = new Blob(
            [JSON.stringify(data, null, 2)],
            { type: "application/json" }
        );

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = `expense-tracker-backup-${new Date()
            .toISOString()
            .split("T")[0]}.json`;

        link.click();
        link.remove();

        URL.revokeObjectURL(url);

        toast.success("Data exported successfully.");
    } catch (error) {
        console.error("Export error:", error);

        toast.error(
            error.response?.data?.message ||
            "Failed to export data."
        );
    }
};



export const importData = async (file) => {
    try {
        if (!file) {
            throw new Error("No file selected.");
        }

        const text = await file.text();
        const data = JSON.parse(text);

        if (
            !data ||
            typeof data !== "object" ||
            Array.isArray(data)
        ) {
            throw new Error("Invalid backup file.");
        }

        if (data.version !== 1) {
            throw new Error("Unsupported backup file version.");
        }

        const { transactions, budgets } = data;

        if (
            transactions === undefined &&
            budgets === undefined
        ) {
            throw new Error("Backup file contains no data.");
        }

        if (
            transactions !== undefined &&
            !Array.isArray(transactions)
        ) {
            throw new Error("Invalid transactions data.");
        }

        if (
            budgets !== undefined &&
            !Array.isArray(budgets)
        ) {
            throw new Error("Invalid budgets data.");
        }

        if (
            transactions?.some((transaction) =>
                !isValidTransaction(transaction)
            )
        ) {
            throw new Error("Invalid transaction data.");
        }

        if (
            budgets?.some((budget) =>
                !isValidBudget(budget)
            )
        ) {
            throw new Error("Invalid budget data.");
        }

        return {
            transactions: transactions || [],
            budgets: budgets || [],
        };
    } catch (error) {
        throw new Error(
            error instanceof SyntaxError
                ? "Invalid JSON backup file."
                : error.message || "Failed to import backup."
        );
    }
};

const isValidTransaction = (transaction) => {
    return (
        transaction &&
        typeof transaction === "object" &&
        typeof transaction.amount === "number" &&
        transaction.amount > 0 &&
        ["Food", "Travel", "Shopping", "Bills", "Salary", "Freelance"]
            .includes(transaction.category) &&
        ["income", "expense"].includes(transaction.type) &&
        (transaction.description === undefined ||
            typeof transaction.description === "string") &&
        (transaction.date === undefined ||
            !Number.isNaN(Date.parse(transaction.date)))
    );
};

const isValidBudget = (budget) => {
    return (
        budget &&
        typeof budget === "object" &&
        ["Food", "Travel", "Shopping", "Bills"]
            .includes(budget.category) &&
        typeof budget.amount === "number" &&
        budget.amount > 0 &&
        Number.isInteger(budget.month) &&
        budget.month >= 1 &&
        budget.month <= 12 &&
        Number.isInteger(budget.year) &&
        budget.year >= 2020 &&
        budget.year <= 2100
    );
};


export const clearTransactions = async () => {
    const response = await api.delete("/transactions/clear");
    return response.data;
};

export const clearBudgets = async () => {
    const response = await api.delete("/budgets/clear");
    return response.data;
};