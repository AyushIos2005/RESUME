import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import userRoutes from "./routes/userRoutes.js";

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/user", userRoutes); // ✅ IMPORTANT

// Server
app.listen(3000, () => {
  console.log("Server running on port 3000 🚀");
});