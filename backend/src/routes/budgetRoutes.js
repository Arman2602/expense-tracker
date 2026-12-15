import express from "express"
import { createBudget, getBudgets, updateBudget, deleteBudget, getBudgetByid, getBudgetUsage, getMonthlyBudgetOverview } from "../controllers/budgetController.js";
import validateMiddleware from "../middleware/validateMiddleware.js";
import budgetBodySchema from "../validators/budgetValidator.js";
import authMiddleware from "../middleware/authMiddleware.js";
import budgetUpdatedSchema from "../validators/budgetUpdateValidator.js";
import budgetQuerySchema from "../validators/budgetQueryValidator.js";
import idSchema from "../validators/idValidator.js";
import { importBudgets } from "../controllers/budgetController.js";
import budgetImportSchema from "../validators/budgetImportValidator.js";
import { clearBudgets } from "../controllers/budgetController.js";

const budgetRouter = express.Router();
budgetRouter.post("/", authMiddleware, validateMiddleware(budgetBodySchema, "body"), createBudget);
budgetRouter.get("/", authMiddleware, getBudgets);
budgetRouter.get("/usage", authMiddleware, validateMiddleware(budgetQuerySchema, "query"), getMonthlyBudgetOverview);
budgetRouter.post(
    "/import",
    authMiddleware,
    validateMiddleware(budgetImportSchema, "body"),
    importBudgets
);
budgetRouter.delete("/clear", authMiddleware, clearBudgets);
budgetRouter.get("/:id/usage", authMiddleware, validateMiddleware(idSchema, "params"), getBudgetUsage);
budgetRouter.get("/:id", authMiddleware, validateMiddleware(idSchema, "params"), getBudgetByid);
budgetRouter.patch("/:id", authMiddleware, validateMiddleware(idSchema, "params"), validateMiddleware(budgetUpdatedSchema, "body"), updateBudget);
budgetRouter.delete("/:id", authMiddleware, validateMiddleware(idSchema, "params"), deleteBudget);
export default budgetRouter;