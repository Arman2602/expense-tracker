
export const calculateBudgetDetails = (
    budget,
    transactions,
    categories
) => {
    const category = getBudgetCategory(budget, categories);

    const spent = getBudgetSpent(
        budget,
        transactions,
        categories
    );

    const remaining = getRemainingBudget(
        budget.budgetAmount,
        spent
    );

    const percentage = getBudgetPercentage(
        spent,
        budget.budgetAmount
    );

    return {
        category,
        spent,
        remaining,
        percentage,
    };
};

export const getBudgetCategory = (budget, categories) => {
    return categories.find(
        (category) => category.name === budget.category
    );
};

export const getRemainingBudget = (budgetAmount, spent) => {
    return Number(budgetAmount) - spent;
};

export const getBudgetPercentage = (spent, budgetAmount) => {
    if (Number(budgetAmount) === 0) return 0;

    return Math.round(
        (spent / Number(budgetAmount)) * 100
    );
};

export const getBudgetSpent = (
    budget,
    transactions,
    categories
) => {
    const matchedCategory = getBudgetCategory(budget, categories);

    if (!matchedCategory) return 0;

    const filteredTransactions = transactions.filter(
        (transaction) => {
            const transactionDate = new Date(transaction.date);

            const transactionMonth = transactionDate.getUTCMonth() + 1;
            const transactionYear = transactionDate.getUTCFullYear();

            return (
                transaction.categoryId === matchedCategory.id &&
                transaction.type === "expense" &&
                transactionMonth === Number(budget.month) &&
                transactionYear === Number(budget.year)
            );
        }
    );

    return filteredTransactions.reduce(
        (total, transaction) => total + Number(transaction.amount),
        0
    );
};
