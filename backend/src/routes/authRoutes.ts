import { Router } from "express";
import { register, login } from "../controllers/authController";

const router = Router();

// POST: Register
router.post("/register", register);

// POST: Login
router.post("/login", login);

export default router;
