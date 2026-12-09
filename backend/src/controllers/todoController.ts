import { Request, Response } from "express";
import pool from "../config/database";
import jwt, { Jwt } from "jsonwebtoken";

interface JwtPayload {
  userId: number;
  email: string;
}

export const getTodos = async (request: Request, response: Response) => {
  try {
    const auth = request.headers.authorization;

    if (!auth || !auth.startsWith("Bearer ")) {
      return response.status(401).json({
        success: false,
        message: "Unauthorized!",
      });
    }

    //get token
    const token = auth.split(" ")[1];

    if (!token) {
      return response.status(401).json({
        success: false,
        message: "Token is missing!",
      });
    }

    // Validate JWT secret
    const JWT_SECRET = process.env.JWT_SECRET;
    if (!JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured");
    }
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;

    const user_id = decoded.userId;

    const todos = await pool.query(
      `SELECT * FROM todos WHERE user_id = ${user_id} ORDER BY created_at ASC`,
    );

    return response.status(200).json({
      success: false,
      message: "Todos fetched successfully",
      data: todos.rows,
    });
  } catch (error) {
    console.error("Error fetching todos by user_id:", error);

    return response.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const createTodo = async (request: Request, response: Response) => {
  try {
    //Get Body Payload
    const { title, description, is_completed } = request.body;

    // Validate Payload
    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof is_completed !== "boolean"
    ) {
      return response.status(400).json({
        success: false,
        message: "Title and is_completed are required",
      });
    }

    //Check Auth
    const auth = request.headers.authorization;

    if (!auth || !auth.startsWith("Bearer ")) {
      return response.status(401).json({
        success: false,
        message: "Unauthorized!",
      });
    }

    //get token
    const token = auth.split(" ")[1];

    if (!token) {
      return response.status(401).json({
        success: false,
        message: "Token is missing!",
      });
    }

    // Validate JWT secret
    const JWT_SECRET = process.env.JWT_SECRET;
    if (!JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured");
    }
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;

    const user_id = decoded.userId;

    const new_todo = await pool.query(
      `INSERT INTO todos (title, description, is_completed, user_id) VALUES ('${title}', '${description}', ${is_completed}, ${user_id})`,
    );

    return response.status(200).json({
      success: true,
      message: "Todo created successfully",
      data: {
        rowCount: new_todo.rowCount,
      },
    });
  } catch (error) {
    console.error("Error create todo", error);

    return response.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const deleteTodo = async (request: Request, response: Response) => {
  try {
    //Get req params

    const { id } = request.params;

    //Check Auth
    const auth = request.headers.authorization;

    if (!auth || !auth.startsWith("Bearer ")) {
      return response.status(401).json({
        success: false,
        message: "Unauthorized!",
      });
    }

    //get token
    const token = auth.split(" ")[1];

    if (!token) {
      return response.status(401).json({
        success: false,
        message: "Token is missing!",
      });
    }

    // Validate JWT secret
    const JWT_SECRET = process.env.JWT_SECRET;
    if (!JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured");
    }
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;

    const user_id = decoded.userId;

    const new_todo = await pool.query(
      `DELETE FROM todos WHERE id = ${id} AND user_id = ${user_id}`,
    );

    return response.status(200).json({
      success: true,
      message: "Todo deleted successfully",
      data: {
        rowCount: new_todo.rowCount,
      },
    });
  } catch (error) {
    console.error("Error delete todo", error);

    return response.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const editTodo = async (request: Request, response: Response) => {
  try {
    //Get body payload
    const { title, description, is_completed } = request.body;

    //Get URL Params
    const { id } = request.params;

    //Check Auth
    const auth = request.headers.authorization;

    if (!auth || !auth.startsWith("Bearer ")) {
      return response.status(401).json({
        success: false,
        message: "Unauthorized!",
      });
    }

    //get token
    const token = auth.split(" ")[1];

    if (!token) {
      return response.status(401).json({
        success: false,
        message: "Token is missing!",
      });
    }

    // Validate JWT secret
    const JWT_SECRET = process.env.JWT_SECRET;
    if (!JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured");
    }
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;

    const user_id = decoded.userId;

    const new_todo = await pool.query(
      `UPDATE todos SET title='${title}', description='${description}', is_completed=${is_completed} WHERE id=${id} AND user_id=${user_id}`,
    );

    return response.status(200).json({
      success: true,
      message: "Todo updated successfully",
      data: {
        rowCount: new_todo.rowCount,
      },
    });
  } catch (error) {
    console.error("Error update todo", error);

    return response.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
