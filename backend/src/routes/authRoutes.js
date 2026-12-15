import express from "express";
import { login, signup } from "../controllers/authController.js";
import signupSchema from "../validators/signupValidator.js";
import loginSchema from "../validators/loginValidator.js";
import validateMiddleware from "../middleware/validateMiddleware.js"

const authRouter = express.Router();

authRouter.post("/signup", validateMiddleware(signupSchema, "body"), signup);
authRouter.post("/login", validateMiddleware(loginSchema, "body"), login);

export default authRouter;