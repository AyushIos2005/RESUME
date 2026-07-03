import { clerkClient } from "@clerk/express";
import User from "../models/User.js";

// Yeh middleware ensure karta hai ki request karne wale Clerk user
// ka record MongoDB me maujood hai. Agar webhook kisi wajah se miss ho jaye,
// toh yeh usko yahan create kar dega (safety net).
const ensureUser = async (req, res, next) => {
  try {
    const { userId } = req.auth();

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    let user = await User.findOne({ clerkId: userId });

    if (!user) {
      // Clerk se fresh data mangwa lo aur DB me bana do
      const clerkUser = await clerkClient.users.getUser(userId);

      user = await User.create({
        clerkId: clerkUser.id,
        email: clerkUser.emailAddresses?.[0]?.emailAddress || "",
        firstName: clerkUser.firstName || "",
        lastName: clerkUser.lastName || "",
        fullName: `${clerkUser.firstName || ""} ${clerkUser.lastName || ""}`.trim(),
        profileImage: clerkUser.imageUrl || "",
      });

      console.log("✅ (fallback) User created in DB:", user.email);
    }

    // req object me mongo user attach kar do, aage routes me kaam aayega
    req.dbUser = user;
    next();
  } catch (error) {
    console.error("ensureUser middleware error:", error);
    res.status(500).json({ error: "Failed to verify user" });
  }
};

export default ensureUser;
