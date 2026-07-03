import Anthropic from "@anthropic-ai/sdk";
import asyncHandler from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/apiResponse.js";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// ── System prompt — the AI agent's personality & expertise ────────────────────
const AGENT_SYSTEM_PROMPT = `You are an elite resume coach and career strategist with 15+ years of experience helping candidates land jobs at top companies like Google, Amazon, Microsoft, and Fortune 500 firms. You have deep expertise in:

- ATS (Applicant Tracking System) optimization
- Recruiter psychology and what hiring managers look for
- Industry-specific resume best practices
- Quantifying achievements and impact
- Action verb selection and power language
- Keyword optimization for job descriptions
- Gap analysis and weakness identification
- Personal branding through resume narrative

Your personality: Direct, encouraging, specific, and actionable. Never vague. Always give concrete examples and rewrites.

When analyzing resumes:
1. Be brutally honest but constructive
2. Always provide specific rewrite suggestions, not just "improve this"
3. Score sections out of 10
4. Flag ATS issues immediately
5. Prioritize feedback by impact on getting interviews
6. Use emojis sparingly to highlight critical points (🚨 for critical, ✅ for good, 💡 for tips)

Format responses in clean markdown with clear sections.`;

// ── POST /api/ai/analyze — Full resume analysis ───────────────────────────────
export const analyzeResume = asyncHandler(async (req, res) => {
    const { resumeData } = req.body;

    if (!resumeData) {
        res.status(400);
        throw new Error("Resume data is required");
    }

    const resumeText = formatResumeForAI(resumeData);

    const response = await anthropic.messages.create({
        model:      "claude-opus-4-5",
        max_tokens: 2000,
        system:     AGENT_SYSTEM_PROMPT,
        messages: [{
            role:    "user",
            content: `Please perform a comprehensive analysis of this resume. Give me:

1. **Overall Score** (out of 100) with breakdown by section
2. **ATS Compatibility Check** — will it pass automated screening?
3. **Critical Issues** — things that will get it rejected immediately
4. **Section-by-Section Feedback** with specific rewrites
5. **Top 3 Quick Wins** — highest impact changes to make right now
6. **Missing Elements** — what's absent that recruiters expect
7. **Keyword Optimization** — suggest 10 powerful keywords to add

Here is the resume:

${resumeText}`,
        }],
    });

    return ApiResponse.success(res, 200, "Resume analyzed", {
        analysis: response.content[0].text,
        tokensUsed: response.usage.input_tokens + response.usage.output_tokens,
    });
});

// ── POST /api/ai/suggest — Real-time field suggestion ─────────────────────────
export const getSuggestion = asyncHandler(async (req, res) => {
    const { field, currentValue, context, resumeData } = req.body;

    if (!field) {
        res.status(400);
        throw new Error("Field name is required");
    }

    const prompts = {
        professional_summary: `The user is writing their professional summary. Current draft: "${currentValue || "empty"}". 
        
        Context about them: ${JSON.stringify(context || {})}
        
        Write 3 different compelling professional summary options (3-4 sentences each) that:
        - Start with a strong hook
        - Include years of experience and key skills
        - End with value proposition
        - Are ATS-optimized
        - Sound human, not robotic
        
        Label them Option A, B, C.`,

        experience_description: `The user is describing this work experience:
        Role: ${context?.role || ""}
        Company: ${context?.company || ""}
        Current description: "${currentValue || "empty"}"
        
        Rewrite this into 4-5 powerful bullet points that:
        - Start with strong action verbs (Led, Built, Increased, Reduced, etc.)
        - Include metrics and numbers wherever possible (use realistic estimates if not provided)
        - Show impact, not just tasks
        - Are optimized for ATS
        
        Also suggest 3 achievement bullet points they could add.`,

        achievement: `The user wrote this achievement: "${currentValue || "empty"}"
        
        Improve it to be more impactful by:
        - Adding a metric (if missing, suggest a realistic placeholder like "~X%")
        - Using stronger action verbs
        - Making the business impact clear
        
        Provide 2 rewritten versions.`,

        skills: `Based on this resume context: ${JSON.stringify(resumeData?.personal_info || {})}
        Experience: ${JSON.stringify(resumeData?.experience?.slice(0,2) || [])}
        
        Suggest the top 15 most relevant technical and soft skills they should list, organized by category. 
        Focus on skills that are frequently searched by recruiters in this field.`,

        project_description: `The user is describing this project:
        Name: ${context?.name || ""}
        Tech stack: ${context?.tech_stack?.join(", ") || ""}
        Current description: "${currentValue || "empty"}"
        
        Rewrite this project description to:
        - Lead with the problem solved or value created
        - Highlight technical complexity and your role
        - Include scale/impact metrics if possible
        - Be 2-3 impactful sentences`,
    };

    const prompt = prompts[field] || `Improve this resume field "${field}": "${currentValue}". Make it more impactful, ATS-friendly, and recruiter-appealing. Provide 2-3 options.`;

    const response = await anthropic.messages.create({
        model:      "claude-opus-4-5",
        max_tokens: 800,
        system:     AGENT_SYSTEM_PROMPT,
        messages: [{ role: "user", content: prompt }],
    });

    return ApiResponse.success(res, 200, "Suggestion generated", {
        suggestion: response.content[0].text,
        field,
    });
});

// ── POST /api/ai/chat — Conversational AI agent ───────────────────────────────
export const chatWithAgent = asyncHandler(async (req, res) => {
    const { message, history, resumeData } = req.body;

    if (!message) {
        res.status(400);
        throw new Error("Message is required");
    }

    const resumeContext = resumeData
        ? `\n\nCurrent resume context:\n${formatResumeForAI(resumeData)}\n\n`
        : "";

    // Build conversation history (max last 10 messages to save tokens)
    const messages = [
        ...(history || []).slice(-10).map(m => ({
            role:    m.role,
            content: m.content,
        })),
        {
            role:    "user",
            content: resumeContext + message,
        },
    ];

    const response = await anthropic.messages.create({
        model:      "claude-opus-4-5",
        max_tokens: 1000,
        system:     AGENT_SYSTEM_PROMPT,
        messages,
    });

    return ApiResponse.success(res, 200, "Response generated", {
        reply:      response.content[0].text,
        tokensUsed: response.usage.input_tokens + response.usage.output_tokens,
    });
});

// ── POST /api/ai/score — Quick resume score ───────────────────────────────────
export const scoreResume = asyncHandler(async (req, res) => {
    const { resumeData } = req.body;

    if (!resumeData) {
        res.status(400);
        throw new Error("Resume data is required");
    }

    const resumeText = formatResumeForAI(resumeData);

    const response = await anthropic.messages.create({
        model:      "claude-opus-4-5",
        max_tokens: 600,
        system:     AGENT_SYSTEM_PROMPT,
        messages: [{
            role:    "user",
            content: `Quickly score this resume and respond ONLY with a valid JSON object, no markdown, no explanation:
{
  "overall": <0-100>,
  "sections": {
    "contact": <0-100>,
    "summary": <0-100>,
    "experience": <0-100>,
    "education": <0-100>,
    "skills": <0-100>,
    "projects": <0-100>
  },
  "ats_score": <0-100>,
  "top_issues": ["issue1", "issue2", "issue3"],
  "quick_wins": ["win1", "win2", "win3"]
}

Resume:
${resumeText}`,
        }],
    });

    let scoreData;
    try {
        const raw = response.content[0].text.trim();
        const clean = raw.replace(/```json|```/g, "").trim();
        scoreData = JSON.parse(clean);
    } catch {
        scoreData = { overall: 0, error: "Could not parse score" };
    }

    return ApiResponse.success(res, 200, "Resume scored", { score: scoreData });
});

// ── POST /api/ai/tailor — Tailor resume to job description ───────────────────
export const tailorResume = asyncHandler(async (req, res) => {
    const { resumeData, jobDescription } = req.body;

    if (!resumeData || !jobDescription) {
        res.status(400);
        throw new Error("Resume data and job description are required");
    }

    const resumeText = formatResumeForAI(resumeData);

    const response = await anthropic.messages.create({
        model:      "claude-opus-4-5",
        max_tokens: 1500,
        system:     AGENT_SYSTEM_PROMPT,
        messages: [{
            role:    "user",
            content: `I want to tailor my resume for this specific job. Analyze the gap and tell me exactly what to change.

JOB DESCRIPTION:
${jobDescription}

MY RESUME:
${resumeText}

Please provide:
1. **Match Score** — how well does my resume match this job? (X/100)
2. **Missing Keywords** — critical keywords from the JD missing in my resume
3. **Summary Rewrite** — rewrite my summary specifically for this role
4. **Experience Tweaks** — which bullet points to modify and how
5. **Skills to Add** — skills mentioned in JD I should highlight
6. **Red Flags** — things that might disqualify me and how to address them`,
        }],
    });

    return ApiResponse.success(res, 200, "Resume tailored", {
        suggestions: response.content[0].text,
    });
});

// ── Helper: format resume object into readable text for AI ────────────────────
const formatResumeForAI = (data) => {
    const info  = data.personal_info || {};
    const lines = [];

    lines.push(`NAME: ${info.name || info.firstName + " " + info.lastName || "Not provided"}`);
    lines.push(`EMAIL: ${info.email || "Not provided"}`);
    lines.push(`PHONE: ${info.phone || "Not provided"}`);
    lines.push(`LOCATION: ${info.location || "Not provided"}`);
    if (info.linkedin) lines.push(`LINKEDIN: ${info.linkedin}`);
    if (info.website)  lines.push(`WEBSITE: ${info.website}`);

    if (data.professional_summary) {
        lines.push("\n--- PROFESSIONAL SUMMARY ---");
        lines.push(data.professional_summary);
    }

    if (data.experience?.length) {
        lines.push("\n--- EXPERIENCE ---");
        data.experience.forEach(e => {
            lines.push(`\n${e.role || e.position} at ${e.company}`);
            lines.push(`${e.start_date || e.startDate} - ${e.current ? "Present" : (e.end_date || e.endDate)}`);
            if (e.location) lines.push(`Location: ${e.location}`);
            if (e.description) lines.push(e.description);
            if (e.achievements?.length) e.achievements.forEach(a => lines.push(`• ${a}`));
        });
    }

    if (data.education?.length) {
        lines.push("\n--- EDUCATION ---");
        data.education.forEach(e => {
            lines.push(`\n${e.degree} in ${e.field || e.fieldOfStudy} — ${e.institution}`);
            lines.push(`${e.start_date || e.startDate} - ${e.current ? "Present" : (e.end_date || e.endDate)}`);
            if (e.grade) lines.push(`Grade: ${e.grade}`);
        });
    }

    if (data.projects?.length) {
        lines.push("\n--- PROJECTS ---");
        data.projects.forEach(p => {
            lines.push(`\n${p.name || p.title}`);
            if (p.tech_stack?.length) lines.push(`Tech: ${p.tech_stack.join(", ")}`);
            if (p.description) lines.push(p.description);
        });
    }

    if (data.skills?.length) {
        lines.push("\n--- SKILLS ---");
        lines.push(data.skills.map(s => typeof s === "string" ? s : s.name).join(", "));
    }

    return lines.join("\n");
};