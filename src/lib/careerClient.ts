import type {
  AgentSuggestedAction,
  CareerOSState,
  CareerOption,
  OpportunityItem,
  ProjectIdea,
  RoadmapPhase,
  StudentProfile,
  WeeklyTask,
} from "../types/career";
import { ANANYA_CLASS10_STATE } from "../data/presets";

const STORAGE_KEY = "disha_career_os_state_v1";

export function loadCareerState(): CareerOSState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return ANANYA_CLASS10_STATE;
    const parsed = JSON.parse(raw) as CareerOSState;
    if (!parsed || !parsed.profile) return ANANYA_CLASS10_STATE;
    return parsed;
  } catch {
    return ANANYA_CLASS10_STATE;
  }
}

export function saveCareerState(state: CareerOSState): void {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...state,
        lastUpdated: new Date().toISOString(),
      })
    );
  } catch {
    // Ignore storage quota errors in restricted browsing contexts
  }
}

export function buildContextSummary(state: CareerOSState): string {
  const completedMilestones = state.roadmapPhases.flatMap((p) =>
    p.milestones.filter((m) => m.completed).map((m) => m.title)
  );
  const nextMilestones = state.roadmapPhases.flatMap((p) =>
    p.milestones.filter((m) => !m.completed).map((m) => m.title)
  );
  const completedWeekly = state.weeklyPlan.filter((t) => t.completed).length;

  return [
    `Student Name: ${state.profile.name}`,
    `Academic Stage: ${state.profile.stage}`,
    `Stream/Branch: ${state.profile.currentStreamOrBranch || "Undecided"}`,
    `City: ${state.profile.city}`,
    `Weekly Hours Budget: ${state.profile.hoursPerWeek} hrs/week`,
    `Interests: ${state.profile.interests.join(", ") || "Not specified"}`,
    `Constraint: ${state.profile.primaryConstraint || "None specified"}`,
    `Locked Career Target: ${state.lockedCareer ? state.lockedCareer.title : "Not locked yet"}`,
    `Completed Milestones (${completedMilestones.length}): ${completedMilestones.slice(0, 6).join("; ") || "None yet"}`,
    `Upcoming Milestones: ${nextMilestones.slice(0, 5).join("; ") || "None yet"}`,
    `Projects: ${state.projects.map((p) => `${p.title} [${p.status}]`).join("; ") || "None yet"}`,
    `Saved/Applied Opportunities: ${
      state.opportunities
        .filter((o) => o.status !== "recommended")
        .map((o) => `${o.title} (${o.status})`)
        .join("; ") || "None tracked yet"
    }`,
    `Weekly Plan Progress: ${completedWeekly}/${state.weeklyPlan.length} tasks done`,
  ].join("\n");
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export async function discoverCareers(
  profile: StudentProfile,
  quiz: { favoriteSubject: string; curiosityPrompt: string; examComfort: string }
): Promise<CareerOption[]> {
  const data = await postJson<{ options: CareerOption[] }>("/api/career/discover", {
    profile,
    quiz,
  });
  return data.options;
}

export async function generateRoadmap(
  profile: StudentProfile,
  lockedCareer: CareerOption
): Promise<RoadmapPhase[]> {
  const data = await postJson<{ phases: RoadmapPhase[] }>("/api/career/roadmap", {
    profile,
    lockedCareer,
  });
  return data.phases;
}

export async function generateOpportunities(
  profile: StudentProfile,
  lockedCareer: CareerOption,
  completedSkills: string[]
): Promise<{ projects: ProjectIdea[]; opportunities: OpportunityItem[] }> {
  return postJson<{ projects: ProjectIdea[]; opportunities: OpportunityItem[] }>(
    "/api/career/opportunities",
    {
      profile,
      lockedCareer,
      completedSkills,
    }
  );
}

export async function generateWeeklyPlan(
  state: CareerOSState
): Promise<{ weeklyFocusSummary: string; tasks: WeeklyTask[] }> {
  const nextMilestones = state.roadmapPhases
    .flatMap((p) => p.milestones.filter((m) => !m.completed).map((m) => m.title))
    .slice(0, 6);
  const activeProjects = state.projects
    .filter((p) => p.status !== "shipped")
    .map((p) => p.title)
    .slice(0, 4);
  const trackedOpportunities = state.opportunities
    .filter((o) => o.status !== "recommended")
    .map((o) => `${o.title} (${o.deadlineLabel})`)
    .slice(0, 4);

  return postJson<{ weeklyFocusSummary: string; tasks: WeeklyTask[] }>(
    "/api/career/weekly-plan",
    {
      state: {
        profile: state.profile,
        lockedCareer: state.lockedCareer,
      },
      nextMilestones,
      activeProjects,
      trackedOpportunities,
    }
  );
}

export async function askCareerAgent(
  message: string,
  state: CareerOSState
): Promise<{ reply: string; suggestedActions: AgentSuggestedAction[] }> {
  return postJson<{ reply: string; suggestedActions: AgentSuggestedAction[] }>(
    "/api/career/agent",
    {
      message,
      contextSummary: buildContextSummary(state),
      history: state.agentMessages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
    }
  );
}
