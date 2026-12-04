import React, { useState } from "react";
import { CheckCircle2, Circle, Loader2, RefreshCw } from "lucide-react";
import type { CareerOption, RoadmapPhase } from "../types/career";

interface RoadmapViewProps {
  lockedCareer: CareerOption | null;
  phases: RoadmapPhase[];
  onToggleMilestone: (phaseId: string, milestoneId: string) => void;
  onRegenerateRoadmap: () => Promise<void>;
  onSyncWeeklyPlan: () => Promise<void>;
  onGoToDiscover: () => void;
  isGenerating: boolean;
  isSyncingPlan: boolean;
  errorMessage: string | null;
}

const TYPE_LABELS: Record<string, string> = {
  skill: "Skill",
  course: "Course",
  practice: "Practice",
  credential: "Credential",
};

export const RoadmapView: React.FC<RoadmapViewProps> = ({
  lockedCareer,
  phases,
  onToggleMilestone,
  onRegenerateRoadmap,
  onSyncWeeklyPlan,
  onGoToDiscover,
  isGenerating,
  isSyncingPlan,
  errorMessage,
}) => {
  const [filter, setFilter] = useState<"all" | "remaining" | "completed">("all");

  const allMilestones = phases.flatMap((p) => p.milestones);
  const completedCount = allMilestones.filter((m) => m.completed).length;
  const totalCount = allMilestones.length;
  const remainingHours = allMilestones
    .filter((m) => !m.completed)
    .reduce((sum, m) => sum + (Number(m.estimatedHours) || 0), 0);
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  if (!lockedCareer) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-4">
        <h2 className="text-xl font-bold text-slate-900">
          Lock a target career path to generate your roadmap
        </h2>
        <p className="text-sm text-slate-600 max-w-lg mx-auto">
          Once you explore options in Discover and lock a direction, Disha maps out your 4-phase milestones, free courses, and skill progression.
        </p>
        <button
          type="button"
          onClick={onGoToDiscover}
          className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
        >
          Go to Career Discovery
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header & Progress Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5">
          <div>
            <p className="text-xs font-medium text-blue-700 mb-1">
              02. Career Roadmap & Skill Progression
            </p>
            <h1 className="text-2xl font-bold text-slate-900 [text-wrap:balance]">
              {lockedCareer.title}
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              {lockedCareer.trackLabel} · {completedCount} of {totalCount} milestones completed ·{" "}
              <span className="font-mono tabular-nums">{remainingHours} hrs</span> remaining
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              disabled={isSyncingPlan}
              onClick={onSyncWeeklyPlan}
              className="px-4 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 disabled:opacity-60 rounded-lg inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              {isSyncingPlan ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>Update Weekly Plan from Progress</span>
            </button>

            <button
              type="button"
              disabled={isGenerating}
              onClick={onRegenerateRoadmap}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              {isGenerating ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>Regenerate Roadmap</span>
            </button>
          </div>
        </div>

        {/* Clean Progress Track */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-600">
            <span>Overall Roadmap Readiness</span>
            <span className="font-mono tabular-nums font-semibold text-slate-900">
              {progressPct}%
            </span>
          </div>
          <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex items-center justify-between gap-4 pt-2 border-t border-slate-100">
          <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg gap-1">
            {(["all", "remaining", "completed"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap ${
                  filter === tab
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab === "all"
                  ? `All (${totalCount})`
                  : tab === "remaining"
                  ? `Remaining (${totalCount - completedCount})`
                  : `Completed (${completedCount})`}
              </button>
            ))}
          </div>

          <span className="hidden sm:inline text-xs text-slate-500">
            Check off milestones as you learn to adapt your weekly companion plan.
          </span>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="p-3.5 rounded-lg border border-red-200 bg-red-50 text-sm text-red-800"
          >
            {errorMessage}
          </div>
        )}
      </div>

      {/* Phases List */}
      {phases.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
          <p className="text-sm font-medium text-slate-800">
            Your roadmap hasn’t been generated yet.
          </p>
          <button
            type="button"
            disabled={isGenerating}
            onClick={onRegenerateRoadmap}
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
          >
            Generate 4-Phase Roadmap
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {phases.map((phase) => {
            const visibleMilestones = phase.milestones.filter((m) => {
              if (filter === "remaining") return !m.completed;
              if (filter === "completed") return m.completed;
              return true;
            });

            const phaseDone = phase.milestones.filter((m) => m.completed).length;

            return (
              <section
                key={phase.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden"
              >
                <div className="px-6 py-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
                      <span className="font-semibold text-blue-700">
                        Phase {String(phase.phaseNumber).padStart(2, "0")}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{phase.timeframe}</span>
                    </div>
                    <h2 className="text-lg font-bold text-slate-900">
                      {phase.title}
                    </h2>
                    <p className="text-sm text-slate-600 mt-0.5">{phase.goal}</p>
                  </div>

                  <div className="text-xs font-mono tabular-nums text-slate-600 shrink-0">
                    {phaseDone} / {phase.milestones.length} done
                  </div>
                </div>

                {visibleMilestones.length === 0 ? (
                  <div className="px-6 py-5 text-xs text-slate-500">
                    No milestones match the "{filter}" filter in this phase.
                  </div>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {visibleMilestones.map((milestone) => (
                      <li key={milestone.id}>
                        <button
                          type="button"
                          onClick={() => onToggleMilestone(phase.id, milestone.id)}
                          className="w-full text-left px-6 py-4 flex items-start gap-4 hover:bg-slate-50/80 transition-colors min-h-[44px]"
                        >
                          <span className="mt-0.5 shrink-0">
                            {milestone.completed ? (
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

                          <div className="flex-1 min-w-0">
                            <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
                              <span
                                className={`text-sm font-medium ${
                                  milestone.completed
                                    ? "line-through text-slate-400"
                                    : "text-slate-900"
                                }`}
                              >
                                {milestone.title}
                              </span>
                              <span className="text-xs font-mono tabular-nums text-slate-500 shrink-0">
                                {milestone.estimatedHours} hrs
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-1 text-xs text-slate-500">
                              <span className="font-medium text-slate-700">
                                {TYPE_LABELS[milestone.type] ?? milestone.type}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{milestone.resourceName}</span>
                              <span aria-hidden="true">·</span>
                              <span>{milestone.resourcePlatform}</span>
                              {milestone.completed && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="text-emerald-700 font-medium">
                                    Completed
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};
