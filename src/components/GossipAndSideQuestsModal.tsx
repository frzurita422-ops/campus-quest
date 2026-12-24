"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  Award,
  Brain,
  CheckCircle2,
  KeyRound,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import type { CampaignJSON, CampusLocationId, PlayerProgress } from "@/types/campaign";
import { LOCATION_META } from "@/lib/storage";

interface GossipAndSideQuestsModalProps {
  campaign: CampaignJSON;
  progress: PlayerProgress;
  currentLocation: CampusLocationId;
  initialTab: "gossip" | "sidequest";
  onClose: () => void;
  onHearGossip: (gossipId: string) => void;
  onLaunchEncounter: (encounterId: string) => void;
}

export default function GossipAndSideQuestsModal({
  campaign,
  progress,
  currentLocation,
  initialTab,
  onClose,
  onHearGossip,
  onLaunchEncounter,
}: GossipAndSideQuestsModalProps) {
  const [tab, setTab] = useState<"gossip" | "sidequest">(initialTab);
  const [showAllLocations, setShowAllLocations] = useState(false);
  const [openedDialogue, setOpenedDialogue] = useState<Record<string, boolean>>({});
  const [psychChoice, setPsychChoice] = useState<Record<string, number>>({});
  const [psychWrong, setPsychWrong] = useState<Record<string, boolean>>({});

  const locationGossip = campaign.gossipEntries.filter(
    (g) => showAllLocations || g.locationId === currentLocation
  );
  const visibleGossip =
    locationGossip.length > 0 ? locationGossip : campaign.gossipEntries;

  const locationQuests = campaign.sideQuests.filter(
    (sq) => showAllLocations || sq.locationId === currentLocation
  );
  const visibleQuests =
    locationQuests.length > 0 ? locationQuests : campaign.sideQuests;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      {/* Sticky Full-Page Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--surface-paper-warm)] shadow-xs">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-md bg-[var(--ink-primary)] px-3.5 py-1.5 text-xs font-bold text-[var(--surface-paper)] hover:bg-[var(--accent-green)]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to 3D Campus
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTab("gossip")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition ${
                tab === "gossip"
                  ? "bg-[var(--ink-primary)] text-[var(--surface-paper)]"
                  : "border border-[var(--border-strong)] bg-[var(--surface-paper)] text-[var(--ink-secondary)] hover:bg-black/5"
              }`}
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Gossip & Psychology ({progress.heardGossip.length}/{campaign.gossipEntries.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("sidequest")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition ${
                tab === "sidequest"
                  ? "bg-[var(--ink-primary)] text-[var(--surface-paper)]"
                  : "border border-[var(--border-strong)] bg-[var(--surface-paper)] text-[var(--ink-secondary)] hover:bg-black/5"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Side Quests ({progress.completedSideQuests.length}/{campaign.sideQuests.length})
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col p-4 sm:p-6">
        <div className="flex flex-1 flex-col overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--surface-paper)] shadow-md">

        {/* Filter Bar */}
        <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-5 py-2 text-xs text-[var(--ink-muted)]">
          <span>
            Showing{" "}
            <strong>
              {showAllLocations
                ? "All Campus Locations"
                : LOCATION_META[currentLocation].name}
            </strong>
          </span>
          <button
            type="button"
            onClick={() => setShowAllLocations((v) => !v)}
            className="font-semibold text-[var(--accent-green)] underline underline-offset-2"
          >
            {showAllLocations ? "Filter to Current Room" : "Show All Campus"}
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {tab === "gossip" &&
            visibleGossip.map((g) => {
              const completed = progress.heardGossip.includes(g.id);
              const isOpen = completed || Boolean(openedDialogue[g.id]);
              const chosenIdx = psychChoice[g.id];

              const handleVerifyPsych = () => {
                if (!g.psychology) {
                  onHearGossip(g.id);
                  return;
                }
                if (chosenIdx === g.psychology.correctIndex) {
                  setPsychWrong((p) => ({ ...p, [g.id]: false }));
                  onHearGossip(g.id);
                } else {
                  setPsychWrong((p) => ({ ...p, [g.id]: true }));
                }
              };

              return (
                <div
                  key={g.id}
                  className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-paper-warm)]/60 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div
                        style={{ backgroundColor: g.avatarColor }}
                        className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold text-white shadow-xs"
                      >
                        {g.speaker
                          .split(" ")
                          .map((w) => w[0])
                          .slice(0, 2)
                          .join("")}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold">{g.speaker}</span>
                          {completed && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-700 px-2 py-0.5 text-[10px] font-bold text-white">
                              <CheckCircle2 className="h-3 w-3" /> Analyzed
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-[var(--ink-muted)]">
                          {g.role} · {LOCATION_META[g.locationId].shortName}
                        </div>
                      </div>
                    </div>
                    <span className="rounded-full border border-[var(--border-strong)] px-2.5 py-0.5 text-[11px] font-bold">
                      {g.vibe}
                    </span>
                  </div>

                  <p className="mt-3 text-sm italic text-[var(--ink-secondary)]">
                    &ldquo;{g.openingLine}&rdquo;
                  </p>

                  {!isOpen ? (
                    <button
                      type="button"
                      onClick={() =>
                        setOpenedDialogue((prev) => ({ ...prev, [g.id]: true }))
                      }
                      className="mt-3 rounded-md bg-[var(--ink-primary)] px-4 py-2 text-xs font-bold text-[var(--surface-paper)] hover:bg-[var(--accent-green)]"
                    >
                      Listen Closely
                    </button>
                  ) : (
                    <div className="mt-3 space-y-3 border-t border-[var(--border-hairline)] pt-3 text-sm leading-relaxed">
                      {g.dialogue.map((line, i) => (
                        <p key={i}>{line}</p>
                      ))}

                      {/* Behavioral Psychology Subtext Analysis */}
                      {g.psychology && (
                        <div className="rounded-lg border border-purple-700/25 bg-purple-950/5 p-3.5 text-xs sm:text-sm">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-purple-800">
                              <Brain className="h-4 w-4" />
                              Behavioral Subtext Read · {g.psychology.conceptTag}
                            </div>
                          </div>
                          <div className="mt-1.5 text-xs text-[var(--ink-secondary)]">
                            <strong>Observed Cue:</strong> {g.psychology.behavioralCue}
                          </div>

                          {!completed ? (
                            <div className="mt-2.5 space-y-2">
                              <div className="font-semibold text-xs sm:text-sm">
                                {g.psychology.subtextQuestion}
                              </div>
                              {g.psychology.options.map((opt, idx) => (
                                <button
                                  key={idx}
                                  type="button"
                                  onClick={() =>
                                    setPsychChoice((p) => ({ ...p, [g.id]: idx }))
                                  }
                                  className={`block w-full rounded-md border px-3 py-2 text-left text-xs transition ${
                                    chosenIdx === idx
                                      ? "border-purple-700 bg-purple-100/70 font-semibold text-purple-950"
                                      : "border-[var(--border-hairline)] bg-[var(--surface-paper)] hover:border-[var(--border-strong)]"
                                  }`}
                                >
                                  {opt}
                                </button>
                              ))}

                              {psychWrong[g.id] && (
                                <div className="text-xs font-semibold text-rose-700">
                                  Look closer at the behavioral cue above and try again!
                                </div>
                              )}

                              <button
                                type="button"
                                disabled={chosenIdx === undefined}
                                onClick={handleVerifyPsych}
                                className="rounded-md bg-purple-800 px-3.5 py-1.5 text-xs font-bold text-white disabled:opacity-40 hover:bg-purple-900"
                              >
                                Verify Psychological Read & Mark Completed (+25 XP)
                              </button>
                            </div>
                          ) : (
                            <div className="mt-2 rounded border border-emerald-700/30 bg-emerald-50 p-2.5 text-xs text-emerald-950">
                              <strong>Psychology Takeaway:</strong> {g.psychology.psychInsight}
                            </div>
                          )}
                        </div>
                      )}

                      {!g.psychology && !completed && (
                        <button
                          type="button"
                          onClick={() => onHearGossip(g.id)}
                          className="rounded-md bg-[var(--accent-green)] px-3.5 py-1.5 text-xs font-bold text-white hover:opacity-90"
                        >
                          Mark Conversation Completed (+25 XP)
                        </button>
                      )}

                      {completed && g.isRedHerring && (
                        <div className="rounded border border-amber-600/30 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-800">
                          Investigator Note: Cross-check this rumor against the physical timestamps—classic Red Herring!
                        </div>
                      )}

                      {completed && g.clueUnlocked && (
                        <div className="flex items-start gap-2 rounded border border-emerald-700/30 bg-emerald-500/10 p-2.5 text-xs">
                          <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                          <div>
                            <strong>Clue Logged: {g.clueUnlocked.title}</strong> —{" "}
                            {g.clueUnlocked.detail}
                          </div>
                        </div>
                      )}

                      {completed && g.unlocksSideQuestId && (
                        <button
                          type="button"
                          onClick={() => setTab("sidequest")}
                          className="inline-flex items-center gap-1.5 rounded bg-amber-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-700"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          View Unlocked Side Quest
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

          {tab === "sidequest" &&
            visibleQuests.map((sq) => {
              const isDone = progress.completedSideQuests.includes(sq.id);
              const sqEncounters = campaign.encounters.filter((e) =>
                sq.encounterIds.includes(e.id)
              );
              const solvedCount = sqEncounters.filter(
                (e) => progress.solvedEncounters[e.id]?.correct
              ).length;

              return (
                <div
                  key={sq.id}
                  className="rounded-lg border border-[var(--border-strong)] bg-[var(--surface-paper-warm)]/60 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-bold">{sq.title}</h3>
                        {isDone && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-700 px-2 py-0.5 text-[10px] font-bold text-white">
                            <CheckCircle2 className="h-3 w-3" />
                            Completed
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-[var(--ink-muted)]">
                        Given by {sq.giver} ({sq.giverRole}) ·{" "}
                        {LOCATION_META[sq.locationId].shortName} · ~{sq.estimatedMinutes} min
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 rounded-md border border-amber-600/30 bg-amber-500/10 px-2.5 py-1 text-xs font-bold text-amber-800">
                      <Award className="h-3.5 w-3.5" />
                      {sq.rewardBadge} (+{sq.xpBonus} XP)
                    </div>
                  </div>

                  <p className="mt-2.5 text-sm text-[var(--ink-secondary)]">
                    {sq.briefing}
                  </p>

                  <div className="mt-3 space-y-2">
                    {sqEncounters.map((enc) => {
                      const solved = progress.solvedEncounters[enc.id]?.correct;
                      return (
                        <div
                          key={enc.id}
                          className="flex items-center justify-between gap-3 rounded border border-[var(--border-hairline)] bg-[var(--surface-paper)] px-3 py-2"
                        >
                          <div className="text-xs sm:text-sm font-medium">
                            {enc.title}
                            <span className="ml-2 text-[11px] text-[var(--ink-muted)]">
                              [{enc.conceptTag}]
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => onLaunchEncounter(enc.id)}
                            className={`shrink-0 rounded px-3 py-1.5 text-xs font-bold ${
                              solved
                                ? "border border-emerald-700/40 bg-emerald-50 text-emerald-800"
                                : "bg-[var(--ink-primary)] text-[var(--surface-paper)] hover:bg-[var(--accent-green)]"
                            }`}
                          >
                            {solved ? "Review" : "Start Challenge"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-2 text-right text-[11px] text-[var(--ink-muted)]">
                    Progress: {solvedCount} / {sqEncounters.length} challenges solved
                  </div>
                </div>
              );
            })}
        </div>
        </div>
      </main>
    </div>
  );
}
