import React, { useState } from "react";
import {
  Bookmark,
  Check,
  ExternalLink,
  FolderGit2,
  Loader2,
  Plus,
  RefreshCw,
} from "lucide-react";
import type {
  CareerOption,
  OpportunityItem,
  ProjectIdea,
} from "../types/career";

interface BuildApplyViewProps {
  lockedCareer: CareerOption | null;
  projects: ProjectIdea[];
  opportunities: OpportunityItem[];
  onUpdateProjectStatus: (
    projectId: string,
    status: ProjectIdea["status"],
    repoUrl?: string
  ) => void;
  onUpdateOpportunityStatus: (
    oppId: string,
    status: OpportunityItem["status"]
  ) => void;
  onAddPrepTaskToWeek: (title: string, linkedTo: string, category: "Build" | "Apply") => void;
  onRefreshWithAI: () => Promise<void>;
  onGoToDiscover: () => void;
  isRefreshing: boolean;
  errorMessage: string | null;
}

export const BuildApplyView: React.FC<BuildApplyViewProps> = ({
  lockedCareer,
  projects,
  opportunities,
  onUpdateProjectStatus,
  onUpdateOpportunityStatus,
  onAddPrepTaskToWeek,
  onRefreshWithAI,
  onGoToDiscover,
  isRefreshing,
  errorMessage,
}) => {
  const [oppFilter, setOppFilter] = useState<"all" | "tracked">("all");
  const [repoDrafts, setRepoDrafts] = useState<Record<string, string>>({});
  const [addedFeedback, setAddedFeedback] = useState<Record<string, boolean>>({});

  if (!lockedCareer) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-4">
        <h2 className="text-xl font-bold text-slate-900">
          Lock a career goal to unlock tailored projects & opportunities
        </h2>
        <p className="text-sm text-slate-600 max-w-lg mx-auto">
          Disha matches project blueprints, hackathons, scholarships, and internships specifically to your academic stage and current skill level.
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

  const visibleOpportunities =
    oppFilter === "tracked"
      ? opportunities.filter((o) => o.status !== "recommended")
      : opportunities;

  const triggerAddTask = (id: string, title: string, linkedTo: string, category: "Build" | "Apply") => {
    onAddPrepTaskToWeek(title, linkedTo, category);
    setAddedFeedback((prev) => ({ ...prev, [id]: true }));
    setTimeout(() => {
      setAddedFeedback((prev) => ({ ...prev, [id]: false }));
    }, 2200);
  };

  return (
    <div className="space-y-10">
      {/* Top Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-blue-700 mb-1">
            03. Build Portfolio & Discover Opportunities
          </p>
          <h1 className="text-2xl font-bold text-slate-900">
            Turn learning into proof-of-work and real applications
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Matched to {lockedCareer.title} ·{" "}
            <span className="font-mono tabular-nums">{projects.length}</span> projects ·{" "}
            <span className="font-mono tabular-nums">{opportunities.length}</span> curated opportunities
          </p>
        </div>

        <button
          type="button"
          disabled={isRefreshing}
          onClick={onRefreshWithAI}
          className="px-4 py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto"
        >
          {isRefreshing ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
          )}
          <span>Refresh Projects & Opportunities with AI</span>
        </button>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="p-3.5 rounded-lg border border-red-200 bg-red-50 text-sm text-red-800"
        >
          {errorMessage}
        </div>
      )}

      {/* Section A: Guided Project Studio */}
      <section aria-label="Guided project studio" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
          <h2 className="text-xl font-bold text-slate-900">
            Guided Project Studio
          </h2>
          <span className="text-xs text-slate-500">
            Build tangible artifacts for GitHub & college/internship reviews
          </span>
        </div>

        {projects.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
            <p className="text-sm text-slate-700 font-medium">
              No projects generated yet.
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Click Refresh Projects & Opportunities with AI above to generate starter and portfolio builds.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {projects.map((project) => {
              const repoValue = repoDrafts[project.id] ?? project.repoUrl ?? "";
              const taskAdded = addedFeedback[project.id];

              return (
                <article
                  key={project.id}
                  className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="font-medium text-blue-700">
                        {project.difficulty}
                      </span>
                      <span
                        className={
                          project.status === "shipped"
                            ? "text-emerald-700 font-semibold"
                            : project.status === "in-progress"
                            ? "text-amber-700 font-semibold"
                            : "text-slate-500"
                        }
                      >
                        {project.status === "shipped"
                          ? "Shipped"
                          : project.status === "in-progress"
                          ? "In Progress"
                          : "Suggested"}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900 leading-snug">
                      {project.title}
                    </h3>

                    <p className="text-sm text-slate-600 leading-relaxed">
                      {project.summary}
                    </p>

                    <div className="text-xs text-slate-500">
                      <span className="font-semibold text-slate-700">Skills: </span>
                      {project.skillsPracticed.join(" · ")}
                    </div>

                    <div className="pt-3 border-t border-slate-100">
                      <span className="block text-xs font-semibold text-slate-800 mb-1.5">
                        Deliverables
                      </span>
                      <ul className="space-y-1.5 text-xs text-slate-600">
                        {project.deliverables.map((d, idx) => (
                          <li key={idx} className="leading-relaxed">
                            · {d}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="space-y-3 pt-4 border-t border-slate-100">
                    {/* Status Segmented Control */}
                    <div className="grid grid-cols-3 p-1 bg-slate-100 rounded-lg gap-1">
                      {(["suggested", "in-progress", "shipped"] as const).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() =>
                            onUpdateProjectStatus(project.id, st, repoValue)
                          }
                          className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                            project.status === st
                              ? "bg-white text-slate-900 shadow-xs"
                              : "text-slate-600 hover:text-slate-900"
                          }`}
                        >
                          {st === "suggested"
                            ? "Planned"
                            : st === "in-progress"
                            ? "Building"
                            : "Shipped"}
                        </button>
                      ))}
                    </div>

                    {/* GitHub / Demo Link Input */}
                    <div className="flex items-center gap-2">
                      <div className="relative flex-1">
                        <FolderGit2
                          className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2"
                          aria-hidden="true"
                        />
                        <input
                          type="url"
                          value={repoValue}
                          onChange={(e) =>
                            setRepoDrafts((prev) => ({
                              ...prev,
                              [project.id]: e.target.value,
                            }))
                          }
                          onBlur={() =>
                            onUpdateProjectStatus(
                              project.id,
                              project.status,
                              repoValue
                            )
                          }
                          placeholder="Paste GitHub or live demo URL"
                          aria-label={`GitHub or demo URL for ${project.title}`}
                          className="w-full h-9 pl-8 pr-2.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-blue-600"
                        />
                      </div>
                      {repoValue && repoValue.startsWith("http") && (
                        <a
                          href={repoValue}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="Open project link"
                          className="h-9 w-9 inline-flex items-center justify-center border border-slate-200 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-50 shrink-0"
                        >
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        triggerAddTask(
                          project.id,
                          `Build deliverable 1 for ${project.title}`,
                          project.title,
                          "Build"
                        )
                      }
                      className="w-full py-2 px-3 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                    >
                      {taskAdded ? (
                        <>
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Added to This Week's Plan</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Add Next Build Step to Week</span>
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Section B: Opportunity Radar */}
      <section aria-label="Opportunity radar" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Hackathons, Scholarships & Internships
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Eligibility & skill-gap analysis checked against your current roadmap progress
            </p>
          </div>

          <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg gap-1 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setOppFilter("all")}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                oppFilter === "all"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              All ({opportunities.length})
            </button>
            <button
              type="button"
              onClick={() => setOppFilter("tracked")}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                oppFilter === "tracked"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Saved & Applied (
              {opportunities.filter((o) => o.status !== "recommended").length})
            </button>
          </div>
        </div>

        {visibleOpportunities.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
            <p className="text-sm text-slate-700 font-medium">
              No opportunities match this filter yet.
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Switch to All or save opportunities from your recommendations to track deadlines.
            </p>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
            {visibleOpportunities.map((opp) => {
              const taskAdded = addedFeedback[opp.id];
              return (
                <div
                  key={opp.id}
                  className="p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5"
                >
                  <div className="space-y-2 max-w-3xl">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                      <span className="font-semibold text-blue-700">
                        {opp.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{opp.organizer}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-slate-700">
                        {opp.deadlineLabel}
                      </span>
                      {opp.status !== "recommended" && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span
                            className={
                              opp.status === "applied"
                                ? "text-emerald-700 font-semibold"
                                : "text-amber-700 font-semibold"
                            }
                          >
                            {opp.status === "applied" ? "Applied" : "Saved"}
                          </span>
                        </>
                      )}
                    </div>

                    <h3 className="text-base font-bold text-slate-900">
                      {opp.title}
                    </h3>

                    <p className="text-sm text-slate-600">
                      {opp.eligibilitySummary}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs pt-1">
                      <span className="text-emerald-700">
                        Matched: {opp.matchedSkills.join(", ") || "Core profile fit"}
                      </span>
                      <span className="text-amber-700">
                        Next Gap: {opp.skillGap}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap lg:flex-col items-stretch sm:items-center lg:items-end gap-2 shrink-0">
                    <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg gap-1">
                      {(["recommended", "saved", "applied"] as const).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => onUpdateOpportunityStatus(opp.id, st)}
                          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                            opp.status === st
                              ? "bg-white text-slate-900 shadow-xs"
                              : "text-slate-600 hover:text-slate-900"
                          }`}
                        >
                          {st === "recommended"
                            ? "Suggested"
                            : st === "saved"
                            ? "Save"
                            : "Applied"}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        triggerAddTask(
                          opp.id,
                          `Prepare submission for ${opp.title} (${opp.skillGap})`,
                          opp.title,
                          "Apply"
                        )
                      }
                      className="px-3.5 py-2 text-xs font-medium text-slate-700 hover:text-slate-900 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                    >
                      {taskAdded ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                          <span>Added to Weekly Plan</span>
                        </>
                      ) : (
                        <>
                          <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Add Prep to Weekly Plan</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
