import mongoose from "mongoose";

const resumeSchema = new mongoose.Schema(
  {
    // Yeh resume kis user ka hai (User model se link)
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    // Same clerkId bhi store kar lete hain, fast lookup ke liye
    clerkId: {
      type: String,
      required: true,
      index: true,
    },
    title: {
      type: String,
      default: "Untitled Resume",
    },
    personalInfo: {
      fullName: { type: String, default: "" },
      email: { type: String, default: "" },
      phone: { type: String, default: "" },
      address: { type: String, default: "" },
      website: { type: String, default: "" },
      linkedin: { type: String, default: "" },
      summary: { type: String, default: "" },
    },
    education: [
      {
        institution: String,
        degree: String,
        fieldOfStudy: String,
        startDate: String,
        endDate: String,
        description: String,
      },
    ],
    experience: [
      {
        company: String,
        position: String,
        startDate: String,
        endDate: String,
        currentlyWorking: Boolean,
        description: String,
      },
    ],
    skills: [
      {
        type: String,
      },
    ],
    projects: [
      {
        name: String,
        description: String,
        link: String,
        techStack: [String],
      },
    ],
    // Agar aage koi naya custom field add karna ho, toh yeh flexible field use kar sakte ho
    extraSections: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    templateId: {
      type: String,
      default: "default",
    },
  },
  { timestamps: true }
);

const Resume = mongoose.model("Resume", resumeSchema);

export default Resume;
