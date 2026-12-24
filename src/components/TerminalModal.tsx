"use client";

import React, { useState } from "react";
import { ArrowLeft, CheckCircle2, Circle, KeyRound, Terminal } from "lucide-react";
import type { CampaignJSON, CampusLocationId, PlayerProgress } from "@/types/campaign";
import { LOCATION_META } from "@/lib/storage";

interface TerminalModalProps {
  campaign: CampaignJSON;
  progress: PlayerProgress;
  currentLocation: CampusLocationId;
  onClose: () => void;
  onInspectTerminal: (termId: string) => void;
}

export default function TerminalModal({
  campaign,
  progress,
  currentLocation,
  onClose,
  onInspectTerminal,
}: TerminalModalProps) {
  const entries = campaign.terminalEntries;
  const initialIdx = Math.max(
    0,
    entries.findIndex((t) => t.locationId === currentLocation)
  );
  const [selectedIdx, setSelectedIdx] = useState(initialIdx);
  const active = entries[selectedIdx] ?? entries[0];
  const isInspected = active ? progress.inspectedTerminals.includes(active.id) : false;

  return (
    <div className="min-h-screen flex flex-col bg-[#080f15] text-slate-100">
      {/* Sticky Full-Page Terminal Header */}
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-[#0f1a24] shadow-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/40 bg-emerald-950/60 px-3.5 py-1.5 text-xs font-bold text-emerald-200 hover:bg-emerald-800 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to 3D Campus
            </button>
            <div className="hidden sm:flex items-center gap-2">
              <Terminal className="h-4 w-4 text-emerald-400" />
              <span className="font-mono text-xs font-bold uppercase tracking-widest text-emerald-400">
                HELIOS_OS // FORENSICS & TELEMETRY
              </span>
            </div>
          </div>
          <div className="text-[11px] font-mono text-slate-400">
            {LOCATION_META[currentLocation].shortName} · {progress.inspectedTerminals.length}/{entries.length} Verified
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col p-3 sm:p-6">
        <div className="flex flex-1 flex-col overflow-hidden rounded-xl border border-emerald-500/30 bg-[#0a1219] shadow-2xl">

        {entries.length === 0 ? (
          <div className="p-8 text-center font-mono text-sm text-slate-400">
            No terminal logs included in this campaign JSON.
          </div>
        ) : (
          <div className="grid flex-1 grid-cols-1 overflow-hidden md:grid-cols-[260px_1fr]">
            {/* File Sidebar */}
            <div className="border-b border-slate-800 bg-[#0d1620] p-3 md:border-b-0 md:border-r md:overflow-y-auto">
              <div className="mb-2 px-2 font-mono text-[10px] font-bold uppercase tracking-widest text-slate-400">
                Mounted Logs ({progress.inspectedTerminals.length}/{entries.length})
              </div>
              <div className="flex gap-2 overflow-x-auto md:flex-col">
                {entries.map((entry, idx) => {
                  const inspected = progress.inspectedTerminals.includes(entry.id);
                  const isSelected = idx === selectedIdx;
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => setSelectedIdx(idx)}
                      className={`flex min-w-[200px] md:min-w-0 flex-col rounded-lg border p-2.5 text-left transition ${
                        isSelected
                          ? "border-emerald-500/60 bg-emerald-950/50 text-emerald-200"
                          : "border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] font-bold text-amber-300">
                          {entry.classification}
                        </span>
                        {inspected && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />}
                      </div>
                      <div className="mt-1 truncate font-mono text-xs font-semibold">
                        {entry.filename}
                      </div>
                      <div className="mt-0.5 text-[10px] text-slate-400">
                        {LOCATION_META[entry.locationId].shortName} · {entry.timestamp}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Console Output */}
            {active && (
              <div className="flex-1 overflow-y-auto p-5 font-mono">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded bg-slate-900/90 px-3.5 py-2 text-xs text-emerald-300 border border-slate-800">
                  <div>
                    <span className="text-slate-500">analyst@helios:~$ </span>
                    {active.command}
                  </div>
                  <button
                    type="button"
                    disabled={isInspected}
                    onClick={() => onInspectTerminal(active.id)}
                    className={`inline-flex items-center gap-1.5 rounded px-3 py-1 font-sans text-xs font-bold transition ${
                      isInspected
                        ? "border border-emerald-500/40 bg-emerald-950/60 text-emerald-300 cursor-default"
                        : "bg-emerald-600 text-white hover:bg-emerald-500"
                    }`}
                  >
                    {isInspected ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Log Verified
                      </>
                    ) : (
                      <>
                        <Circle className="h-3.5 w-3.5" />
                        Mark Log Analyzed (+25 XP)
                      </>
                    )}
                  </button>
                </div>

                <div className="space-y-1.5 rounded-lg border border-slate-800 bg-black/70 p-4 text-xs sm:text-[13px] leading-relaxed">
                  {active.outputLines.map((line, i) => {
                    const isAlert =
                      line.includes("ALERT") ||
                      line.includes("CRITICAL") ||
                      line.includes("MISMATCH") ||
                      line.includes("TYPOSQUATTED") ||
                      line.includes("<--");
                    return (
                      <div
                        key={i}
                        className={isAlert ? "font-semibold text-rose-400" : "text-emerald-100/90"}
                      >
                        {line}
                      </div>
                    );
                  })}
                </div>

                <div className="mt-4 rounded-lg border border-amber-500/30 bg-amber-950/30 p-3.5 font-sans text-xs sm:text-sm text-amber-100">
                  <strong className="text-amber-300">Analyst Tip:</strong> {active.analysisTip}
                </div>

                {active.clueUnlocked && (
                  <div
                    className={`mt-3 flex items-start justify-between gap-2.5 rounded-lg border p-3.5 font-sans text-xs sm:text-sm ${
                      isInspected
                        ? "border-emerald-500/40 bg-emerald-950/40 text-emerald-100"
                        : "border-slate-700 bg-slate-900/80 text-slate-300"
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <KeyRound
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          isInspected ? "text-emerald-400" : "text-amber-400"
                        }`}
                      />
                      <div>
                        <div className="font-bold text-emerald-300">
                          {isInspected
                            ? `Clue Logged: ${active.clueUnlocked.title}`
                            : `Forensic Clue Ready: ${active.clueUnlocked.title}`}
                        </div>
                        <div className="mt-0.5">
                          {isInspected
                            ? active.clueUnlocked.detail
                            : "Review the terminal output above, then click 'Mark Log Analyzed' to log this clue."}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
        </div>
      </main>
    </div>
  );
}
