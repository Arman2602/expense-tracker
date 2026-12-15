import Transaction from "../models/transactionModel.js";

const createTransaction = async (req, res, next) => {
    try {
        const { amount, category, type, description, date } = req.body;
        const transaction = await Transaction.create({
            amount,
            category,
            type,
            description,
            date,
            user: req.user.id
        })

        return res.status(201).json({
            message: "transaction created successfully",
            transaction
        })
    } catch (error) {
        next(error);
    }
};

const getTransactions = async (req, res, next) => {
    try {
        const { type, category, search, startDate, endDate, sort, page, limit } = req.validatedQuery;
        const p = page
        const l = limit

        const skip = (p - 1) * l
        const filter = {
            user: req.user.id
        }

        if (type) {
            filter.type = type;
        }

        if (category) {
            filter.category = category;
        }

        if (search) {
            filter.description = {
                $regex: search,
                $options: "i"
            };
        }

        if (startDate || endDate) {
            filter.date = {};

            if (startDate) {
                filter.date.$gte = startDate;
            }

            if (endDate) {
                const exclusiveEndDate = new Date(endDate);
                exclusiveEndDate.setUTCDate(exclusiveEndDate.getUTCDate() + 1);

                filter.date.$lt = exclusiveEndDate;
            }
        }
        const sortOptionsMap = {
            newest: { date: -1, _id: -1 },
            oldest: { date: 1, _id: 1 },
            highest: { amount: -1, _id: -1 },
            lowest: { amount: 1, _id: 1 }
        };

        const sortOptions = sortOptionsMap[sort] || sortOptionsMap.newest;
        const total = await Transaction.countDocuments(filter);
        const total_pages = Math.ceil(total / l);
        const transactions = await Transaction.find(filter).sort(sortOptions).skip(skip).limit(l);
        return res.status(200).json({
            transactions,
            pagination: {
                page: p,
                limit: l,
                total,
                total_pages
            }
        });
    } catch (error) {
        next(error);
    }
}

const getTransaction = async (req, res, next) => {
    try {
        const transaction = await Transaction.findOne({
            _id: req.params.id,
            user: req.user.id
        })
        if (!transaction) {
            return res.status(404).json({
                message: "Cannot find the transaction"
            });
        }
        res.status(200).json(transaction);
    } catch (error) {
        next(error);
    }
}


const updateTransaction = async (req, res, next) => {
    try {
        const { amount, category, type, description, date } = req.body;
        const transaction = await Transaction.findOne({
            _id: req.params.id,
            user: req.user.id
        });
        if (!transaction) {
            return res.status(404).json({
                message: "Cannot find the transaction"
            });
        }

        if (amount != undefined) {
            transaction.amount = amount;
        }
        if (category != undefined) {
            transaction.category = category;
        }
        if (type != undefined) {
            transaction.type = type;
        }
        if (description != undefined) {
            transaction.description = description;
        }
        if (date != undefined) {
            transaction.date = date;
        }
        await transaction.save();
        return res.status(200).json({
            message: "Transaction updated successfully",
            transaction
        });
    } catch (error) {
        next(error)
    }
};

const deleteTransaction = async (req, res, next) => {
    try {
        const transaction = await Transaction.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });
        if (!transaction) {
            return res.status(404).json({
                message: "Cannot find the transaction"
            });
        }
        return res.status(200).json({
            message: "Transaction Deleted Successfully"
        });

    } catch (error) {
        next(error)
    }
};

const clearTransactions = async (req, res, next) => {
    try {
        const result = await Transaction.deleteMany({
            user: req.user.id
        });

        return res.status(200).json({
            message: "All transactions deleted successfully",
            deleted: result.deletedCount
        });
    } catch (error) {
        next(error);
    }
};



const importTransactions = async (req, res, next) => {
    try {
        const transactions = req.validatedBody.transactions;

        const backupIds = transactions.map(
            (transaction) => transaction.backupId
        ).filter(Boolean);

        const existingTransactions = await Transaction.find({
            user: req.user.id,
            backupId: { $in: backupIds }
        }).select("backupId");

        const existingBackupIds = new Set(
            existingTransactions.map(
                (transaction) => transaction.backupId
            )
        );

        const newTransactions = transactions.filter(
            (transaction) =>
                !transaction.backupId ||
                !existingBackupIds.has(transaction.backupId)
        );

        const importedTransactions = await Transaction.insertMany(
            newTransactions.map((transaction) => ({
                ...transaction,
                user: req.user.id
            }))
        );

        return res.status(201).json({
            message: "Transactions imported successfully",
            imported: importedTransactions.length,
            skipped: transactions.length - importedTransactions.length
        });

    } catch (error) {
        next(error);
    }
};



export { createTransaction, getTransactions, getTransaction, updateTransaction, deleteTransaction, importTransactions, clearTransactions };