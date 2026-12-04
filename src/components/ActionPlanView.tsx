import React, { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Loader2,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import type { CareerOSState, WeeklyTask } from "../types/career";
import type { WorkspaceTab } from "./TopBar";

interface ActionPlanViewProps {
  state: CareerOSState;
  onToggleWeeklyTask: (taskId: string) => void;
  onAddCustomTask: (title: string, category: WeeklyTask["category"], minutes: number) => void;
  onDeleteWeeklyTask: (taskId: string) => void;
  onRegenerateWeeklyPlan: () => Promise<void>;
  onNavigate: (tab: WorkspaceTab) => void;
  onOpenCompanion: (prefillPrompt?: string) => void;
  isGeneratingPlan: boolean;
  errorMessage: string | null;
}

export const ActionPlanView: React.FC<ActionPlanViewProps> = ({
  state,
  onToggleWeeklyTask,
  onAddCustomTask,
  onDeleteWeeklyTask,
  onRegenerateWeeklyPlan,
  onNavigate,
  onOpenCompanion,
  isGeneratingPlan,
  errorMessage,
}) => {
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskCategory, setNewTaskCategory] = useState<WeeklyTask["category"]>("Learn");
  const [newTaskMinutes, setNewTaskMinutes] = useState(45);
  const [showAddForm, setShowAddForm] = useState(false);

  const allMilestones = state.roadmapPhases.flatMap((p) => p.milestones);
  const doneMilestones = allMilestones.filter((m) => m.completed).length;
  const upcomingMilestones = allMilestones.filter((m) => !m.completed).slice(0, 2);

  const activeProject =
    state.projects.find((p) => p.status === "in-progress") ?? state.projects[0] ?? null;
  const shippedCount = state.projects.filter((p) => p.status === "shipped").length;

  const trackedOpps = state.opportunities.filter((o) => o.status !== "recommended");
  const nextOpp = trackedOpps[0] ?? state.opportunities[0] ?? null;

  const totalWeeklyMins = state.weeklyPlan.reduce((acc, t) => acc + t.durationMinutes, 0);
  const doneWeeklyMins = state.weeklyPlan
    .filter((t) => t.completed)
    .reduce((acc, t) => acc + t.durationMinutes, 0);
  const doneWeeklyCount = state.weeklyPlan.filter((t) => t.completed).length;

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    onAddCustomTask(newTaskTitle.trim(), newTaskCategory, newTaskMinutes);
    setNewTaskTitle("");
    setShowAddForm(false);
  };

  return (
    <div className="space-y-8">
      {/* Hero Summary & Primary Callout */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-blue-700">
            Personal AI Career OS · Connected Weekly Plan
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
            {state.lockedCareer
              ? `Next steps toward ${state.lockedCareer.title}`
              : `Let’s find your direction, ${state.profile.name}`}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            {state.weeklyFocusSummary ||
              "Start in Career Discovery to clarify your stream, skills, and target career path. Disha keeps your weekly plan, projects, and applications connected."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {state.lockedCareer ? (
            <button
              type="button"
              disabled={isGeneratingPlan}
              onClick={onRegenerateWeeklyPlan}
              className="px-4 py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              {isGeneratingPlan ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>Re-plan Week with AI</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate("discover")}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <span>Start Career Discovery</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* 4-Column Connected OS Strip */}
      <div className="bg-white border border-slate-200 rounded-xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
        <div className="p-5">
          <div className="text-xs text-slate-500">Target Direction</div>
          <div className="text-sm font-semibold text-slate-900 mt-1 line-clamp-1">
            {state.lockedCareer ? state.lockedCareer.title : "Not locked yet"}
          </div>
          <button
            type="button"
            onClick={() => onNavigate("discover")}
            className="text-xs font-medium text-blue-700 hover:underline mt-2 inline-block"
          >
            {state.lockedCareer ? "Review or change path" : "Run career discovery"}
          </button>
        </div>

        <div className="p-5">
          <div className="text-xs text-slate-500">Roadmap Milestones</div>
          <div className="text-lg font-bold font-mono tabular-nums text-slate-900 mt-1">
            {doneMilestones} / {allMilestones.length}
          </div>
          <button
            type="button"
            onClick={() => onNavigate("roadmap")}
            className="text-xs font-medium text-blue-700 hover:underline mt-1.5 inline-block"
          >
            Open skill roadmap
          </button>
        </div>

        <div className="p-5">
          <div className="text-xs text-slate-500">Projects & Applications</div>
          <div className="text-lg font-bold font-mono tabular-nums text-slate-900 mt-1">
            {shippedCount} shipped · {trackedOpps.length} tracked
          </div>
          <button
            type="button"
            onClick={() => onNavigate("build")}
            className="text-xs font-medium text-blue-700 hover:underline mt-1.5 inline-block"
          >
            Open project & opportunity studio
          </button>
        </div>

        <div className="p-5">
          <div className="text-xs text-slate-500">This Week's Time Budget</div>
          <div className="text-lg font-bold font-mono tabular-nums text-slate-900 mt-1">
            {doneWeeklyMins} / {totalWeeklyMins} mins
          </div>
          <div className="text-xs text-slate-500 mt-1.5 font-mono tabular-nums">
            {doneWeeklyCount} of {state.weeklyPlan.length} tasks completed
          </div>
        </div>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="p-3.5 rounded-lg border border-red-200 bg-red-50 text-sm text-red-800"
        >
          {errorMessage}
        </div>
      )}

      {/* Main Two-Column Connected Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left 7 Cols: Weekly Action Plan */}
        <section
          aria-label="Weekly career action plan"
          className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden"
        >
          <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                This Week’s Career Action Plan
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Balanced for your {state.profile.hoursPerWeek} hrs/week availability
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add Task</span>
            </button>
          </div>

          {showAddForm && (
            <form
              onSubmit={handleAddSubmit}
              className="px-6 py-4 bg-slate-50 border-b border-slate-200 space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <input
                  type="text"
                  required
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="Add a concrete task for this week..."
                  className="sm:col-span-7 h-9 px-3 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                />
                <select
                  value={newTaskCategory}
                  onChange={(e) =>
                    setNewTaskCategory(e.target.value as WeeklyTask["category"])
                  }
                  className="sm:col-span-3 h-9 px-2.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                >
                  <option value="Learn">Learn</option>
                  <option value="Build">Build</option>
                  <option value="Apply">Apply</option>
                  <option value="Explore">Explore</option>
                </select>
                <input
                  type="number"
                  min={15}
                  max={300}
                  step={15}
                  value={newTaskMinutes}
                  onChange={(e) => setNewTaskMinutes(Number(e.target.value) || 45)}
                  aria-label="Estimated minutes"
                  className="sm:col-span-2 h-9 px-2.5 text-xs font-mono tabular-nums bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
                >
                  Save to Plan
                </button>
              </div>
            </form>
          )}

          {state.weeklyPlan.length === 0 ? (
            <div className="p-8 text-center space-y-3">
              <p className="text-sm font-medium text-slate-800">
                No weekly action plan generated yet.
              </p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Lock a career path in Discover or add a custom task to start tracking weekly momentum.
              </p>
              <button
                type="button"
                onClick={() => onNavigate("discover")}
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
              >
                Open Career Discovery
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {state.weeklyPlan.map((task) => (
                <li
                  key={task.id}
                  className="px-6 py-4 flex items-start justify-between gap-3 hover:bg-slate-50/70 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onToggleWeeklyTask(task.id)}
                    className="flex-1 text-left flex items-start gap-3.5 min-h-[40px]"
                  >
                    <span className="mt-0.5 shrink-0">
                      {task.completed ? (
                        <CheckCircle2
                          className="w-5 h-5 text-emerald-600"
                          aria-hidden="true"
                        />
                      ) : (
                        <Circle
                          className="w-5 h-5 text-slate-300"
                          aria-hidden="true"
                        />
                      )}
                    </span>

                    <div className="min-w-0">
                      <div
                        className={`text-sm font-medium ${
                          task.completed
                            ? "line-through text-slate-400"
                            : "text-slate-900"
                        }`}
                      >
                        {task.title}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 mt-1">
                        <span className="font-semibold text-blue-700">
                          {task.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {task.durationMinutes} mins
                        </span>
                        {task.linkedTo && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{task.linkedTo}</span>
                          </>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                        {task.rationale}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteWeeklyTask(task.id)}
                    aria-label={`Remove task: ${task.title}`}
                    className="p-2 text-slate-400 hover:text-red-600 rounded-lg transition-colors shrink-0"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Right 5 Cols: Connected System Signals & Companion Prompts */}
        <aside className="lg:col-span-5 space-y-6">
          {/* Next Up in Roadmap */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900">
                Next Up on Your Roadmap
              </h2>
              <button
                type="button"
                onClick={() => onNavigate("roadmap")}
                className="text-xs font-medium text-blue-700 hover:underline whitespace-nowrap"
              >
                View all
              </button>
            </div>

            {upcomingMilestones.length === 0 ? (
              <p className="text-xs text-slate-500">
                {state.roadmapPhases.length > 0
                  ? "All current roadmap milestones completed!"
                  : "Generate your roadmap in Discover to see upcoming skills."}
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {upcomingMilestones.map((m) => (
                  <li key={m.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="text-sm font-medium text-slate-900">
                      {m.title}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">
                      {m.resourceName} · {m.resourcePlatform} ·{" "}
                      <span className="font-mono tabular-nums">
                        {m.estimatedHours} hrs
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Active Build & Opportunity Radar Snapshot */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900">
                Active Project & Opportunity
              </h2>
              <button
                type="button"
                onClick={() => onNavigate("build")}
                className="text-xs font-medium text-blue-700 hover:underline whitespace-nowrap"
              >
                Open studio
              </button>
            </div>

            <div className="space-y-4 divide-y divide-slate-100">
              {activeProject ? (
                <div className="pb-3">
                  <div className="text-xs text-slate-500">
                    Project · {activeProject.difficulty} ·{" "}
                    <span className="font-medium text-amber-700">
                      {activeProject.status === "in-progress"
                        ? "In Progress"
                        : activeProject.status === "shipped"
                        ? "Shipped"
                        : "Ready to Start"}
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-slate-900 mt-1">
                    {activeProject.title}
                  </div>
                  <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                    {activeProject.summary}
                  </p>
                </div>
              ) : (
                <p className="text-xs text-slate-500 pb-3">
                  No active project selected yet.
                </p>
              )}

              {nextOpp ? (
                <div className="pt-3">
                  <div className="text-xs text-slate-500">
                    {nextOpp.category} · {nextOpp.deadlineLabel}
                  </div>
                  <div className="text-sm font-semibold text-slate-900 mt-1">
                    {nextOpp.title}
                  </div>
                  <p className="text-xs text-amber-700 mt-1">
                    Next Step: {nextOpp.skillGap}
                  </p>
                </div>
              ) : (
                <p className="text-xs text-slate-500 pt-3">
                  Refresh opportunities in Build & Apply to track deadlines.
                </p>
              )}
            </div>
          </div>

          {/* Direct Companion Prompts */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
            <h2 className="text-base font-bold text-slate-900">
              Ask Your Personal Career Agent
            </h2>
            <p className="text-xs text-slate-600">
              Need to adjust your schedule, handle family questions, or pick a smaller step?
            </p>
            <div className="space-y-2 pt-1">
              {[
                "I only have 4 hours this week because of exams. What should I prioritize?",
                "How do I explain this career path to my parents clearly?",
                "Am I ready to participate in a hackathon or competition yet?",
              ].map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => onOpenCompanion(prompt)}
                  className="w-full text-left px-3.5 py-2.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors flex items-center justify-between gap-2"
                >
                  <span>{prompt}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
