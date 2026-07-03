import mongoose from "mongoose";

const ResumeSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    // ─── Meta ───────────────────────────────────────────────
    title:    { type: String, default: "Untitled Resume" },
    public:   { type: Boolean, default: false },
    template: { type: String, default: "classic" },
    accent_color: { type: String, default: "#3b82f6" },

    // ─── Personal Info ───────────────────────────────────────
    personal_info: {
      image:     { type: String, default: "" },
      firstName: { type: String, default: "" },
      lastName:  { type: String, default: "" },
      email:     { type: String, default: "" },
      phone:     { type: String, default: "" },
      location:  { type: String, default: "" },
      linkedin:  { type: String, default: "" },
      github:    { type: String, default: "" },
      website:   { type: String, default: "" },
    },

    // ─── Professional Summary ────────────────────────────────
    professional_summary: { type: String, default: "" },

    // ─── Skills ──────────────────────────────────────────────
    skills: [{ type: String }],

    // ─── Work Experience ─────────────────────────────────────
    experience: [
      {
        company:     { type: String, default: "" },
        position:    { type: String, default: "" },
        location:    { type: String, default: "" },
        startDate:   { type: String, default: "" },
        endDate:     { type: String, default: "" },
        current:     { type: Boolean, default: false },
        description: { type: String, default: "" },
      },
    ],

    // ─── Education ───────────────────────────────────────────
    education: [
      {
        institution: { type: String, default: "" },
        degree:      { type: String, default: "" },
        fieldOfStudy:{ type: String, default: "" },
        startDate:   { type: String, default: "" },
        endDate:     { type: String, default: "" },
        current:     { type: Boolean, default: false },
        grade:       { type: String, default: "" },
        description: { type: String, default: "" },
      },
    ],

    // ─── Projects ────────────────────────────────────────────
    projects: [
      {
        title:       { type: String, default: "" },
        description: { type: String, default: "" },
        techStack:   [{ type: String }],
        liveUrl:     { type: String, default: "" },
        githubUrl:   { type: String, default: "" },
        startDate:   { type: String, default: "" },
        endDate:     { type: String, default: "" },
      },
    ],

    // ─── Certifications ──────────────────────────────────────
    certifications: [
      {
        name:        { type: String, default: "" },
        issuer:      { type: String, default: "" },
        issueDate:   { type: String, default: "" },
        expiryDate:  { type: String, default: "" },
        credentialUrl: { type: String, default: "" },
      },
    ],

    // ─── Languages ───────────────────────────────────────────
    languages: [
      {
        name:        { type: String, default: "" },
        proficiency: {
          type: String,
          enum: ["Beginner", "Intermediate", "Advanced", "Native"],
          default: "Intermediate",
        },
      },
    ],

    // ─── Achievements / Awards ───────────────────────────────
    achievements: [
      {
        title:       { type: String, default: "" },
        issuer:      { type: String, default: "" },
        date:        { type: String, default: "" },
        description: { type: String, default: "" },
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model("Resume", ResumeSchema);