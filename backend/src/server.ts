import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import pool from "./config/database";
import userRoutes from "./routes/userRoutes";
import todoRoutes from "./routes/todoRoutes";
import authRoutes from "./routes/authRoutes";

//Load env Variables
dotenv.config();

const app = express();

//Middlewares
app.use(cors());
app.use(express.json());

//Health Check

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is running",
  });
});

//Main Routes
app.use("/api/users", userRoutes);
app.use("/api/todos", todoRoutes);
app.use("/api/auth", authRoutes);

//Test DB Connection
app.get("/test-db", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");

    res.status(200).json({
      success: true,
      message: "Database Connection Successfully",
      timestamp: result.rows[0].now,
    });
  } catch (error) {}
});

// Port configuration
const PORT = process.env.PORT || 3000;

//Start Server
app.listen(PORT, () => {
  console.log("Server is running on port " + PORT);
});
