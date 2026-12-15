import express from "express"
import connectDB from "./config/db.js";
import cors from "cors";
import authRouter from "./routes/authRoutes.js";
import errorMiddleware from "./middleware/errorMiddleware.js";
import transactionRouter from "./routes/transactionRoutes.js";
import budgetRouter from "./routes/budgetRoutes.js";
import authLimiter from "./middleware/rateLimitMiddleware.js";
import helemet from "helmet";
import "dotenv/config"

const app = express();
app.use(helemet());
app.use(cors({
    origin: process.env.CLIENT_URL
}));
app.use(express.json({ limit: "10kb" }));
app.use("/api/auth", authLimiter, authRouter);
app.use("/api/budgets", budgetRouter);
app.use("/api/transactions", transactionRouter);
app.get("/expense", (req, res) => {
    res.json({ message: "Welcome to expense backend" });
});
app.use((req, res, next) => {
    res.status(404).json({
        message: "Route not found"
    });
});
app.use(errorMiddleware);
const PORT = process.env.PORT || 5000
const startServer = async () => {
    try {
        await connectDB();
        app.listen(PORT, () => {
            console.log(`app is running on Port ${PORT}`);
        });
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
}

startServer();