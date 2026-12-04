/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from "react";
import { TopBar, type WorkspaceTab } from "./components/TopBar";
import { JourneySwitcherBar } from "./components/JourneySwitcherBar";
import { ActionPlanView } from "./components/ActionPlanView";
import { DiscoverView } from "./components/DiscoverView";
import { RoadmapView } from "./components/RoadmapView";
import { BuildApplyView } from "./components/BuildApplyView";
import { CompanionDrawer } from "./components/CompanionDrawer";
import {
  ANANYA_CLASS10_STATE,
  FRESH_STUDENT_TEMPLATE,
  KARTHIK_BTECH_STATE,
} from "./data/presets";
import {
  askCareerAgent,
  discoverCareers,
  generateOpportunities,
  generateRoadmap,
  generateWeeklyPlan,
  loadCareerState,
  saveCareerState,
} from "./lib/careerClient";
import type {
  AgentSuggestedAction,
  CareerOSState,
  CareerOption,
  OpportunityItem,
  ProjectIdea,
  StudentProfile,
  WeeklyTask,
} from "./types/career";

export default function App() {
  const [state, setState] = useState<CareerOSState>(() => loadCareerState());
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("plan");
  const [companionOpen, setCompanionOpen] = useState(false);
  const [companionPrompt, setCompanionPrompt] = useState<string | null>(null);

  const [isDiscovering, setIsDiscovering] = useState(false);
  const [isLockingCareer, setIsLockingCareer] = useState(false);
  const [isGeneratingRoadmap, setIsGeneratingRoadmap] = useState(false);
  const [isRefreshingOpps, setIsRefreshingOpps] = useState(false);
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const [isAgentThinking, setIsAgentThinking] = useState(false);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [agentError, setAgentError] = useState<string | null>(null);

  useEffect(() => {
    saveCareerState(state);
  }, [state]);

  const handleSelectPreset = (presetKey: "ananya" | "karthik" | "fresh") => {
    setErrorMessage(null);
    if (presetKey === "ananya") {
      setState(ANANYA_CLASS10_STATE);
      setActiveTab("plan");
    } else if (presetKey === "karthik") {
      setState(KARTHIK_BTECH_STATE);
      setActiveTab("plan");
    } else {
      setState(FRESH_STUDENT_TEMPLATE);
      setActiveTab("discover");
    }
  };

  const handleUpdateProfile = (nextProfile: StudentProfile) => {
    setState((prev) => ({ ...prev, profile: nextProfile }));
  };

  const handleDiscoverPaths = async (
    profile: StudentProfile,
    quiz: { favoriteSubject: string; curiosityPrompt: string; examComfort: string }
  ) => {
    setErrorMessage(null);
    setIsDiscovering(true);
    try {
      const options = await discoverCareers(profile, quiz);
      setState((prev) => ({
        ...prev,
        profile,
        discoveredOptions: options,
      }));
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to analyze career paths."
      );
    } finally {
      setIsDiscovering(false);
    }
  };

  const handleLockCareer = async (option: CareerOption) => {
    setErrorMessage(null);
    setIsLockingCareer(true);
    try {
      const phases = await generateRoadmap(state.profile, option);
      const { projects, opportunities } = await generateOpportunities(
        state.profile,
        option,
        []
      );

      const nextBase: CareerOSState = {
        ...state,
        lockedCareer: option,
        roadmapPhases: phases,
        projects,
        opportunities,
      };

      const planResult = await generateWeeklyPlan(nextBase);

      setState({
        ...nextBase,
        weeklyPlan: planResult.tasks,
        weeklyFocusSummary: planResult.weeklyFocusSummary,
      });
      setActiveTab("roadmap");
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to lock career path and build roadmap."
      );
    } finally {
      setIsLockingCareer(false);
    }
  };

  const handleToggleMilestone = (phaseId: string, milestoneId: string) => {
    setState((prev) => ({
      ...prev,
      roadmapPhases: prev.roadmapPhases.map((phase) =>
        phase.id !== phaseId
          ? phase
          : {
              ...phase,
              milestones: phase.milestones.map((m) =>
                m.id !== milestoneId ? m : { ...m, completed: !m.completed }
              ),
            }
      ),
    }));
  };

  const handleRegenerateRoadmap = async () => {
    if (!state.lockedCareer) return;
    setErrorMessage(null);
    setIsGeneratingRoadmap(true);
    try {
      const phases = await generateRoadmap(state.profile, state.lockedCareer);
      setState((prev) => ({ ...prev, roadmapPhases: phases }));
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to regenerate roadmap."
      );
    } finally {
      setIsGeneratingRoadmap(false);
    }
  };

  const handleSyncWeeklyPlan = async () => {
    setErrorMessage(null);
    setIsGeneratingPlan(true);
    try {
      const planResult = await generateWeeklyPlan(state);
      setState((prev) => ({
        ...prev,
        weeklyPlan: planResult.tasks,
        weeklyFocusSummary: planResult.weeklyFocusSummary,
      }));
      setActiveTab("plan");
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to update weekly plan."
      );
    } finally {
      setIsGeneratingPlan(false);
    }
  };

  const handleUpdateProjectStatus = (
    projectId: string,
    status: ProjectIdea["status"],
    repoUrl?: string
  ) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id !== projectId
          ? p
          : { ...p, status, repoUrl: repoUrl !== undefined ? repoUrl : p.repoUrl }
      ),
    }));
  };

  const handleUpdateOpportunityStatus = (
    oppId: string,
    status: OpportunityItem["status"]
  ) => {
    setState((prev) => ({
      ...prev,
      opportunities: prev.opportunities.map((o) =>
        o.id !== oppId ? o : { ...o, status }
      ),
    }));
  };

  const handleAddPrepTaskToWeek = (
    title: string,
    linkedTo: string,
    category: "Build" | "Apply"
  ) => {
    const newTask: WeeklyTask = {
      id: `wk-${Date.now()}`,
      title,
      category,
      durationMinutes: 60,
      rationale: `Added directly from ${linkedTo}`,
      completed: false,
      linkedTo,
    };
    setState((prev) => ({
      ...prev,
      weeklyPlan: [newTask, ...prev.weeklyPlan],
    }));
  };

  const handleRefreshOpps = async () => {
    if (!state.lockedCareer) return;
    setErrorMessage(null);
    setIsRefreshingOpps(true);
    try {
      const completedSkills = state.roadmapPhases.flatMap((p) =>
        p.milestones.filter((m) => m.completed).map((m) => m.title)
      );
      const { projects, opportunities } = await generateOpportunities(
        state.profile,
        state.lockedCareer,
        completedSkills
      );
      setState((prev) => ({ ...prev, projects, opportunities }));
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Failed to refresh projects and opportunities."
      );
    } finally {
      setIsRefreshingOpps(false);
    }
  };

  const handleToggleWeeklyTask = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      weeklyPlan: prev.weeklyPlan.map((t) =>
        t.id !== taskId ? t : { ...t, completed: !t.completed }
      ),
    }));
  };

  const handleAddCustomTask = (
    title: string,
    category: WeeklyTask["category"],
    durationMinutes: number
  ) => {
    const task: WeeklyTask = {
      id: `wk-custom-${Date.now()}`,
      title,
      category,
      durationMinutes,
      rationale: "Added manually by you",
      completed: false,
    };
    setState((prev) => ({
      ...prev,
      weeklyPlan: [task, ...prev.weeklyPlan],
    }));
  };

  const handleDeleteWeeklyTask = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      weeklyPlan: prev.weeklyPlan.filter((t) => t.id !== taskId),
    }));
  };

  const handleOpenCompanion = (prefillPrompt?: string) => {
    setAgentError(null);
    setCompanionPrompt(prefillPrompt ?? null);
    setCompanionOpen(true);
  };

  const handleSendAgentMessage = async (message: string) => {
    setAgentError(null);
    const userMsg = {
      id: `msg-u-${Date.now()}`,
      role: "user" as const,
      content: message,
      timestamp: "Just now",
    };

    const updatedMessages = [...state.agentMessages, userMsg];
    setState((prev) => ({ ...prev, agentMessages: updatedMessages }));
    setIsAgentThinking(true);

    try {
      const result = await askCareerAgent(message, {
        ...state,
        agentMessages: updatedMessages,
      });

      const assistantMsg = {
        id: `msg-a-${Date.now()}`,
        role: "assistant" as const,
        content: result.reply,
        timestamp: "Just now",
        suggestedActions: result.suggestedActions,
      };

      setState((prev) => ({
        ...prev,
        agentMessages: [...prev.agentMessages, assistantMsg],
      }));
    } catch (err) {
      setAgentError(
        err instanceof Error ? err.message : "Could not reach your career companion."
      );
    } finally {
      setIsAgentThinking(false);
    }
  };

  const handleApplyAgentAction = (
    messageId: string,
    action: AgentSuggestedAction
  ) => {
    setState((prev) => {
      let nextWeekly = prev.weeklyPlan;
      let nextProjects = prev.projects;

      if (action.type === "add_weekly_task") {
        const category =
          action.payload.category === "Build" ||
          action.payload.category === "Apply" ||
          action.payload.category === "Explore"
            ? action.payload.category
            : "Learn";
        nextWeekly = [
          {
            id: `wk-agent-${Date.now()}`,
            title: action.payload.title,
            category,
            durationMinutes: Number(action.payload.durationMinutes) || 45,
            rationale: action.payload.rationale || "Suggested by Disha Career Agent",
            completed: false,
            linkedTo: "Companion Action",
          },
          ...prev.weeklyPlan,
        ];
      } else if (action.type === "add_project") {
        nextProjects = [
          {
            id: `proj-agent-${Date.now()}`,
            title: action.payload.title,
            difficulty: "Starter",
            summary:
              action.payload.summary ||
              "Starter project added with your career companion.",
            skillsPracticed: action.payload.skills || ["Core Foundations"],
            deliverables: [
              "Create initial outline or wireframe",
              "Build core working prototype",
              "Publish README and reflection on GitHub",
            ],
            status: "in-progress",
          },
          ...prev.projects,
        ];
      }

      return {
        ...prev,
        weeklyPlan: nextWeekly,
        projects: nextProjects,
        agentMessages: prev.agentMessages.map((m) =>
          m.id !== messageId || !m.suggestedActions
            ? m
            : {
                ...m,
                suggestedActions: m.suggestedActions.map((a) =>
                  a.id !== action.id ? a : { ...a, applied: true }
                ),
              }
        ),
      };
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <TopBar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setErrorMessage(null);
          setActiveTab(tab);
        }}
        onOpenCompanion={() => handleOpenCompanion()}
      />

      <JourneySwitcherBar
        profile={state.profile}
        lockedCareerTitle={state.lockedCareer?.title ?? null}
        onSelectPreset={handleSelectPreset}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === "plan" && (
          <ActionPlanView
            state={state}
            onToggleWeeklyTask={handleToggleWeeklyTask}
            onAddCustomTask={handleAddCustomTask}
            onDeleteWeeklyTask={handleDeleteWeeklyTask}
            onRegenerateWeeklyPlan={handleSyncWeeklyPlan}
            onNavigate={(tab) => setActiveTab(tab)}
            onOpenCompanion={(prompt) => handleOpenCompanion(prompt)}
            isGeneratingPlan={isGeneratingPlan}
            errorMessage={errorMessage}
          />
        )}

        {activeTab === "discover" && (
          <DiscoverView
            profile={state.profile}
            discoveredOptions={state.discoveredOptions}
            lockedCareer={state.lockedCareer}
            onUpdateProfile={handleUpdateProfile}
            onDiscoverPaths={handleDiscoverPaths}
            onLockCareer={handleLockCareer}
            isDiscovering={isDiscovering}
            isLocking={isLockingCareer}
            errorMessage={errorMessage}
          />
        )}

        {activeTab === "roadmap" && (
          <RoadmapView
            lockedCareer={state.lockedCareer}
            phases={state.roadmapPhases}
            onToggleMilestone={handleToggleMilestone}
            onRegenerateRoadmap={handleRegenerateRoadmap}
            onSyncWeeklyPlan={handleSyncWeeklyPlan}
            onGoToDiscover={() => setActiveTab("discover")}
            isGenerating={isGeneratingRoadmap}
            isSyncingPlan={isGeneratingPlan}
            errorMessage={errorMessage}
          />
        )}

        {activeTab === "build" && (
          <BuildApplyView
            lockedCareer={state.lockedCareer}
            projects={state.projects}
            opportunities={state.opportunities}
            onUpdateProjectStatus={handleUpdateProjectStatus}
            onUpdateOpportunityStatus={handleUpdateOpportunityStatus}
            onAddPrepTaskToWeek={handleAddPrepTaskToWeek}
            onRefreshWithAI={handleRefreshOpps}
            onGoToDiscover={() => setActiveTab("discover")}
            isRefreshing={isRefreshingOpps}
            errorMessage={errorMessage}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-500">
          <span>Disha — Personal AI Career OS for Students</span>
          <span>Progress saves automatically in your browser · No account required</span>
        </div>
      </footer>

      <CompanionDrawer
        isOpen={companionOpen}
        initialPrompt={companionPrompt}
        state={state}
        onClose={() => setCompanionOpen(false)}
        onSendMessage={handleSendAgentMessage}
        onApplyAction={handleApplyAgentAction}
        isThinking={isAgentThinking}
        errorMessage={agentError}
      />
    </div>
  );
}
