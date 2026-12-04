import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const MODEL_NAME = "gemini-4-hydrogen";

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error("GEMINI_API_KEY_MISSING");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function sanitizeText(value: unknown, maxLen = 500): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}

function sanitizeStringArray(value: unknown, maxItems = 12, maxLen = 80): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim().slice(0, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

function handleApiError(res: express.Response, err: unknown) {
  const message = err instanceof Error ? err.message : "Unknown server error";
  console.error("Career OS API error:", message);

  if (message === "GEMINI_API_KEY_MISSING") {
    return res.status(503).json({
      error: "Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets.",
    });
  }
  if (message.includes("429") || message.includes("RESOURCE_EXHAUSTED")) {
    return res.status(429).json({
      error: "Rate limit reached on Gemini API. Please wait a moment and try again.",
    });
  }
  if (message.includes("403") || message.includes("PERMISSION_DENIED") || message.includes("API_KEY_INVALID")) {
    return res.status(403).json({
      error: "Gemini API key was rejected. Please verify your key in Settings > Secrets.",
    });
  }
  return res.status(500).json({
    error: "Unable to complete AI guidance request right now. Please try again.",
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  // Health check
  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  // 1. Discover Your Career (Block 1)
  app.post("/api/career/discover", async (req, res) => {
    try {
      const profile = req.body?.profile ?? {};
      const quiz = req.body?.quiz ?? {};

      const name = sanitizeText(profile.name, 80) || "Student";
      const stage = sanitizeText(profile.stage, 40) || "after-class-10";
      const city = sanitizeText(profile.city, 80) || "Hyderabad";
      const stream = sanitizeText(profile.currentStreamOrBranch, 100);
      const interests = sanitizeStringArray(profile.interests, 10, 60);
      const workStyle = sanitizeText(profile.workStyle, 50);
      const constraint = sanitizeText(profile.primaryConstraint, 200);
      const favoriteSubject = sanitizeText(quiz.favoriteSubject, 120);
      const curiosityPrompt = sanitizeText(quiz.curiosityPrompt, 400);
      const examComfort = sanitizeText(quiz.examComfort, 120);

      const ai = getGeminiClient();

      const prompt = `You are Disha, an empathetic, deeply practical Career OS mentor for students in India.
Analyze this student's profile and return 3 distinct, realistic career & study pathways tailored to their current academic stage.

Student Profile:
- Name: ${name}
- Academic Stage: ${stage}
- City: ${city}
- Current Stream / Branch: ${stream || "Undecided"}
- Weekly Hours Available: ${Number(profile.hoursPerWeek) || 8} hrs/week
- Interests: ${interests.join(", ") || "Exploring options"}
- Preferred Work Style: ${workStyle || "hands-on-builder"}
- Real-world Constraint / Concern: ${constraint || "Needs clear step-by-step direction without overwhelm"}
- Favorite Subjects / Activities: ${favoriteSubject || "Not specified"}
- Curiosity / Problem they want to solve: ${curiosityPrompt || "Wants a clear path from school/college to a solid career"}
- Entrance Exam Appetite: ${examComfort || "Balanced"}

Requirements:
- If stage is "after-class-10" or "intermediate-11-12", explicitly address Class 11-12 stream choices (MPC, BiPC, MEC, CEC, Design/Vocational) and Indian degree/entrance pathways (EAMCET, JEE, UCEED, CUET, Diploma, skill-first B.Tech/B.Des/B.Sc).
- If stage is "btech-early" or "btech-final", focus on concrete engineering/product/data/design specialization tracks, skill depth, projects, and campus/off-campus internship routes in India.
- Make the 3 options genuinely distinct (e.g., Core Engineering/AI, Product & Design-Tech, Applied Science/Analytics) rather than 3 clones.
- Keep language clear, encouraging, and concrete—no buzzwords.`;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              options: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    title: { type: Type.STRING },
                    trackLabel: { type: Type.STRING },
                    fitSummary: { type: Type.STRING },
                    streamsAndDegrees: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    entranceOrEntryRoutes: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    coreSkills: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    realisticOutcome: { type: Type.STRING },
                    firstWeekAction: { type: Type.STRING },
                  },
                  required: [
                    "id",
                    "title",
                    "trackLabel",
                    "fitSummary",
                    "streamsAndDegrees",
                    "entranceOrEntryRoutes",
                    "coreSkills",
                    "realisticOutcome",
                    "firstWeekAction",
                  ],
                },
              },
            },
            required: ["options"],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? "{}").trim());
      res.json({ options: Array.isArray(parsed.options) ? parsed.options : [] });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 2. Build Career Roadmap (Blocks 2 & 3)
  app.post("/api/career/roadmap", async (req, res) => {
    try {
      const profile = req.body?.profile ?? {};
      const lockedCareer = req.body?.lockedCareer ?? {};
      const careerTitle = sanitizeText(lockedCareer.title, 120);

      if (!careerTitle) {
        return res.status(400).json({ error: "Select a target career path first." });
      }

      const ai = getGeminiClient();

      const prompt = `You are Disha, a structured Career OS architect for Indian students.
Build a realistic 4-phase learning and skill-building roadmap for this student.

Student:
- Stage: ${sanitizeText(profile.stage, 40)}
- Current Stream/Branch: ${sanitizeText(profile.currentStreamOrBranch, 100)}
- Weekly Time Budget: ${Number(profile.hoursPerWeek) || 8} hrs/week
- Constraint: ${sanitizeText(profile.primaryConstraint, 200)}
- Locked Career Path: ${careerTitle} (${sanitizeText(lockedCareer.trackLabel, 80)})
- Target Skills: ${sanitizeStringArray(lockedCareer.coreSkills, 8, 60).join(", ")}

Rules:
- Produce exactly 4 progressive phases tailored to their current academic stage.
- Each phase must have 3 concrete milestones (12 total milestones).
- Recommend accessible, reputable learning resources (NPTEL, CS50, Khan Academy, freeCodeCamp, NCERT, GeeksforGeeks, official docs, Google Cloud Skills Boost, Roadmap.sh).
- Every milestone must have a specific type ("skill", "course", "practice", or "credential") and realistic estimatedHours.`;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              phases: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    phaseNumber: { type: Type.INTEGER },
                    title: { type: Type.STRING },
                    timeframe: { type: Type.STRING },
                    goal: { type: Type.STRING },
                    milestones: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          id: { type: Type.STRING },
                          title: { type: Type.STRING },
                          type: { type: Type.STRING },
                          resourceName: { type: Type.STRING },
                          resourcePlatform: { type: Type.STRING },
                          estimatedHours: { type: Type.INTEGER },
                        },
                        required: [
                          "id",
                          "title",
                          "type",
                          "resourceName",
                          "resourcePlatform",
                          "estimatedHours",
                        ],
                      },
                    },
                  },
                  required: ["id", "phaseNumber", "title", "timeframe", "goal", "milestones"],
                },
              },
            },
            required: ["phases"],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? "{}").trim());
      const phases = (Array.isArray(parsed.phases) ? parsed.phases : []).map((phase: Record<string, unknown>, idx: number) => ({
        ...phase,
        phaseNumber: Number(phase.phaseNumber) || idx + 1,
        milestones: Array.isArray(phase.milestones)
          ? phase.milestones.map((m: Record<string, unknown>) => ({
              ...m,
              completed: false,
            }))
          : [],
      }));

      res.json({ phases });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 3. Projects & Opportunities Radar (Blocks 4 & 5)
  app.post("/api/career/opportunities", async (req, res) => {
    try {
      const profile = req.body?.profile ?? {};
      const lockedCareer = req.body?.lockedCareer ?? {};
      const completedSkills = sanitizeStringArray(req.body?.completedSkills, 15, 80);

      const careerTitle = sanitizeText(lockedCareer.title, 120);
      if (!careerTitle) {
        return res.status(400).json({ error: "Lock a target career path before generating projects and opportunities." });
      }

      const ai = getGeminiClient();

      const prompt = `You are Disha, a Career OS coach helping Indian students turn learning into tangible proof and real opportunities.

Student:
- Stage: ${sanitizeText(profile.stage, 40)}
- City: ${sanitizeText(profile.city, 80) || "Hyderabad"}
- Target Career: ${careerTitle}
- Completed Milestones / Skills so far: ${completedSkills.join(", ") || "Just getting started"}

Generate:
1) 3 practical, original Build Projects suited to their current stage (1 Starter, 1 Intermediate, 1 Portfolio-Grade) with 3 concrete deliverables each.
2) 4 real-world Opportunities in India / global student ecosystem (Hackathons, Scholarships, Competitions, Internships, or Workshops like Smart India Hackathon, Hack2skill Buildathons, INSPIRE, Google Step/GSoC, IIT/IIIT workshops, Flipkart GRiD, etc.) accurately matched to their academic stage (do NOT recommend senior B.Tech internships to a Class 10 student; give Class 10 students ATL Marathon, INSPIRE-MANAK, CBSE Science/Tech Fairs, beginner ideathons, or summer camps!).`;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              projects: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    title: { type: Type.STRING },
                    difficulty: { type: Type.STRING },
                    summary: { type: Type.STRING },
                    skillsPracticed: { type: Type.ARRAY, items: { type: Type.STRING } },
                    deliverables: { type: Type.ARRAY, items: { type: Type.STRING } },
                  },
                  required: ["id", "title", "difficulty", "summary", "skillsPracticed", "deliverables"],
                },
              },
              opportunities: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    title: { type: Type.STRING },
                    category: { type: Type.STRING },
                    organizer: { type: Type.STRING },
                    deadlineLabel: { type: Type.STRING },
                    eligibilitySummary: { type: Type.STRING },
                    matchedSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                    skillGap: { type: Type.STRING },
                  },
                  required: [
                    "id",
                    "title",
                    "category",
                    "organizer",
                    "deadlineLabel",
                    "eligibilitySummary",
                    "matchedSkills",
                    "skillGap",
                  ],
                },
              },
            },
            required: ["projects", "opportunities"],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? "{}").trim());
      const projects = (Array.isArray(parsed.projects) ? parsed.projects : []).map((p: Record<string, unknown>) => ({
        ...p,
        status: "suggested",
      }));
      const opportunities = (Array.isArray(parsed.opportunities) ? parsed.opportunities : []).map((o: Record<string, unknown>) => ({
        ...o,
        status: "recommended",
      }));

      res.json({ projects, opportunities });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 4. Weekly Career Action Plan (Block 8: Connected Orchestration)
  app.post("/api/career/weekly-plan", async (req, res) => {
    try {
      const state = req.body?.state ?? {};
      const profile = state.profile ?? {};
      const lockedCareer = state.lockedCareer ?? {};
      const nextMilestones = sanitizeStringArray(req.body?.nextMilestones, 6, 100);
      const activeProjects = sanitizeStringArray(req.body?.activeProjects, 4, 100);
      const trackedOpportunities = sanitizeStringArray(req.body?.trackedOpportunities, 4, 100);

      const ai = getGeminiClient();

      const prompt = `You are Disha's Personal AI Career Agent. Create a focused, realistic weekly action plan that fits the student's actual weekly hour budget without burnout.

Student Snapshot:
- Name: ${sanitizeText(profile.name, 80)}
- Stage: ${sanitizeText(profile.stage, 40)}
- Locked Career Goal: ${sanitizeText(lockedCareer.title, 120) || "Exploring Career Options"}
- Available Time This Week: ${Number(profile.hoursPerWeek) || 8} hours total
- Upcoming Unfinished Roadmap Milestones: ${nextMilestones.join("; ") || "Complete initial career discovery"}
- Active Build Projects: ${activeProjects.join("; ") || "None started yet"}
- Saved/Targeted Opportunities: ${trackedOpportunities.join("; ") || "None saved yet"}

Generate 5 specific, concrete tasks for this week across Learn, Build, Apply, and Explore, plus a concise 2-sentence weeklyFocusSummary explaining why this week's sequence moves them forward.`;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              weeklyFocusSummary: { type: Type.STRING },
              tasks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    title: { type: Type.STRING },
                    category: { type: Type.STRING },
                    durationMinutes: { type: Type.INTEGER },
                    rationale: { type: Type.STRING },
                    linkedTo: { type: Type.STRING },
                  },
                  required: ["id", "title", "category", "durationMinutes", "rationale"],
                },
              },
            },
            required: ["weeklyFocusSummary", "tasks"],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? "{}").trim());
      const tasks = (Array.isArray(parsed.tasks) ? parsed.tasks : []).map((t: Record<string, unknown>) => ({
        ...t,
        completed: false,
      }));

      res.json({
        weeklyFocusSummary: sanitizeText(parsed.weeklyFocusSummary, 400),
        tasks,
      });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 5. Personal AI Career Agent Chat with Structured Actions (Block 8)
  app.post("/api/career/agent", async (req, res) => {
    try {
      const message = sanitizeText(req.body?.message, 1000);
      if (!message) {
        return res.status(400).json({ error: "Please enter a question or update for your career companion." });
      }

      const contextSummary = sanitizeText(req.body?.contextSummary, 2500);
      const history = Array.isArray(req.body?.history)
        ? req.body.history.slice(-6).map((m: { role?: string; content?: string }) => ({
            role: m.role === "assistant" ? "Assistant" : "Student",
            content: sanitizeText(m.content, 500),
          }))
        : [];

      const ai = getGeminiClient();

      const historyBlock = history
        .map((h: { role: string; content: string }) => `${h.role}: ${h.content}`)
        .join("\n");

      const prompt = `You are Disha, the student's Personal AI Career Agent. You are NOT a generic chatbot—you have full awareness of their current Career OS state and actively keep their roadmap, projects, opportunities, and weekly plan connected.

Live Student Career OS Context:
${contextSummary}

Recent Conversation:
${historyBlock || "None yet"}

Student's New Message:
"${message}"

Instructions:
1. Give direct, grounded, step-by-step guidance tailored to their stage, constraints, completed milestones, and current goal. Avoid fluff or empty cheerleading.
2. When helpful, propose 1 or 2 concrete one-click suggestedActions that the student can approve to update their Career OS workspace (type must be one of: "add_weekly_task", "add_project", "save_opportunity"). Keep suggestedActions empty if none are needed.
3. Respect that the student stays in control of major decisions—offer choices clearly rather than dictating.`;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: { type: Type.STRING },
              suggestedActions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    type: { type: Type.STRING },
                    label: { type: Type.STRING },
                    payload: {
                      type: Type.OBJECT,
                      properties: {
                        title: { type: Type.STRING },
                        category: { type: Type.STRING },
                        durationMinutes: { type: Type.INTEGER },
                        rationale: { type: Type.STRING },
                        summary: { type: Type.STRING },
                        skills: { type: Type.ARRAY, items: { type: Type.STRING } },
                      },
                      required: ["title"],
                    },
                  },
                  required: ["id", "type", "label", "payload"],
                },
              },
            },
            required: ["reply", "suggestedActions"],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? "{}").trim());
      res.json({
        reply: sanitizeText(parsed.reply, 2000),
        suggestedActions: Array.isArray(parsed.suggestedActions) ? parsed.suggestedActions : [],
      });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, "dist")));
    app.get("*", (_req, res) => {
      res.sendFile(path.resolve(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Disha Career OS server running on http://localhost:${PORT}`);
  });
}

startServer();
