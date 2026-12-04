import React, { useState } from "react";
import { UserRound } from "lucide-react";
import type { EducationStage, StudentProfile } from "../types/career";

interface JourneySwitcherBarProps {
  profile: StudentProfile;
  lockedCareerTitle: string | null;
  onSelectPreset: (presetKey: "ananya" | "karthik" | "fresh") => void;
}

const STAGE_LABELS: Record<EducationStage, string> = {
  "after-class-10": "After Class 10",
  "intermediate-11-12": "Intermediate (11–12)",
  "btech-early": "B.Tech 1st–2nd Year",
  "btech-final": "B.Tech 3rd–4th Year",
};

export const JourneySwitcherBar: React.FC<JourneySwitcherBarProps> = ({
  profile,
  lockedCareerTitle,
  onSelectPreset,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const initials = profile.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <section
      aria-label="Active student profile and demo journeys"
      className="bg-white border-b border-slate-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          {profile.avatarUrl && !imgFailed ? (
            <img
              src={profile.avatarUrl}
              alt={profile.name}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-xs font-semibold text-slate-700 shrink-0">
              {initials || <UserRound className="w-4 h-4" aria-hidden="true" />}
            </div>
          )}

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="text-sm font-semibold text-slate-900 truncate">
                {profile.name}
              </span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="text-xs text-slate-600">
                {STAGE_LABELS[profile.stage]}
              </span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="text-xs font-mono tabular-nums text-slate-600">
                {profile.hoursPerWeek} hrs/wk
              </span>
            </div>
            <p className="text-xs text-slate-500 truncate mt-0.5">
              {lockedCareerTitle
                ? `Target Path: ${lockedCareerTitle}`
                : "Target Path: Undecided — Complete Discovery to lock your roadmap"}
            </p>
          </div>
        </div>

        {/* Interactive Demo Journey Switcher (Workspace Toolbar) */}
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          <span className="text-xs text-slate-500 mr-1 whitespace-nowrap">
            Switch Journey:
          </span>
          <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg gap-1">
            <button
              type="button"
              onClick={() => {
                setImgFailed(false);
                onSelectPreset("ananya");
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                profile.id === "ananya-class10"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Ananya (Class 10)
            </button>
            <button
              type="button"
              onClick={() => {
                setImgFailed(false);
                onSelectPreset("karthik");
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                profile.id === "karthik-btech2"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Karthik (B.Tech CSE)
            </button>
            <button
              type="button"
              onClick={() => {
                setImgFailed(false);
                onSelectPreset("fresh");
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                profile.id === "custom-student"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              My Profile
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
