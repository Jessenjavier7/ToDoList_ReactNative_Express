import pool from "../config/database";
import { Request, Response } from "express";

export const getAllUsers = async (request: Request, response: Response) => {
  try {
    const result = await pool.query("SELECT * from users");

    return response.status(200).json({
      success: false,
      message: "Users fetched successfully",
    });
  } catch (error) {
    console.error("Error fetching users:", error);

    return response.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const getUserById = async (request: Request, response: Response) => {
  try {
    const { id } = request.params;
    const user = await pool.query(`SELECT * FROM users WHERE id = ${id}`);

    return response.status(200).json({
      success: true,
      message: "User fetched successfully",
    });
  } catch (error) {
    console.error("Error fetching user by ID:", error);

    return response.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
