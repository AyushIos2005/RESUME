import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { clerkMiddleware } from "@clerk/express";

import connectDB from "./configs/db.js";
import webhookRoutes from "./routes/webhookRoutes.js";
import resumeRoutes from "./routes/resumeRoutes.js";

dotenv.config();

const app = express();

// MongoDB se connect karo
connectDB();

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);

// ⚠️ IMPORTANT: Webhook route ko express.json() se PEHLE mount karna hai
// kyunki svix verification ke liye raw (unparsed) body chahiye hota hai
app.use(
  "/api/webhooks",
  express.raw({ type: "application/json" }),
  webhookRoutes
);

// Baaki sab normal routes ke liye JSON body parser
app.use(express.json());

// Clerk middleware - isse req.auth() sab jagah available ho jayega
app.use(clerkMiddleware());

// Resume CRUD routes
app.use("/api/resumes", resumeRoutes);

// Health check
app.get("/", (req, res) => {
  res.send("Resume Builder Backend is running ✅");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server chal raha hai port ${PORT} par`);
});
