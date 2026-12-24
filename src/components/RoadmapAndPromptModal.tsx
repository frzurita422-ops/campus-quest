"use client";

import React, { useEffect, useState } from "react";
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Compass,
  Copy,
  Download,
  Eye,
  FileJson,
  Globe,
  Palette,
  Play,
  Plus,
  Sparkles,
  Trophy,
  Upload,
} from "lucide-react";
import type { CampaignJSON, RoadmapUnit, WorldTrack } from "@/types/campaign";
import {
  buildGeneratorPrompt,
  createCustomWorld,
  DEFAULT_WORLDS,
} from "@/lib/promptKit";
import { parseAndValidateCampaign } from "@/lib/validator";

const CUSTOM_WORLDS_KEY = "campus_quest_custom_worlds_v1";
const DAYS_PER_PAGE = 5;

interface RoadmapAndPromptModalProps {
  activeCampaignId: string;
  customCampaigns: Record<string, CampaignJSON>;
  completedDays: Record<string, boolean>;
  onToggleDayComplete: (dayId: string) => void;
  onSelectBuiltIn: () => void;
  onLoadCustomCampaign: (slotId: string, campaign: CampaignJSON) => void;
  onResumeActive?: () => void;
  onCycleTheme: () => void;
}

export default function RoadmapAndPromptModal({
  activeCampaignId,
  customCampaigns,
  completedDays,
  onToggleDayComplete,
  onSelectBuiltIn,
  onLoadCustomCampaign,
  onResumeActive,
  onCycleTheme,
}: RoadmapAndPromptModalProps) {
  const [worlds, setWorlds] = useState<WorldTrack[]>(DEFAULT_WORLDS);
  const [activeWorldId, setActiveWorldId] = useState<string>(DEFAULT_WORLDS[0].id);
  const [page, setPage] = useState<number>(1);
  const [showNewWorldForm, setShowNewWorldForm] = useState(false);
  const [newWorldName, setNewWorldName] = useState("");
  const [newWorldCampus, setNewWorldCampus] = useState("");
  const [newWorldDomain, setNewWorldDomain] = useState("");

  const activeWorld = worlds.find((w) => w.id === activeWorldId) ?? worlds[0];
  const totalPages = Math.ceil(activeWorld.days.length / DAYS_PER_PAGE);
  const startIndex = (page - 1) * DAYS_PER_PAGE;
  const pageDays = activeWorld.days.slice(startIndex, startIndex + DAYS_PER_PAGE);

  const worldCompletedCount = activeWorld.days.filter(
    (d) => completedDays[d.id]
  ).length;
  const worldPct = Math.round((worldCompletedCount / activeWorld.days.length) * 100);

  const [selectedUnit, setSelectedUnit] = useState<RoadmapUnit>(DEFAULT_WORLDS[0].days[0]);
  const [topic, setTopic] = useState(DEFAULT_WORLDS[0].days[0].subtitle);
  const [roleTitle, setRoleTitle] = useState("Systems & Research Analyst");
  const [difficulty, setDifficulty] = useState<string>(DEFAULT_WORLDS[0].days[0].difficulty);
  const [targetMinutes, setTargetMinutes] = useState<number>(50);
  const [extraNotes, setExtraNotes] = useState(DEFAULT_WORLDS[0].days[0].promptSeed);

  const [copied, setCopied] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [rawJson, setRawJson] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CUSTOM_WORLDS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as WorldTrack[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setWorlds([...DEFAULT_WORLDS, ...parsed]);
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleSelectUnit = (unit: RoadmapUnit) => {
    setSelectedUnit(unit);
    setTopic(`${unit.domain} — ${unit.subtitle}`);
    setDifficulty(unit.difficulty);
    setTargetMinutes(unit.estimatedMinutes);
    setExtraNotes(unit.promptSeed);
    setErrorMsg(null);
    setWarnings([]);
  };

  const handleSwitchWorld = (world: WorldTrack) => {
    setActiveWorldId(world.id);
    setPage(1);
    if (world.days[0]) handleSelectUnit(world.days[0]);
  };

  const handleCreateWorld = () => {
    if (!newWorldName.trim()) return;
    const created = createCustomWorld(
      newWorldName,
      newWorldCampus || `${newWorldName} Campus`,
      newWorldDomain || newWorldName
    );
    const updatedCustom = [
      ...worlds.filter((w) => !DEFAULT_WORLDS.some((d) => d.id === w.id)),
      created,
    ];
    try {
      window.localStorage.setItem(CUSTOM_WORLDS_KEY, JSON.stringify(updatedCustom));
    } catch {
      // ignore
    }
    setWorlds([...DEFAULT_WORLDS, ...updatedCustom]);
    handleSwitchWorld(created);
    setShowNewWorldForm(false);
    setNewWorldName("");
    setNewWorldCampus("");
    setNewWorldDomain("");
  };

  const generatedPrompt = buildGeneratorPrompt({
    worldName: activeWorld.name,
    dayNumber: selectedUnit.order,
    prerequisiteDay: selectedUnit.prerequisiteDay,
    topic,
    roleTitle,
    difficulty,
    targetMinutes,
    extraNotes,
  });

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(generatedPrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setShowPreview(true);
    }
  };

  const handleDownloadPrompt = () => {
    const blob = new Blob([generatedPrompt], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `campus-quest-${selectedUnit.id}-prompt.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setRawJson(String(reader.result || ""));
    reader.readAsText(file);
  };

  const handleHydrateJson = () => {
    const res = parseAndValidateCampaign(rawJson);
    if (!res.ok || !res.campaign) {
      setErrorMsg(res.errors.join(" "));
      setWarnings([]);
      return;
    }
    setErrorMsg(null);
    setWarnings(res.warnings);
    onLoadCustomCampaign(selectedUnit.id, res.campaign);
  };

  const isSelectedComplete = Boolean(completedDays[selectedUnit.id]);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      {/* Top Homepage Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--surface-paper)]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--ink-primary)] text-[var(--surface-paper)] shadow-xs">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-[var(--accent-green)]">
                Campus Quest · 3D Tech-Campus RPG Studio
              </div>
              <h1 className="font-serif text-xl sm:text-2xl font-bold leading-tight">
                Career Roadmap & AI Quest Hub
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-paper-warm)] px-3 py-1.5 text-xs font-bold">
              <Trophy className="h-3.5 w-3.5 text-amber-600" />
              <span>
                {worldCompletedCount} / {activeWorld.days.length} Days Completed ({worldPct}%)
              </span>
            </div>

            {onResumeActive && (
              <button
                type="button"
                onClick={onResumeActive}
                className="inline-flex items-center gap-1.5 rounded-md bg-[var(--accent-green)] px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:opacity-90"
              >
                <Play className="h-3.5 w-3.5" />
                Enter Active 3D Campus
              </button>
            )}

            <button
              type="button"
              onClick={onCycleTheme}
              title="Switch Theme"
              className="inline-flex items-center justify-center rounded-md border border-[var(--border-strong)] p-1.5 hover:bg-black/5"
            >
              <Palette className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* World Selector Bar */}
        <div className="border-t border-[var(--border-hairline)] bg-[var(--surface-paper-warm)]/80">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 py-2.5">
            <Globe className="h-4 w-4 text-[var(--accent-green)]" />
            {worlds.map((w) => {
              const count = w.days.filter((d) => completedDays[d.id]).length;
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => handleSwitchWorld(w)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition ${
                    w.id === activeWorld.id
                      ? "border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--surface-paper)]"
                      : "border-[var(--border-strong)] bg-[var(--surface-paper)] text-[var(--ink-secondary)] hover:bg-black/5"
                  }`}
                >
                  <span>{w.name}</span>
                  <span className="rounded-full bg-emerald-600/20 px-1.5 py-0.2 text-[10px]">
                    {count}/100
                  </span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setShowNewWorldForm((s) => !s)}
              className="inline-flex items-center gap-1 rounded-full border border-dashed border-[var(--accent-green)] px-3 py-1 text-xs font-bold text-[var(--accent-green)] hover:bg-[var(--surface-teal)]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add New World
            </button>
          </div>
        </div>
      </header>

      {/* Optional New World Creator */}
      {showNewWorldForm && (
        <div className="border-b border-[var(--border-hairline)] bg-[var(--surface-teal)] px-4 py-3 text-xs">
          <div className="mx-auto flex max-w-7xl flex-wrap items-end gap-2">
            <div className="flex-1 min-w-[160px]">
              <label className="font-bold">World Name</label>
              <input
                type="text"
                value={newWorldName}
                onChange={(e) => setNewWorldName(e.target.value)}
                placeholder="e.g., World 4: Linux & Cloud Ops"
                className="mt-1 w-full rounded border border-[var(--border-strong)] bg-white px-2.5 py-1.5 text-[#14261f]"
              />
            </div>
            <div className="flex-1 min-w-[160px]">
              <label className="font-bold">Campus Name</label>
              <input
                type="text"
                value={newWorldCampus}
                onChange={(e) => setNewWorldCampus(e.target.value)}
                placeholder="e.g., Nebula Tech Park"
                className="mt-1 w-full rounded border border-[var(--border-strong)] bg-white px-2.5 py-1.5 text-[#14261f]"
              />
            </div>
            <div className="flex-1 min-w-[160px]">
              <label className="font-bold">Core Domain</label>
              <input
                type="text"
                value={newWorldDomain}
                onChange={(e) => setNewWorldDomain(e.target.value)}
                placeholder="e.g., Linux + Networking + Python"
                className="mt-1 w-full rounded border border-[var(--border-strong)] bg-white px-2.5 py-1.5 text-[#14261f]"
              />
            </div>
            <button
              type="button"
              onClick={handleCreateWorld}
              className="rounded-md bg-[var(--accent-green)] px-4 py-2 font-bold text-white hover:opacity-90"
            >
              Create 100-Day World
            </button>
          </div>
        </div>
      )}

      {/* Main Split Workspace */}
      <main className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-5 p-4 lg:grid-cols-[400px_1fr]">
        {/* Left Column: 5-Day Paginated Path */}
        <section className="flex flex-col rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-paper)] p-4 shadow-xs">
          <div className="mb-2">
            <div className="text-xs font-bold">{activeWorld.campusName}</div>
            <p className="text-[11px] text-[var(--ink-muted)]">{activeWorld.description}</p>
          </div>

          {/* Progress Bar */}
          <div className="mb-3 h-2 w-full overflow-hidden rounded-full bg-[var(--surface-paper-warm)]">
            <div
              style={{ width: `${worldPct}%` }}
              className="h-full bg-[var(--accent-green)] transition-all"
            />
          </div>

          {/* Tier Quick-Jump Pills */}
          <div className="mb-2.5 flex flex-wrap gap-1 text-[10px] font-bold">
            {[
              { label: "Days 1–25", targetPage: 1 },
              { label: "Days 26–50", targetPage: 6 },
              { label: "Days 51–75", targetPage: 11 },
              { label: "Days 76–100", targetPage: 16 },
            ].map((t) => (
              <button
                key={t.label}
                type="button"
                onClick={() => {
                  setPage(t.targetPage);
                  const first = activeWorld.days[(t.targetPage - 1) * DAYS_PER_PAGE];
                  if (first) handleSelectUnit(first);
                }}
                className={`rounded border px-2 py-0.5 ${
                  page >= t.targetPage && page < t.targetPage + 5
                    ? "border-[var(--accent-green)] bg-[var(--surface-teal)] text-[var(--accent-green)]"
                    : "border-[var(--border-hairline)] bg-[var(--surface-paper-warm)] text-[var(--ink-muted)]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Pagination Controls */}
          <div className="mb-3 flex items-center justify-between rounded-md border border-[var(--border-hairline)] bg-[var(--surface-paper-warm)] px-2.5 py-1.5 text-xs">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-0.5 font-bold disabled:opacity-35"
            >
              <ChevronLeft className="h-4 w-4" /> Prev 5
            </button>
            <span className="font-mono text-[11px] font-bold">
              Page {page}/{totalPages} · Days {startIndex + 1}–{startIndex + pageDays.length}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-0.5 font-bold disabled:opacity-35"
            >
              Next 5 <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* 5 Scaffolded Day Cards with Complete Checkboxes */}
          <div className="relative space-y-2.5 pl-4 before:absolute before:bottom-4 before:left-2 before:top-4 before:w-0.5 before:bg-[var(--border-strong)]">
            {pageDays.map((unit) => {
              const isSelected = selectedUnit.id === unit.id;
              const isDone = Boolean(completedDays[unit.id]);
              const hasCustom = Boolean(customCampaigns[unit.id]);
              const isPlaying =
                (unit.isBuiltIn && activeCampaignId === "day-1-zeta-vortex") ||
                (hasCustom && activeCampaignId === customCampaigns[unit.id]?.id);

              return (
                <div
                  key={unit.id}
                  onClick={() => handleSelectUnit(unit)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") handleSelectUnit(unit);
                  }}
                  className={`relative w-full cursor-pointer rounded-lg border p-3 text-left transition ${
                    isSelected
                      ? "border-[var(--accent-green)] bg-[var(--surface-teal)] shadow-xs"
                      : "border-[var(--border-hairline)] bg-[var(--surface-paper)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  <span
                    className={`absolute -left-[19px] top-4 h-3.5 w-3.5 rounded-full border-2 ${
                      isDone
                        ? "border-emerald-600 bg-emerald-600"
                        : unit.isBuiltIn || hasCustom
                        ? "border-[var(--accent-green)] bg-[var(--accent-green)]"
                        : "border-[var(--border-strong)] bg-[var(--surface-paper)]"
                    }`}
                  />
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--accent-green)]">
                      Day {unit.order} · {unit.estimatedMinutes}m
                      {unit.prerequisiteDay ? ` · Builds on D${unit.prerequisiteDay}` : ""}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {isPlaying && (
                        <span className="rounded-full bg-[var(--ink-primary)] px-2 py-0.5 text-[10px] font-bold text-[var(--surface-paper)]">
                          Loaded
                        </span>
                      )}
                      {unit.isBuiltIn && !isDone && (
                        <span className="rounded-full bg-emerald-700/15 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                          Built-In
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleDayComplete(unit.id);
                        }}
                        title={isDone ? "Unmark Day Complete" : "Mark Day Complete"}
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold transition ${
                          isDone
                            ? "bg-emerald-700 text-white"
                            : "border border-[var(--border-strong)] bg-[var(--surface-paper)] text-[var(--ink-muted)] hover:border-emerald-700 hover:text-emerald-700"
                        }`}
                      >
                        {isDone ? (
                          <>
                            <CheckCircle2 className="h-3 w-3" /> Done
                          </>
                        ) : (
                          <>
                            <Circle className="h-3 w-3" /> Mark Done
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                  <div className="mt-1 text-xs sm:text-sm font-bold">{unit.title}</div>
                  <div className="mt-0.5 text-[11px] text-[var(--ink-secondary)] line-clamp-2">
                    {unit.subtitle}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right Column: Selected Day Controls, Prompt Generator & JSON Launch */}
        <section className="space-y-4">
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-paper)] p-5 shadow-xs">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                  {selectedUnit.phaseLabel} · {selectedUnit.difficulty}
                </div>
                <h2 className="mt-0.5 font-serif text-2xl font-bold">{selectedUnit.title}</h2>
                <p className="mt-0.5 text-sm text-[var(--ink-secondary)]">
                  {selectedUnit.subtitle}
                </p>
                {selectedUnit.prerequisiteDay && (
                  <div className="mt-1 text-xs font-semibold text-[var(--accent-green)]">
                    Scaffolded Progression: Builds directly on Day {selectedUnit.prerequisiteDay}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleDayComplete(selectedUnit.id)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-bold transition ${
                    isSelectedComplete
                      ? "bg-emerald-700 text-white hover:bg-emerald-800"
                      : "border border-[var(--border-strong)] bg-[var(--surface-paper-warm)] hover:border-emerald-700"
                  }`}
                >
                  {isSelectedComplete ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" /> Day Completed
                    </>
                  ) : (
                    <>
                      <Circle className="h-4 w-4" /> Mark Day Complete
                    </>
                  )}
                </button>

                {selectedUnit.isBuiltIn && (
                  <button
                    type="button"
                    onClick={onSelectBuiltIn}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[var(--ink-primary)] px-4 py-2 text-xs font-bold text-[var(--surface-paper)] hover:bg-[var(--accent-green)]"
                  >
                    <Play className="h-4 w-4" />
                    Play Built-In Day 1 in 3D
                  </button>
                )}

                {!selectedUnit.isBuiltIn && customCampaigns[selectedUnit.id] && (
                  <button
                    type="button"
                    onClick={() =>
                      onLoadCustomCampaign(
                        selectedUnit.id,
                        customCampaigns[selectedUnit.id]
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-md bg-[var(--ink-primary)] px-4 py-2 text-xs font-bold text-[var(--surface-paper)] hover:bg-[var(--accent-green)]"
                  >
                    <Play className="h-4 w-4" />
                    Play Saved Day {selectedUnit.order} in 3D
                  </button>
                )}
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {selectedUnit.skills.map((s) => (
                <span
                  key={s}
                  className="rounded border border-[var(--border-hairline)] bg-[var(--surface-paper-warm)] px-2.5 py-0.5 text-xs font-medium"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>

          {/* Step 1: Customize & Copy Prompt */}
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-paper)] p-5 shadow-xs">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--accent-green)]">
              <Sparkles className="h-4 w-4" />
              Step 1 · Copy Day {selectedUnit.order} Scaffolded Generator Prompt
            </div>
            <p className="mt-1 text-xs text-[var(--ink-secondary)]">
              Copy this prompt into Gemini, ChatGPT, or Claude, answer its 4 quick calibration questions, and paste the JSON below to enter the 3D Campus!
            </p>

            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div>
                <label className="text-[11px] font-bold text-[var(--ink-muted)]">
                  Topic / Domain
                </label>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="mt-1 w-full rounded border border-[var(--border-strong)] bg-white px-2.5 py-1.5 text-xs text-[#14261f]"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-[var(--ink-muted)]">
                  Your Campus Role
                </label>
                <input
                  type="text"
                  value={roleTitle}
                  onChange={(e) => setRoleTitle(e.target.value)}
                  className="mt-1 w-full rounded border border-[var(--border-strong)] bg-white px-2.5 py-1.5 text-xs text-[#14261f]"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-[var(--ink-muted)]">
                  Difficulty
                </label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="mt-1 w-full rounded border border-[var(--border-strong)] bg-white px-2.5 py-1.5 text-xs text-[#14261f]"
                >
                  <option>Foundational</option>
                  <option>Intermediate</option>
                  <option>Advanced</option>
                  <option>Expert</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] font-bold text-[var(--ink-muted)]">
                  Target Length (Minutes)
                </label>
                <input
                  type="number"
                  min={15}
                  max={90}
                  value={targetMinutes}
                  onChange={(e) => setTargetMinutes(Number(e.target.value) || 50)}
                  className="mt-1 w-full rounded border border-[var(--border-strong)] bg-white px-2.5 py-1.5 text-xs text-[#14261f]"
                />
              </div>
            </div>

            <div className="mt-3.5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleCopyPrompt}
                className="inline-flex items-center gap-1.5 rounded-md bg-[var(--ink-primary)] px-3.5 py-2 text-xs font-bold text-[var(--surface-paper)] hover:bg-[var(--accent-green)]"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Prompt Copied!" : `Copy Day ${selectedUnit.order} Prompt`}
              </button>
              <button
                type="button"
                onClick={handleDownloadPrompt}
                className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-strong)] px-3 py-2 text-xs font-bold hover:bg-black/5"
              >
                <Download className="h-3.5 w-3.5" />
                Download .txt
              </button>
              <button
                type="button"
                onClick={() => setShowPreview((p) => !p)}
                className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-strong)] px-3 py-2 text-xs font-bold hover:bg-black/5"
              >
                <Eye className="h-3.5 w-3.5" />
                {showPreview ? "Hide Prompt" : "Preview Prompt"}
              </button>
            </div>

            {showPreview && (
              <pre className="mt-3 max-h-48 overflow-auto rounded border border-[var(--border-hairline)] bg-[#14261f] p-3 font-mono text-[11px] text-emerald-100 whitespace-pre-wrap">
                {generatedPrompt}
              </pre>
            )}
          </div>

          {/* Step 2: Paste or Upload JSON */}
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-paper)] p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--accent-green)]">
                <FileJson className="h-4 w-4" />
                Step 2 · Paste or Upload AI-Generated JSON for Day {selectedUnit.order}
              </div>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-[var(--border-strong)] px-2.5 py-1 text-[11px] font-bold hover:bg-black/5">
                <Upload className="h-3.5 w-3.5" />
                Upload .json
                <input
                  type="file"
                  accept=".json,application/json,text/plain"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            <textarea
              rows={5}
              value={rawJson}
              onChange={(e) => setRawJson(e.target.value)}
              placeholder='Paste the AI JSON output here (markdown ```json fences and trailing commas are cleaned automatically)...'
              className="mt-2.5 w-full rounded-md border border-[var(--border-strong)] bg-white p-3 font-mono text-xs text-[#14261f]"
            />

            {errorMsg && (
              <div className="mt-2 rounded border border-rose-500/40 bg-rose-50 p-2.5 text-xs font-semibold text-rose-900">
                {errorMsg}
              </div>
            )}

            {warnings.length > 0 && (
              <div className="mt-2 rounded border border-amber-500/40 bg-amber-50 p-2.5 text-xs text-amber-900">
                {warnings.join(" ")}
              </div>
            )}

            <button
              type="button"
              onClick={handleHydrateJson}
              className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-[var(--accent-green)] px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:opacity-90"
            >
              <Play className="h-4 w-4" />
              Validate & Launch Into 3D Campus
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
