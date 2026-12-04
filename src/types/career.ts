export type EducationStage =
  | 'after-class-10'
  | 'intermediate-11-12'
  | 'btech-early'
  | 'btech-final';

export interface StudentProfile {
  id: string;
  name: string;
  avatarUrl?: string;
  stage: EducationStage;
  city: string;
  currentStreamOrBranch: string;
  hoursPerWeek: number;
  interests: string[];
  workStyle: 'hands-on-builder' | 'analytical-researcher' | 'creative-designer' | 'people-leader';
  primaryConstraint: string;
  confidenceNote: string;
}

export interface CareerOption {
  id: string;
  title: string;
  trackLabel: string;
  fitSummary: string;
  streamsAndDegrees: string[];
  entranceOrEntryRoutes: string[];
  coreSkills: string[];
  realisticOutcome: string;
  firstWeekAction: string;
}

export interface RoadmapMilestone {
  id: string;
  title: string;
  type: 'skill' | 'course' | 'practice' | 'credential';
  resourceName: string;
  resourcePlatform: string;
  estimatedHours: number;
  completed: boolean;
  notes?: string;
}

export interface RoadmapPhase {
  id: string;
  phaseNumber: number;
  title: string;
  timeframe: string;
  goal: string;
  milestones: RoadmapMilestone[];
}

export interface ProjectIdea {
  id: string;
  title: string;
  difficulty: 'Starter' | 'Intermediate' | 'Portfolio-Grade';
  summary: string;
  skillsPracticed: string[];
  deliverables: string[];
  status: 'suggested' | 'in-progress' | 'shipped';
  repoUrl?: string;
}

export interface OpportunityItem {
  id: string;
  title: string;
  category: 'Hackathon' | 'Scholarship' | 'Internship' | 'Workshop' | 'Competition';
  organizer: string;
  deadlineLabel: string;
  eligibilitySummary: string;
  matchedSkills: string[];
  skillGap: string;
  status: 'recommended' | 'saved' | 'applied';
}

export interface WeeklyTask {
  id: string;
  title: string;
  category: 'Learn' | 'Build' | 'Apply' | 'Explore';
  durationMinutes: number;
  rationale: string;
  completed: boolean;
  linkedTo?: string;
}

export interface AgentSuggestedAction {
  id: string;
  type: 'add_weekly_task' | 'add_project' | 'save_opportunity';
  label: string;
  payload: {
    title: string;
    category?: string;
    durationMinutes?: number;
    rationale?: string;
    summary?: string;
    skills?: string[];
  };
  applied?: boolean;
}

export interface AgentMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  suggestedActions?: AgentSuggestedAction[];
}

export interface CareerOSState {
  profile: StudentProfile;
  discoveredOptions: CareerOption[];
  lockedCareer: CareerOption | null;
  roadmapPhases: RoadmapPhase[];
  projects: ProjectIdea[];
  opportunities: OpportunityItem[];
  weeklyPlan: WeeklyTask[];
  weeklyFocusSummary: string;
  agentMessages: AgentMessage[];
  lastUpdated: string;
}
