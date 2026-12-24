"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  HelpCircle,
  KeyRound,
  ShieldAlert,
  Sparkles,
  XCircle,
} from "lucide-react";
import type { EncounterQuestion, PlayerProgress } from "@/types/campaign";
import { LOCATION_META } from "@/lib/storage";

interface EncounterModalProps {
  encounters: EncounterQuestion[];
  initialEncounterId?: string;
  progress: PlayerProgress;
  onClose: () => void;
  onRecordAnswer: (encounter: EncounterQuestion, correct: boolean) => void;
}

export default function EncounterModal({
  encounters,
  initialEncounterId,
  progress,
  onClose,
  onRecordAnswer,
}: EncounterModalProps) {
  const startIdx = Math.max(
    0,
    initialEncounterId
      ? encounters.findIndex((e) => e.id === initialEncounterId)
      : encounters.findIndex((e) => !progress.solvedEncounters[e.id]?.correct)
  );
  const [idx, setIdx] = useState(startIdx);
  const [selectedSingle, setSelectedSingle] = useState<number | null>(null);
  const [selectedBool, setSelectedBool] = useState<boolean | null>(null);
  const [selectedMulti, setSelectedMulti] = useState<number[]>([]);
  const [codeInput, setCodeInput] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [showClues, setShowClues] = useState(false);
  const [feedback, setFeedback] = useState<{
    submitted: boolean;
    correct: boolean;
  } | null>(null);

  const enc = encounters[idx] ?? encounters[0];
  if (!enc) return null;

  const alreadySolved = progress.solvedEncounters[enc.id]?.correct;

  const resetLocalState = (nextIndex: number) => {
    setIdx(nextIndex);
    setSelectedSingle(null);
    setSelectedBool(null);
    setSelectedMulti([]);
    setCodeInput("");
    setShowHint(false);
    setFeedback(null);
  };

  const toggleMulti = (i: number) => {
    setSelectedMulti((prev) =>
      prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]
    );
  };

  const handleSubmit = () => {
    let correct = false;
    if (enc.type === "inference") {
      if (selectedSingle === null) return;
      correct = selectedSingle === enc.correctIndex;
    } else if (enc.type === "true_false") {
      if (selectedBool === null) return;
      correct = selectedBool === enc.correctBoolean;
    } else if (enc.type === "multi_select") {
      if (selectedMulti.length === 0) return;
      const expected = [...(enc.correctIndices ?? [])].sort((a, b) => a - b);
      const actual = [...selectedMulti].sort((a, b) => a - b);
      correct =
        expected.length === actual.length &&
        expected.every((val, i) => val === actual[i]);
    } else if (enc.type === "deduction_code") {
      const normalized = codeInput.trim().toLowerCase();
      if (!normalized) return;
      correct = (enc.acceptedAnswers ?? []).some(
        (ans) => ans.trim().toLowerCase() === normalized
      );
    }

    setFeedback({ submitted: true, correct });
    onRecordAnswer(enc, correct);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      {/* Sticky Full-Page Encounter Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--surface-paper-warm)] shadow-xs">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-md bg-[var(--ink-primary)] px-3.5 py-1.5 text-xs font-bold text-[var(--surface-paper)] hover:bg-[var(--accent-green)]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to 3D Campus
          </button>
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
            <ShieldAlert className="h-3.5 w-3.5 text-[var(--accent-terracotta)]" />
            <span>{LOCATION_META[enc.locationId].shortName}</span>
            <span>·</span>
            <span>{enc.questType === "boss" ? "BOARDROOM BOSS" : enc.questType === "side" ? "SIDE QUEST" : "MAIN QUEST"}</span>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col p-4 sm:p-6">
        <div className="flex flex-1 flex-col overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--surface-paper)] shadow-md">
          {/* Challenge Title Strip */}
          <div className="border-b border-[var(--border-hairline)] bg-[var(--surface-paper-warm)]/60 px-5 py-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
              {LOCATION_META[enc.locationId].name} · {enc.difficulty}
            </div>
            <h1 className="mt-0.5 font-serif text-xl sm:text-2xl font-semibold">
              {enc.title}
            </h1>
          </div>

        {/* Encounter Selector Strip if multiple encounters at this location */}
        {encounters.length > 1 && (
          <div className="flex items-center gap-1.5 overflow-x-auto border-b border-[var(--border-hairline)] bg-[var(--surface-paper-warm)]/40 px-5 py-2">
            {encounters.map((item, i) => {
              const solved = progress.solvedEncounters[item.id]?.correct;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => resetLocalState(i)}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 text-xs font-bold transition ${
                    i === idx
                      ? "border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--surface-paper)]"
                      : "border-[var(--border-strong)] bg-[var(--surface-paper)] text-[var(--ink-secondary)]"
                  }`}
                >
                  <span>#{i + 1}</span>
                  {solved && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />}
                </button>
              );
            })}
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded bg-[var(--surface-teal)] px-2.5 py-0.5 font-bold text-[var(--accent-green)]">
              {enc.conceptTag}
            </span>
            <span className="rounded bg-amber-500/15 px-2.5 py-0.5 font-bold text-amber-800">
              +{enc.xpReward} XP · +{enc.reputationReward} Rep
            </span>
            {alreadySolved && (
              <span className="inline-flex items-center gap-1 rounded bg-emerald-700 px-2.5 py-0.5 font-bold text-white">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Verified Solved
              </span>
            )}
          </div>

          <p className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-paper-warm)]/60 p-4 text-sm sm:text-[15px] leading-relaxed">
            {enc.scenario}
          </p>

          {/* Answer Input by Type */}
          <div className="mt-5 space-y-2.5">
            {enc.type === "inference" &&
              (enc.options ?? []).map((opt, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSelectedSingle(i)}
                  className={`flex w-full items-start gap-3 rounded-lg border p-3.5 text-left text-sm transition ${
                    selectedSingle === i
                      ? "border-[var(--accent-green)] bg-[var(--surface-teal)] font-semibold"
                      : "border-[var(--border-hairline)] bg-[var(--surface-paper)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[var(--border-strong)] font-mono text-xs font-bold">
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span>{opt}</span>
                </button>
              ))}

            {enc.type === "true_false" && (
              <div className="grid grid-cols-2 gap-3">
                {[true, false].map((val) => (
                  <button
                    key={String(val)}
                    type="button"
                    onClick={() => setSelectedBool(val)}
                    className={`rounded-lg border p-4 text-center text-base font-bold transition ${
                      selectedBool === val
                        ? "border-[var(--accent-green)] bg-[var(--surface-teal)] text-[var(--accent-green)]"
                        : "border-[var(--border-hairline)] bg-[var(--surface-paper)] hover:border-[var(--border-strong)]"
                    }`}
                  >
                    {val ? "TRUE" : "FALSE"}
                  </button>
                ))}
              </div>
            )}

            {enc.type === "multi_select" && (
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                  Select ALL correct answers:
                </div>
                {(enc.options ?? []).map((opt, i) => {
                  const checked = selectedMulti.includes(i);
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => toggleMulti(i)}
                      className={`flex w-full items-start gap-3 rounded-lg border p-3.5 text-left text-sm transition ${
                        checked
                          ? "border-[var(--accent-green)] bg-[var(--surface-teal)] font-semibold"
                          : "border-[var(--border-hairline)] bg-[var(--surface-paper)] hover:border-[var(--border-strong)]"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border text-xs font-bold ${
                          checked
                            ? "border-[var(--accent-green)] bg-[var(--accent-green)] text-white"
                            : "border-[var(--border-strong)]"
                        }`}
                      >
                        {checked ? "✓" : ""}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {enc.type === "deduction_code" && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                  Enter your deduced value:
                </label>
                <input
                  type="text"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  placeholder={enc.inputPlaceholder || "Type exact number or code..."}
                  className="mt-1.5 w-full rounded-lg border border-[var(--border-strong)] bg-white px-4 py-3 font-mono text-base text-[#14261f] focus:border-[var(--accent-green)] focus:outline-none"
                />
              </div>
            )}
          </div>

          {/* Hint & Quick Clue Reference Toggles */}
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setShowHint((h) => !h)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
            >
              <HelpCircle className="h-4 w-4" />
              {showHint ? "Hide Investigator Hint" : "Need a Hint?"}
            </button>
            <button
              type="button"
              onClick={() => setShowClues((c) => !c)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-green)] hover:underline"
            >
              <KeyRound className="h-4 w-4" />
              {showClues
                ? "Hide Discovered Clues"
                : `Reference Clues (${progress.discoveredClues.length})`}
            </button>
          </div>
          {showHint && (
            <div className="mt-2 rounded-md border border-amber-500/30 bg-amber-500/10 p-3 text-xs sm:text-sm">
              <strong>Hint:</strong> {enc.hint}
            </div>
          )}
          {showClues && (
            <div className="mt-2 max-h-40 space-y-1.5 overflow-y-auto rounded-md border border-[var(--border-hairline)] bg-[var(--surface-paper-warm)] p-3 text-xs">
              {progress.discoveredClues.length === 0 ? (
                <div className="text-[var(--ink-muted)]">
                  No clues logged yet. Mark Case Folder exhibits, Terminal logs, or Gossip conversations as understood to log clues here!
                </div>
              ) : (
                progress.discoveredClues.map((c) => (
                  <div key={c.id}>
                    <strong className="text-[var(--accent-green)]">{c.title}:</strong>{" "}
                    {c.detail}
                  </div>
                ))
              )}
            </div>
          )}

          {/* Feedback & Teaching Explanation */}
          {(feedback?.submitted || alreadySolved) && (
            <div
              className={`mt-5 rounded-lg border p-4 text-sm ${
                feedback?.correct || (alreadySolved && !feedback)
                  ? "border-emerald-700/40 bg-emerald-50 text-emerald-950"
                  : "border-rose-700/40 bg-rose-50 text-rose-950"
              }`}
            >
              <div className="flex items-center gap-2 font-bold">
                {feedback?.correct || (alreadySolved && !feedback) ? (
                  <>
                    <Sparkles className="h-4 w-4 text-emerald-700" />
                    <span>Deduction Verified! (+{enc.xpReward} XP)</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4 text-rose-700" />
                    <span>Not quite — check the evidence and try again!</span>
                  </>
                )}
              </div>
              {(feedback?.correct || alreadySolved) && (
                <p className="mt-2 leading-relaxed">{enc.explanation}</p>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-[var(--border-hairline)] bg-[var(--surface-paper-warm)] px-5 py-3">
          <button
            type="button"
            onClick={handleSubmit}
            className="rounded-md bg-[var(--ink-primary)] px-5 py-2.5 text-xs sm:text-sm font-bold text-[var(--surface-paper)] hover:bg-[var(--accent-green)]"
          >
            Submit Deduction
          </button>

          {idx < encounters.length - 1 ? (
            <button
              type="button"
              onClick={() => resetLocalState(idx + 1)}
              className="rounded-md border border-[var(--border-strong)] px-4 py-2 text-xs font-bold hover:bg-black/5"
            >
              Next Challenge →
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-[var(--border-strong)] px-4 py-2 text-xs font-bold hover:bg-black/5"
            >
              Return to 3D Campus
            </button>
          )}
        </div>
        </div>
      </main>
    </div>
  );
}
