import React, { useEffect, useRef, useState } from "react";
import { Check, Loader2, Plus, Send, X } from "lucide-react";
import type { AgentSuggestedAction, CareerOSState } from "../types/career";

interface CompanionDrawerProps {
  isOpen: boolean;
  initialPrompt: string | null;
  state: CareerOSState;
  onClose: () => void;
  onSendMessage: (message: string) => Promise<void>;
  onApplyAction: (messageId: string, action: AgentSuggestedAction) => void;
  isThinking: boolean;
  errorMessage: string | null;
}

export const CompanionDrawer: React.FC<CompanionDrawerProps> = ({
  isOpen,
  initialPrompt,
  state,
  onClose,
  onSendMessage,
  onApplyAction,
  isThinking,
  errorMessage,
}) => {
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && initialPrompt) {
      setInput(initialPrompt);
    }
  }, [isOpen, initialPrompt]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [state.agentMessages, isOpen]);

  if (!isOpen) return null;

  const completedMilestones = state.roadmapPhases
    .flatMap((p) => p.milestones)
    .filter((m) => m.completed).length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isThinking) return;
    setInput("");
    await onSendMessage(trimmed);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Personal AI Career Agent"
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/35 backdrop-blur-[1px]"
    >
      <div className="w-full max-w-lg bg-white h-full border-l border-slate-200 flex flex-col shadow-xl">
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Disha Career Companion
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Connected to {state.profile.name}’s roadmap, projects & weekly budget
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close companion drawer"
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Live State Awareness Strip */}
        <div className="px-6 py-2.5 bg-slate-50 border-b border-slate-200 text-xs text-slate-600 flex flex-wrap items-center gap-x-2 gap-y-0.5">
          <span className="font-medium text-slate-800">
            {state.lockedCareer ? state.lockedCareer.title : "Exploring Paths"}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">
            {completedMilestones} milestones done
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">
            {state.profile.hoursPerWeek} hrs/wk
          </span>
        </div>

        {/* Messages Thread */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto px-6 py-5 space-y-5"
        >
          {state.agentMessages.length === 0 ? (
            <div className="text-sm text-slate-600 space-y-3 py-4">
              <p className="font-medium text-slate-900">
                Ask anything about your stream choice, skill sequence, projects, or deadlines.
              </p>
              <p className="text-xs text-slate-500">
                When helpful, Disha suggests 1-click updates you can approve directly into your Weekly Plan or Project Studio.
              </p>
            </div>
          ) : (
            state.agentMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[90%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === "user"
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-900"
                  }`}
                >
                  {msg.content}
                </div>

                {/* Approve-and-Apply Actions */}
                {msg.role === "assistant" &&
                  msg.suggestedActions &&
                  msg.suggestedActions.length > 0 && (
                    <div className="mt-2.5 space-y-2 w-full max-w-[90%]">
                      {msg.suggestedActions.map((action) => (
                        <div
                          key={action.id}
                          className="p-3 bg-white border border-slate-200 rounded-lg flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-slate-900 truncate">
                              {action.label}
                            </div>
                            <div className="text-xs text-slate-500 truncate">
                              {action.payload.title}
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={action.applied}
                            onClick={() => onApplyAction(msg.id, action)}
                            className={`px-3 py-1.5 text-xs font-semibold rounded-md inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors ${
                              action.applied
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-blue-600 text-white hover:bg-blue-700"
                            }`}
                          >
                            {action.applied ? (
                              <>
                                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Added</span>
                              </>
                            ) : (
                              <>
                                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Approve & Add</span>
                              </>
                            )}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
              </div>
            ))
          )}

          {isThinking && (
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" aria-hidden="true" />
              <span>Checking your roadmap & planning next move...</span>
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="p-3 rounded-lg border border-red-200 bg-red-50 text-xs text-red-800"
            >
              {errorMessage}
            </div>
          )}
        </div>

        {/* Input Form */}
        <form
          onSubmit={handleSubmit}
          className="p-4 border-t border-slate-200 bg-white flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Disha what to do next..."
            aria-label="Message your career companion"
            className="flex-1 h-10 px-3.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600"
          />
          <button
            type="submit"
            disabled={!input.trim() || isThinking}
            aria-label="Send message"
            className="h-10 px-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg inline-flex items-center justify-center transition-colors shrink-0"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
          </button>
        </form>
      </div>
    </div>
  );
};
