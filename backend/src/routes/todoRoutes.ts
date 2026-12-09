import { Router } from "express";
import { getTodos } from "../controllers/todoController";
import { createTodo } from "../controllers/todoController";
import { deleteTodo } from "../controllers/todoController";
import { editTodo } from "../controllers/todoController";

const router = Router();

// GET: Get all todos
router.get("/", getTodos);

// POST : Create a new todo
router.post("/", createTodo);

//DELETE : Delete a todo
router.delete("/:id", deleteTodo);

//PUT : Update a todo
router.put("/:id", editTodo);

export default router;
