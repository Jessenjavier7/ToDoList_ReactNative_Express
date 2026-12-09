import { Router } from "express";
import { getAllUsers } from "../controllers/userController";
import { getUserById } from "../controllers/userController";

const router = Router();

//GET All Users
router.get("/", getAllUsers);

//GET User by ID
router.get("/:id", getUserById);

export default router;
