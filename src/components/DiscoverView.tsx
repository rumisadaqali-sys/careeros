import React, { useState } from "react";
import { ArrowRight, Check, Compass, Loader2 } from "lucide-react";
import type { CareerOption, EducationStage, StudentProfile } from "../types/career";

interface DiscoverViewProps {
  profile: StudentProfile;
  discoveredOptions: CareerOption[];
  lockedCareer: CareerOption | null;
  onUpdateProfile: (next: StudentProfile) => void;
  onDiscoverPaths: (
    profile: StudentProfile,
    quiz: { favoriteSubject: string; curiosityPrompt: string; examComfort: string }
  ) => Promise<void>;
  onLockCareer: (option: CareerOption) => Promise<void>;
  isDiscovering: boolean;
  isLocking: boolean;
  errorMessage: string | null;
}

const INTEREST_CHOICES = [
  "Software & Coding",
  "Visual Design",
  "Mathematics",
  "Biology & Health",
  "Robotics & Hardware",
  "Business & Finance",
  "Data & AI",
  "Teaching & Communication",
  "Writing & Media",
  "Electronics & IoT",
];

const WORK_STYLES: { id: StudentProfile["workStyle"]; label: string; hint: string }[] = [
  { id: "hands-on-builder", label: "Hands-on Builder", hint: "Learn by building apps, circuits, or prototypes" },
  { id: "creative-designer", label: "Creative Designer", hint: "Enjoy sketching, interfaces, and user experience" },
  { id: "analytical-researcher", label: "Analytical Thinker", hint: "Enjoy solving math, science, and data puzzles" },
  { id: "people-leader", label: "People & Strategy", hint: "Enjoy coordinating teams, pitching, and planning" },
];

export const DiscoverView: React.FC<DiscoverViewProps> = ({
  profile,
  discoveredOptions,
  lockedCareer,
  onUpdateProfile,
  onDiscoverPaths,
  onLockCareer,
  isDiscovering,
  isLocking,
  errorMessage,
}) => {
  const [favoriteSubject, setFavoriteSubject] = useState(
    profile.stage === "after-class-10"
      ? "Mathematics & Art/Computer Applications"
      : "Web Development & Problem Solving"
  );
  const [curiosityPrompt, setCuriosityPrompt] = useState(
    profile.confidenceNote ||
      "I want a realistic path where my everyday interests turn into real skills and opportunities."
  );
  const [examComfort, setExamComfort] = useState("Balanced — open to 1–2 targeted entrance exams plus portfolio");
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [lockingId, setLockingId] = useState<string | null>(null);

  const toggleInterest = (interest: string) => {
    const exists = profile.interests.includes(interest);
    const nextInterests = exists
      ? profile.interests.filter((i) => i !== interest)
      : [...profile.interests, interest].slice(0, 6);
    onUpdateProfile({ ...profile, interests: nextInterests });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onDiscoverPaths(profile, {
      favoriteSubject,
      curiosityPrompt,
      examComfort,
    });
  };

  const handleLock = async (option: CareerOption) => {
    setLockingId(option.id);
    try {
      await onLockCareer(option);
    } finally {
      setLockingId(null);
    }
  };

  return (
    <div className="space-y-10">
      {/* Split Hero Banner — 2-column stretch alignment */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-center">
          <p className="text-xs font-medium text-blue-700 mb-2">
            01. Career Discovery & Stream Clarity
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 max-w-xl [text-wrap:balance]">
            Turn uncertainty after Class 10 or in college into one clear direction.
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-3 max-w-xl leading-relaxed">
            Tell Disha where you are right now, how many hours a week you can realistically commit, and what genuinely keeps you curious. You will receive 3 distinct pathways with exact streams, entrance routes, and starter actions.
          </p>
        </div>

        <div className="lg:col-span-5 relative min-h-[220px] bg-slate-100">
          {!heroImgFailed ? (
            <img
              src="/src/assets/images/career_compass_hero_1796376506171.jpg"
              alt="Student study desk with architectural notebook, compass, and wireframe diagrams"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="w-full h-full lg:h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-slate-100 text-slate-500">
              <Compass className="w-10 h-10 text-blue-600 mb-2" aria-hidden="true" />
              <span className="text-sm font-medium text-slate-700">
                Career Discovery Compass
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Assessment Form & Live Profile */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-8"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-5 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Your Current Context & Aptitude Signals
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Update any detail below and run AI Career Discovery whenever your goals evolve.
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-500">
            Time Budget: {profile.hoursPerWeek} hrs/week
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          <div>
            <label htmlFor="student-name" className="block text-xs font-medium text-slate-700 mb-1.5">
              Your Name
            </label>
            <input
              id="student-name"
              type="text"
              required
              value={profile.name}
              onChange={(e) => onUpdateProfile({ ...profile, name: e.target.value })}
              placeholder="e.g., Ananya Rao"
              className="w-full h-10 px-3 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label htmlFor="student-stage" className="block text-xs font-medium text-slate-700 mb-1.5">
              Current Stage
            </label>
            <select
              id="student-stage"
              value={profile.stage}
              onChange={(e) =>
                onUpdateProfile({
                  ...profile,
                  stage: e.target.value as EducationStage,
                })
              }
              className="w-full h-10 px-3 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-600"
            >
              <option value="after-class-10">Just Completed Class 10</option>
              <option value="intermediate-11-12">Intermediate / Class 11–12</option>
              <option value="btech-early">B.Tech / Degree (1st–2nd Year)</option>
              <option value="btech-final">B.Tech / Degree (3rd–4th Year)</option>
            </select>
          </div>

          <div>
            <label htmlFor="student-stream" className="block text-xs font-medium text-slate-700 mb-1.5">
              Stream or Branch
            </label>
            <input
              id="student-stream"
              type="text"
              value={profile.currentStreamOrBranch}
              onChange={(e) =>
                onUpdateProfile({ ...profile, currentStreamOrBranch: e.target.value })
              }
              placeholder="e.g., Choosing MPC vs BiPC, or B.Tech CSE"
              className="w-full h-10 px-3 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label htmlFor="student-city" className="block text-xs font-medium text-slate-700 mb-1.5">
              City / Region
            </label>
            <input
              id="student-city"
              type="text"
              value={profile.city}
              onChange={(e) => onUpdateProfile({ ...profile, city: e.target.value })}
              placeholder="e.g., Hyderabad"
              className="w-full h-10 px-3 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>

        {/* Hours slider + Work Style */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="weekly-hours" className="text-xs font-medium text-slate-700">
                  Realistic Weekly Career Prep Time
                </label>
                <span className="text-xs font-mono tabular-nums font-semibold text-blue-700">
                  {profile.hoursPerWeek} hrs / week
                </span>
              </div>
              <input
                id="weekly-hours"
                type="range"
                min={3}
                max={25}
                step={1}
                value={profile.hoursPerWeek}
                onChange={(e) =>
                  onUpdateProfile({
                    ...profile,
                    hoursPerWeek: Number(e.target.value),
                  })
                }
                className="w-full accent-blue-600 cursor-pointer"
              />
              <div className="flex justify-between text-xs text-slate-400 font-mono tabular-nums mt-1">
                <span>3 hrs (Busy exams)</span>
                <span>12 hrs</span>
                <span>25 hrs (Intensive)</span>
              </div>
            </div>

            <div>
              <label htmlFor="fav-subjects" className="block text-xs font-medium text-slate-700 mb-1.5">
                Subjects or Activities You Naturally Enjoy
              </label>
              <input
                id="fav-subjects"
                type="text"
                value={favoriteSubject}
                onChange={(e) => setFavoriteSubject(e.target.value)}
                placeholder="e.g., Geometry, coding small games, sketching interfaces"
                className="w-full h-10 px-3 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label htmlFor="exam-comfort" className="block text-xs font-medium text-slate-700 mb-1.5">
                Entrance Exam & Route Preference
              </label>
              <select
                id="exam-comfort"
                value={examComfort}
                onChange={(e) => setExamComfort(e.target.value)}
                className="w-full h-10 px-3 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-600"
              >
                <option value="Balanced — open to 1–2 targeted entrance exams plus portfolio">
                  Balanced — 1–2 targeted exams plus skill portfolio
                </option>
                <option value="Competitive exam focused (JEE, EAMCET, NEET, GATE)">
                  Competitive exam focused (JEE / EAMCET / GATE)
                </option>
                <option value="Skill & portfolio first (Hackathons, Design tests, Internships)">
                  Skill & portfolio first (Projects, Hackathons, Internships)
                </option>
              </select>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <div>
              <span className="block text-xs font-medium text-slate-700 mb-2">
                Select Up to 6 Interests
              </span>
              <div className="flex flex-wrap gap-2">
                {INTEREST_CHOICES.map((interest) => {
                  const selected = profile.interests.includes(interest);
                  return (
                    <button
                      key={interest}
                      type="button"
                      onClick={() => toggleInterest(interest)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                        selected
                          ? "bg-blue-600 text-white border-blue-600"
                          : "bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      {interest}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-700 mb-2">
                How Do You Prefer Working?
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {WORK_STYLES.map((style) => {
                  const active = profile.workStyle === style.id;
                  return (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() =>
                        onUpdateProfile({ ...profile, workStyle: style.id })
                      }
                      className={`text-left p-3 rounded-lg border transition-colors ${
                        active
                          ? "border-blue-600 bg-blue-50/60 text-slate-900"
                          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      <div className="text-xs font-semibold">{style.label}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{style.hint}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
          <div>
            <label htmlFor="curiosity-prompt" className="block text-xs font-medium text-slate-700 mb-1.5">
              What problem excites you or feels confusing right now?
            </label>
            <textarea
              id="curiosity-prompt"
              rows={2}
              value={curiosityPrompt}
              onChange={(e) => setCuriosityPrompt(e.target.value)}
              placeholder="e.g., I love drawing and math, unsure if I should pick MPC or Design..."
              className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label htmlFor="constraint-input" className="block text-xs font-medium text-slate-700 mb-1.5">
              Real-Life Constraints (Family expectations, budget, college schedule)
            </label>
            <textarea
              id="constraint-input"
              rows={2}
              value={profile.primaryConstraint}
              onChange={(e) =>
                onUpdateProfile({ ...profile, primaryConstraint: e.target.value })
              }
              placeholder="e.g., Needs low-cost free resources, parents want a safe engineering backup"
              className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-600"
            />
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

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2 border-t border-slate-100">
          <p className="text-xs text-slate-500">
            Powered by Gemini AI — generates 3 distinct paths tailored to your stage and constraints.
          </p>
          <button
            type="submit"
            disabled={isDiscovering}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {isDiscovering ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Analyzing Your Profile...</span>
              </>
            ) : (
              <>
                <span>Analyze & Recommend Paths</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </form>

      {/* Recommended Career Options */}
      <section aria-label="Recommended career paths" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
          <h2 className="text-xl font-bold text-slate-900">
            02. Recommended Career & Study Paths
          </h2>
          <span className="text-xs text-slate-500">
            {discoveredOptions.length > 0
              ? `${discoveredOptions.length} paths generated · Lock one to build your roadmap`
              : "Run Career Discovery above to see personalized pathways"}
          </span>
        </div>

        {discoveredOptions.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
            <p className="text-sm font-medium text-slate-800">
              No career options generated for this profile yet.
            </p>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
              Fill out your current stage and interests above, then click Analyze & Recommend Paths to receive tailored stream and career recommendations.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {discoveredOptions.map((option) => {
              const isLocked = lockedCareer?.id === option.id;
              const isCurrentlyLocking = isLocking && lockingId === option.id;

              return (
                <article
                  key={option.id}
                  className={`bg-white rounded-xl p-6 flex flex-col justify-between border transition-colors ${
                    isLocked ? "border-blue-600 ring-1 ring-blue-600/20" : "border-slate-200"
                  }`}
                >
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-1.5">
                        <span className="font-medium text-blue-700">{option.trackLabel}</span>
                        {isLocked && (
                          <span className="font-semibold text-emerald-700">
                            Active Target
                          </span>
                        )}
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 leading-snug">
                        {option.title}
                      </h3>
                    </div>

                    <p className="text-sm text-slate-600 leading-relaxed">
                      {option.fitSummary}
                    </p>

                    <div className="pt-3 border-t border-slate-100 space-y-2.5 text-xs">
                      <div>
                        <span className="font-semibold text-slate-800 block mb-1">
                          Streams & Degrees
                        </span>
                        <ul className="space-y-1 text-slate-600">
                          {option.streamsAndDegrees.map((item, idx) => (
                            <li key={idx}>· {item}</li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <span className="font-semibold text-slate-800 block mb-1">
                          Entry Routes / Exams
                        </span>
                        <p className="text-slate-600">
                          {option.entranceOrEntryRoutes.join(" · ")}
                        </p>
                      </div>

                      <div>
                        <span className="font-semibold text-slate-800 block mb-1">
                          Core Skills to Build
                        </span>
                        <p className="text-slate-600">
                          {option.coreSkills.join(" · ")}
                        </p>
                      </div>

                      <div>
                        <span className="font-semibold text-slate-800 block mb-1">
                          First Week Action
                        </span>
                        <p className="text-slate-700">{option.firstWeekAction}</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-5 mt-5 border-t border-slate-100">
                    <p className="text-xs text-slate-500 mb-3">
                      Outcome: {option.realisticOutcome}
                    </p>
                    <button
                      type="button"
                      disabled={isLocking}
                      onClick={() => handleLock(option)}
                      className={`w-full py-2.5 px-4 text-xs font-semibold rounded-lg inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
                        isLocked
                          ? "bg-slate-900 text-white hover:bg-slate-800"
                          : "bg-blue-600 text-white hover:bg-blue-700"
                      }`}
                    >
                      {isCurrentlyLocking ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                          <span>Building Roadmap & Plan...</span>
                        </>
                      ) : isLocked ? (
                        <>
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Locked — Rebuild Roadmap</span>
                        </>
                      ) : (
                        <>
                          <span>Lock Path & Build Roadmap</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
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
    </div>
  );
};
