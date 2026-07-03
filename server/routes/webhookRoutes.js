import express from "express";
import { Webhook } from "svix";
import User from "../models/User.js";

const router = express.Router();

// IMPORTANT: Yeh route raw body expect karta hai (svix verification ke liye)
// isliye server.js me is route ke liye express.raw() use karenge, express.json() nahi
router.post("/clerk", async (req, res) => {
  try {
    const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;

    if (!WEBHOOK_SECRET) {
      return res
        .status(500)
        .json({ error: "CLERK_WEBHOOK_SECRET missing in .env" });
    }

    // Clerk dashboard se aane wale headers
    const svixId = req.headers["svix-id"];
    const svixTimestamp = req.headers["svix-timestamp"];
    const svixSignature = req.headers["svix-signature"];

    if (!svixId || !svixTimestamp || !svixSignature) {
      return res.status(400).json({ error: "Missing svix headers" });
    }

    const wh = new Webhook(WEBHOOK_SECRET);

    let evt;
    try {
      // req.body yahan Buffer hai kyunki hum express.raw() use kar rahe hain
      evt = wh.verify(req.body, {
        "svix-id": svixId,
        "svix-timestamp": svixTimestamp,
        "svix-signature": svixSignature,
      });
    } catch (err) {
      console.error("❌ Webhook verification failed:", err.message);
      return res.status(400).json({ error: "Invalid webhook signature" });
    }

    const { type, data } = evt;

    // ---- USER CREATED ----
    if (type === "user.created") {
      const email = data.email_addresses?.[0]?.email_address || "";
      const newUser = await User.findOneAndUpdate(
        { clerkId: data.id },
        {
          clerkId: data.id,
          email,
          firstName: data.first_name || "",
          lastName: data.last_name || "",
          fullName: `${data.first_name || ""} ${data.last_name || ""}`.trim(),
          profileImage: data.image_url || "",
        },
        { upsert: true, new: true }
      );
      console.log("✅ User created in DB:", newUser.email);
    }

    // ---- USER UPDATED ----
    if (type === "user.updated") {
      const email = data.email_addresses?.[0]?.email_address || "";
      const updatedUser = await User.findOneAndUpdate(
        { clerkId: data.id },
        {
          email,
          firstName: data.first_name || "",
          lastName: data.last_name || "",
          fullName: `${data.first_name || ""} ${data.last_name || ""}`.trim(),
          profileImage: data.image_url || "",
        },
        { new: true, upsert: true }
      );
      console.log("🔄 User updated in DB:", updatedUser.email);
    }

    // ---- USER DELETED ----
    if (type === "user.deleted") {
      await User.findOneAndDelete({ clerkId: data.id });
      console.log("🗑️ User deleted from DB:", data.id);
    }

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("Webhook handler error:", error);
    return res.status(500).json({ error: "Webhook handler failed" });
  }
});

export default router;
