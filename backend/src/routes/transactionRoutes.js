import express from "express";
import { createTransaction, deleteTransaction, getTransaction, getTransactions, updateTransaction, importTransactions } from "../controllers/transactionController.js";
import idSchema from "../validators/idValidator.js";
import authMiddleware from "../middleware/authMiddleware.js";
import validateMiddleware from "../middleware/validateMiddleware.js";
import transactionQuerySchema from "../validators/transactionValidator.js";
import transactionBodySchema from "../validators/transactionBodyValidator.js";
import transactionUpdateSchema from "../validators/transactionUpdateValidator.js";
import transactionImportSchema from "../validators/transactionImportValidator.js"
import { clearTransactions } from "../controllers/transactionController.js";

const transactionRouter = express.Router();
transactionRouter.post("/", authMiddleware, validateMiddleware(transactionBodySchema, "body"), createTransaction);
transactionRouter.get("/", authMiddleware, validateMiddleware(transactionQuerySchema), getTransactions);
transactionRouter.post(
    "/import",
    authMiddleware,
    validateMiddleware(transactionImportSchema, "body"),
    importTransactions
);
transactionRouter.delete("/clear", authMiddleware, clearTransactions);
transactionRouter.get("/:id", authMiddleware, validateMiddleware(idSchema, "params"), getTransaction);
transactionRouter.patch("/:id", authMiddleware, validateMiddleware(idSchema, "params"), validateMiddleware(transactionUpdateSchema, "body"), updateTransaction);
transactionRouter.delete("/:id", authMiddleware, validateMiddleware(idSchema, "params"), deleteTransaction);

export default transactionRouter;