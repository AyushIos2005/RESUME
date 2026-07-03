import express from "express";
import { requireAuth } from "@clerk/express";
import Resume from "../models/Resume.js";
import ensureUser from "../middlewares/ensureUser.js";

const router = express.Router();

// Sabhi routes ke liye login zaroori hai + user DB me exist karna chahiye
router.use(requireAuth());
router.use(ensureUser);

// ---------- CREATE a new resume ----------
router.post("/", async (req, res) => {
  try {
    const { userId } = req.auth();

    const resume = await Resume.create({
      ...req.body,
      userId: req.dbUser._id,
      clerkId: userId,
    });

    res.status(201).json(resume);
  } catch (error) {
    console.error("Create resume error:", error);
    res.status(500).json({ error: "Resume create karne me error aaya" });
  }
});

// ---------- GET all resumes of logged-in user ----------
router.get("/", async (req, res) => {
  try {
    const { userId } = req.auth();
    const resumes = await Resume.find({ clerkId: userId }).sort({
      updatedAt: -1,
    });
    res.status(200).json(resumes);
  } catch (error) {
    console.error("Fetch resumes error:", error);
    res.status(500).json({ error: "Resumes fetch karne me error aaya" });
  }
});

// ---------- GET single resume by id (sirf apna resume) ----------
router.get("/:id", async (req, res) => {
  try {
    const { userId } = req.auth();
    const resume = await Resume.findOne({
      _id: req.params.id,
      clerkId: userId,
    });

    if (!resume) {
      return res.status(404).json({ error: "Resume nahi mila" });
    }

    res.status(200).json(resume);
  } catch (error) {
    console.error("Fetch resume error:", error);
    res.status(500).json({ error: "Resume fetch karne me error aaya" });
  }
});

// ---------- UPDATE resume (sirf apna resume) ----------
router.put("/:id", async (req, res) => {
  try {
    const { userId } = req.auth();

    const resume = await Resume.findOneAndUpdate(
      { _id: req.params.id, clerkId: userId },
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (!resume) {
      return res
        .status(404)
        .json({ error: "Resume nahi mila ya aapka nahi hai" });
    }

    res.status(200).json(resume);
  } catch (error) {
    console.error("Update resume error:", error);
    res.status(500).json({ error: "Resume update karne me error aaya" });
  }
});

// ---------- DELETE resume (sirf apna resume) ----------
router.delete("/:id", async (req, res) => {
  try {
    const { userId } = req.auth();

    const resume = await Resume.findOneAndDelete({
      _id: req.params.id,
      clerkId: userId,
    });

    if (!resume) {
      return res
        .status(404)
        .json({ error: "Resume nahi mila ya aapka nahi hai" });
    }

    res.status(200).json({ success: true, message: "Resume delete ho gaya" });
  } catch (error) {
    console.error("Delete resume error:", error);
    res.status(500).json({ error: "Resume delete karne me error aaya" });
  }
});

export default router;
