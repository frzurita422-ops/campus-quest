"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Award,
  BookOpen,
  Compass,
  Download,
  FolderOpen,
  KeyRound,
  Map,
  MessageCircle,
  Palette,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Terminal,
  Trophy,
} from "lucide-react";
import type {
  CampaignJSON,
  CampusLocationId,
  EncounterQuestion,
  PlayerProgress,
  ThemeId,
} from "@/types/campaign";
import { DAY_1_CAMPAIGN } from "@/lib/sampleCampaign";
import { BUILT_IN_CAMPAIGNS } from "@/lib/builtInCampaigns";
import {
  computeRank,
  createInitialProgress,
  exportFieldReportMarkdown,
  loadCompletedDays,
  loadCustomCampaigns,
  loadProgress,
  loadTheme,
  LOCATION_META,
  resetProgress,
  saveCompletedDays,
  saveCustomCampaign,
  saveProgress,
  saveTheme,
} from "@/lib/storage";
import CampusScene3D, { type HotspotAction } from "@/components/CampusScene3D";
import FolderModal from "@/components/FolderModal";
import TerminalModal from "@/components/TerminalModal";
import GossipAndSideQuestsModal from "@/components/GossipAndSideQuestsModal";
import EncounterModal from "@/components/EncounterModal";
import RoadmapAndPromptModal from "@/components/RoadmapAndPromptModal";

const ALL_LOCATIONS: CampusLocationId[] = [
  "office",
  "security_lab",
  "math_lab",
  "chem_lab",
  "bio_greenhouse",
  "design_studio",
  "watercooler",
  "cafeteria",
  "park",
  "boardroom",
];

export default function CampusStudio() {
  const [campaign, setCampaign] = useState<CampaignJSON>(DAY_1_CAMPAIGN);
  const [activeSlotId, setActiveSlotId] = useState<string>(DAY_1_CAMPAIGN.id);
  const [customCampaigns, setCustomCampaigns] = useState<Record<string, CampaignJSON>>({});
  const [completedDays, setCompletedDays] = useState<Record<string, boolean>>({});
  const [view, setView] = useState<
    "roadmap" | "campus" | "memo" | "folder" | "terminal" | "gossip" | "sidequest" | "encounter" | "directory"
  >("roadmap");
  const [progress, setProgress] = useState<PlayerProgress>(() =>
    createInitialProgress(DAY_1_CAMPAIGN.id)
  );
  const [theme, setTheme] = useState<ThemeId>("campus-paper");

  // Active Encounter State (rendered as its own full page!)
  const [encounterPage, setEncounterPage] = useState<{
    encounters: EncounterQuestion[];
    initialId?: string;
  }>({ encounters: [] });
  const [toast, setToast] = useState<string | null>(null);

  const navigateView = useCallback(
    (
      next:
        | "roadmap"
        | "campus"
        | "memo"
        | "folder"
        | "terminal"
        | "gossip"
        | "sidequest"
        | "encounter"
        | "directory"
    ) => {
      setView(next);
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      }
    },
    []
  );

  // Hydrate persisted state on mount
  useEffect(() => {
    setCustomCampaigns(loadCustomCampaigns());
    setCompletedDays(loadCompletedDays());
    const savedTheme = loadTheme();
    setTheme(savedTheme);
    document.documentElement.setAttribute("data-theme", savedTheme);
    const savedProg = loadProgress(DAY_1_CAMPAIGN.id);
    setProgress(savedProg);
  }, []);

  const handleToggleDayComplete = useCallback((dayId: string) => {
    setCompletedDays((prev) => {
      const next = { ...prev, [dayId]: !prev[dayId] };
      saveCompletedDays(next);
      return next;
    });
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3400);
  }, []);

  const updateProgress = useCallback(
    (updater: (prev: PlayerProgress) => PlayerProgress) => {
      setProgress((prev) => {
        const next = updater(prev);
        saveProgress(next);
        return next;
      });
    },
    []
  );

  const cycleTheme = () => {
    const order: ThemeId[] = ["campus-paper", "midnight-soc", "sage-archive"];
    const next = order[(order.indexOf(theme) + 1) % order.length];
    setTheme(next);
    saveTheme(next);
    document.documentElement.setAttribute("data-theme", next);
  };

  const handleTravel = (loc: CampusLocationId) => {
    updateProgress((prev) => ({
      ...prev,
      currentLocation: loc,
      visitedLocations: prev.visitedLocations.includes(loc)
        ? prev.visitedLocations
        : [...prev.visitedLocations, loc],
    }));
  };

  const addClueIfNew = (
    prev: PlayerProgress,
    clue: { id: string; title: string; detail: string } | undefined,
    source: string
  ) => {
    if (!clue) return prev.discoveredClues;
    if (prev.discoveredClues.some((c) => c.id === clue.id)) return prev.discoveredClues;
    return [...prev.discoveredClues, { ...clue, source }];
  };

  const handleMarkPageRead = useCallback(
    (pageId: string) => {
      const page = campaign.folderPages.find((p) => p.id === pageId);
      updateProgress((prev) => {
        if (prev.readFolderPages.includes(pageId)) return prev;
        return {
          ...prev,
          readFolderPages: [...prev.readFolderPages, pageId],
          xp: prev.xp + 20,
          discoveredClues: addClueIfNew(prev, page?.clueUnlocked, `Folder: ${page?.tabLabel ?? ""}`),
        };
      });
    },
    [campaign.folderPages, updateProgress]
  );

  const handleInspectTerminal = useCallback(
    (termId: string) => {
      const term = campaign.terminalEntries.find((t) => t.id === termId);
      updateProgress((prev) => {
        if (prev.inspectedTerminals.includes(termId)) return prev;
        return {
          ...prev,
          inspectedTerminals: [...prev.inspectedTerminals, termId],
          xp: prev.xp + 25,
          discoveredClues: addClueIfNew(prev, term?.clueUnlocked, `Terminal: ${term?.filename ?? ""}`),
        };
      });
    },
    [campaign.terminalEntries, updateProgress]
  );

  const handleHearGossip = useCallback(
    (gossipId: string) => {
      const g = campaign.gossipEntries.find((x) => x.id === gossipId);
      updateProgress((prev) => {
        if (prev.heardGossip.includes(gossipId)) return prev;
        return {
          ...prev,
          heardGossip: [...prev.heardGossip, gossipId],
          xp: prev.xp + 25,
          discoveredClues: addClueIfNew(prev, g?.clueUnlocked, `Gossip: ${g?.speaker ?? ""}`),
        };
      });
      if (g?.unlocksSideQuestId) {
        showToast("New Side Quest Unlocked! Check the Side Quests tab.");
      }
    },
    [campaign.gossipEntries, updateProgress, showToast]
  );

  const handleRecordAnswer = useCallback(
    (enc: EncounterQuestion, correct: boolean) => {
      updateProgress((prev) => {
        const prior = prev.solvedEncounters[enc.id];
        const alreadyCorrect = prior?.correct ?? false;
        const attempts = (prior?.attempts ?? 0) + 1;
        const xpGain = correct && !alreadyCorrect ? enc.xpReward : 0;
        const repGain = correct && !alreadyCorrect ? enc.reputationReward : 0;

        const nextSolved = {
          ...prev.solvedEncounters,
          [enc.id]: {
            correct: alreadyCorrect || correct,
            attempts,
            xpEarned: alreadyCorrect ? prior.xpEarned : xpGain,
            answeredAt: new Date().toISOString(),
          },
        };

        // Check if any side quest just finished
        let extraXp = 0;
        let extraRep = 0;
        const nextCompletedSQ = [...prev.completedSideQuests];
        const nextBadges = [...prev.unlockedBadges];

        for (const sq of campaign.sideQuests) {
          if (
            !nextCompletedSQ.includes(sq.id) &&
            sq.encounterIds.length > 0 &&
            sq.encounterIds.every((id) => nextSolved[id]?.correct)
          ) {
            nextCompletedSQ.push(sq.id);
            extraXp += sq.xpBonus;
            extraRep += sq.reputationBonus;
            if (!nextBadges.includes(sq.rewardBadge)) {
              nextBadges.push(sq.rewardBadge);
            }
          }
        }

        const bossEncounters = campaign.encounters.filter((e) => e.questType === "boss");
        const bossDone =
          bossEncounters.length > 0 &&
          bossEncounters.every((e) => nextSolved[e.id]?.correct);

        if (bossDone) {
          setCompletedDays((prevDays) => {
            if (prevDays[activeSlotId]) return prevDays;
            const updated = { ...prevDays, [activeSlotId]: true };
            saveCompletedDays(updated);
            return updated;
          });
        }

        return {
          ...prev,
          solvedEncounters: nextSolved,
          completedSideQuests: nextCompletedSQ,
          unlockedBadges: nextBadges,
          xp: prev.xp + xpGain + extraXp,
          reputation: prev.reputation + repGain + extraRep,
          bossCompleted: bossDone,
          discoveredClues: correct
            ? addClueIfNew(prev, enc.clueUnlocked, `Deduction: ${enc.title}`)
            : prev.discoveredClues,
        };
      });

      if (correct) {
        showToast(`Verified! +${enc.xpReward} XP · +${enc.reputationReward} Reputation`);
      }
    },
    [campaign.encounters, campaign.sideQuests, updateProgress, showToast]
  );

  const handleSceneAction = (action: HotspotAction) => {
    if (action === "folder") {
      navigateView("folder");
    } else if (action === "terminal") {
      navigateView("terminal");
    } else if (action === "gossip") {
      navigateView("gossip");
    } else if (action === "sidequest") {
      navigateView("sidequest");
    } else if (action === "map") {
      navigateView("directory");
    } else if (action === "encounter") {
      const localEncs = campaign.encounters.filter(
        (e) => e.locationId === progress.currentLocation
      );
      setEncounterPage({
        encounters: localEncs.length > 0 ? localEncs : campaign.encounters,
      });
      navigateView("encounter");
    }
  };

  const handleLaunchSpecificEncounter = (encounterId: string) => {
    const target = campaign.encounters.find((e) => e.id === encounterId);
    if (!target) return;
    const sameGroup = target.sideQuestId
      ? campaign.encounters.filter((e) => e.sideQuestId === target.sideQuestId)
      : campaign.encounters.filter((e) => e.locationId === target.locationId);
    setEncounterPage({
      encounters: sameGroup.length > 0 ? sameGroup : [target],
      initialId: encounterId,
    });
    navigateView("encounter");
  };

  const handleSwitchCampaign = (slotId: string, nextCampaign: CampaignJSON) => {
    setActiveSlotId(slotId);
    setCampaign(nextCampaign);
    const loaded = loadProgress(nextCampaign.id);
    setProgress(loaded);
    const isFresh = loaded.readFolderPages.length === 0 && loaded.xp === 0;
    navigateView(isFresh ? "memo" : "campus");
    showToast(`Entered 3D Campus: ${nextCampaign.campaignTitle}`);
  };

  const handleExportReport = () => {
    const md = exportFieldReportMarkdown(campaign, progress);
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${campaign.id}-field-report.md`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Downloaded Markdown Field Report!");
  };

  const rank = useMemo(() => computeRank(progress.xp), [progress.xp]);
  const totalEncounters = campaign.encounters.length;
  const solvedCount = useMemo(
    () => Object.values(progress.solvedEncounters).filter((e) => e.correct).length,
    [progress.solvedEncounters]
  );

  // Per-location unread badges for the 3D scene
  const currentBadges = useMemo(() => {
    const loc = progress.currentLocation;
    const folderUnread = campaign.folderPages.filter(
      (p) => !progress.readFolderPages.includes(p.id)
    ).length;
    const terminalUnread = campaign.terminalEntries.filter(
      (t) => t.locationId === loc && !progress.inspectedTerminals.includes(t.id)
    ).length;
    const gossipUnread = campaign.gossipEntries.filter(
      (g) => g.locationId === loc && !progress.heardGossip.includes(g.id)
    ).length;
    const encountersOpen = campaign.encounters.filter(
      (e) => e.locationId === loc && !progress.solvedEncounters[e.id]?.correct
    ).length;
    const sideQuestsOpen = campaign.sideQuests.filter(
      (sq) => sq.locationId === loc && !progress.completedSideQuests.includes(sq.id)
    ).length;

    return {
      folderUnread,
      terminalUnread,
      gossipUnread,
      encountersOpen,
      sideQuestsOpen,
    };
  }, [campaign, progress]);

  const locMeta = LOCATION_META[progress.currentLocation];

  if (view === "roadmap") {
    return (
      <RoadmapAndPromptModal
        activeCampaignId={campaign.id}
        customCampaigns={customCampaigns}
        completedDays={completedDays}
        onToggleDayComplete={handleToggleDayComplete}
        onSelectBuiltIn={(dayId) =>
          handleSwitchCampaign(dayId, BUILT_IN_CAMPAIGNS[dayId] ?? DAY_1_CAMPAIGN)
        }
        onLoadCustomCampaign={(slotId, nextCampaign) => {
          saveCustomCampaign(slotId, nextCampaign);
          setCustomCampaigns(loadCustomCampaigns());
          handleSwitchCampaign(slotId, nextCampaign);
        }}
        onResumeActive={() => navigateView("campus")}
        onCycleTheme={cycleTheme}
      />
    );
  }

  if (view === "memo") {
    return (
      <div className="min-h-screen flex flex-col bg-[#f4ecd8] text-[#14261f]">
        <header className="sticky top-0 z-30 border-b border-[#d5c4a1] bg-[#ead9b7] px-4 py-3">
          <div className="mx-auto flex max-w-3xl items-center justify-between">
            <button
              type="button"
              onClick={() => navigateView("roadmap")}
              className="rounded-md border border-[#9e7e46] bg-[#f8f3e6] px-3 py-1.5 text-xs font-bold hover:bg-white"
            >
              ← Back to Roadmap
            </button>
            <span className="text-xs font-bold uppercase tracking-wider text-[#8a5a19]">
              Incoming Campus Dispatch
            </span>
          </div>
        </header>
        <main className="mx-auto flex w-full max-w-3xl flex-1 items-center justify-center p-4 sm:p-8">
          <div className="w-full rounded-xl border-2 border-[#b79458] bg-[#f8f3e6] p-6 sm:p-8 shadow-xl">
            <div className="text-[11px] font-bold uppercase tracking-widest text-[#8a5a19]">
              {campaign.campusName} · {campaign.openingMemo.date}
            </div>
            <h1 className="mt-1 font-serif text-2xl sm:text-3xl font-bold">
              {campaign.openingMemo.subject}
            </h1>
            <div className="mt-1 text-xs font-semibold text-[#5d6e66]">
              From: {campaign.openingMemo.from}
            </div>
            <div className="mt-5 space-y-3 whitespace-pre-line text-sm sm:text-[15px] leading-relaxed text-[#2b3731]">
              {campaign.openingMemo.body}
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => navigateView("folder")}
                className="inline-flex items-center gap-2 rounded-md bg-[#14261f] px-5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-[#2d624d]"
              >
                <FolderOpen className="h-4 w-4" />
                Open Manila Case Folder
              </button>
              <button
                type="button"
                onClick={() => navigateView("campus")}
                className="rounded-md border border-[#9e7e46] bg-white px-5 py-2.5 text-xs sm:text-sm font-bold text-[#14261f] hover:bg-[#f1ead9]"
              >
                Enter 3D Campus →
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (view === "directory") {
    return (
      <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
        <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--surface-paper-warm)] shadow-xs">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
            <button
              type="button"
              onClick={() => navigateView("campus")}
              className="inline-flex items-center gap-1.5 rounded-md bg-[var(--ink-primary)] px-3.5 py-1.5 text-xs font-bold text-[var(--surface-paper)] hover:bg-[var(--accent-green)]"
            >
              ← Back to 3D Campus
            </button>
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent-green)]">
              {campaign.campusName} · In-Game Directory
            </span>
          </div>
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 p-4 sm:p-6">
          <div className="mb-4">
            <h1 className="font-serif text-2xl sm:text-3xl font-bold">
              Campus Buildings & Rooms
            </h1>
            <p className="text-xs sm:text-sm text-[var(--ink-secondary)]">
              Select any campus room below to travel there directly inside your current workday.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {ALL_LOCATIONS.map((locId) => {
              const meta = LOCATION_META[locId];
              const isHere = progress.currentLocation === locId;
              const openInRoom =
                campaign.encounters.filter(
                  (e) => e.locationId === locId && !progress.solvedEncounters[e.id]?.correct
                ).length +
                campaign.gossipEntries.filter(
                  (g) => g.locationId === locId && !progress.heardGossip.includes(g.id)
                ).length;

              return (
                <button
                  key={locId}
                  type="button"
                  onClick={() => {
                    handleTravel(locId);
                    navigateView("campus");
                  }}
                  className={`flex flex-col justify-between rounded-xl border p-4 text-left transition ${
                    isHere
                      ? "border-[var(--accent-green)] bg-[var(--surface-teal)] shadow-xs"
                      : "border-[var(--border-hairline)] bg-[var(--surface-paper)] hover:border-[var(--accent-green)]"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                        {meta.wing}
                      </span>
                      {openInRoom > 0 && (
                        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--accent-terracotta)] px-1.5 text-[10px] font-bold text-white">
                          {openInRoom}
                        </span>
                      )}
                    </div>
                    <div className="mt-1 font-serif text-lg font-bold">{meta.name}</div>
                    <p className="mt-1 text-xs text-[var(--ink-secondary)]">{meta.tagline}</p>
                  </div>
                  <div className="mt-3 text-xs font-bold text-[var(--accent-green)]">
                    {isHere ? "Currently Here →" : "Travel to Room →"}
                  </div>
                </button>
              );
            })}
          </div>
        </main>
      </div>
    );
  }

  if (view === "folder") {
    return (
      <FolderModal
        campaign={campaign}
        progress={progress}
        onClose={() => navigateView("campus")}
        onMarkPageRead={handleMarkPageRead}
        onJumpLocation={(loc) => {
          handleTravel(loc);
          navigateView("campus");
        }}
      />
    );
  }

  if (view === "terminal") {
    return (
      <TerminalModal
        campaign={campaign}
        progress={progress}
        currentLocation={progress.currentLocation}
        onClose={() => navigateView("campus")}
        onInspectTerminal={handleInspectTerminal}
      />
    );
  }

  if (view === "gossip" || view === "sidequest") {
    return (
      <GossipAndSideQuestsModal
        campaign={campaign}
        progress={progress}
        currentLocation={progress.currentLocation}
        initialTab={view}
        onClose={() => navigateView("campus")}
        onHearGossip={handleHearGossip}
        onLaunchEncounter={handleLaunchSpecificEncounter}
      />
    );
  }

  if (view === "encounter") {
    return (
      <EncounterModal
        encounters={encounterPage.encounters}
        initialEncounterId={encounterPage.initialId}
        progress={progress}
        onClose={() => navigateView("campus")}
        onRecordAnswer={handleRecordAnswer}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)] transition-colors">
      {/* Sticky Top RPG HUD */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--surface-paper)]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5">
          {/* Brand & Campaign Title */}
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--ink-primary)] text-[var(--surface-paper)] shadow-xs">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-[var(--accent-green)]">
                {campaign.campusName} · 3D RPG Studio
              </div>
              <div className="font-serif text-base sm:text-lg font-bold leading-tight">
                {campaign.campaignTitle}
              </div>
            </div>
          </div>

          {/* RPG Stats Pill */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-paper-warm)] px-3 py-1">
              <Trophy className="h-3.5 w-3.5 text-amber-600" />
              <span className="font-bold">
                Lv.{rank.level} {rank.title}
              </span>
              <span className="font-mono text-[11px] text-[var(--accent-green)]">
                {progress.xp} XP
              </span>
            </div>

            <div className="hidden sm:flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-paper-warm)] px-3 py-1 font-semibold">
              <Award className="h-3.5 w-3.5 text-emerald-700" />
              <span>Rep {progress.reputation}</span>
            </div>

            <div className="flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-paper-warm)] px-3 py-1 font-semibold">
              <KeyRound className="h-3.5 w-3.5 text-[var(--accent-terracotta)]" />
              <span>{progress.discoveredClues.length} Clues</span>
            </div>
          </div>

          {/* Global Controls */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setView("roadmap")}
              className="inline-flex items-center gap-1.5 rounded-md bg-[var(--accent-green)] px-3 py-1.5 text-xs font-bold text-white shadow-xs hover:opacity-90"
            >
              <Map className="h-3.5 w-3.5" />
              <span>← Roadmap</span>
            </button>

            <button
              type="button"
              onClick={handleExportReport}
              title="Export Field Report (.md)"
              className="inline-flex items-center gap-1 rounded-md border border-[var(--border-strong)] px-2.5 py-1.5 text-xs font-bold hover:bg-black/5"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Report</span>
            </button>

            <button
              type="button"
              onClick={cycleTheme}
              title="Switch Theme"
              className="inline-flex items-center justify-center rounded-md border border-[var(--border-strong)] p-1.5 hover:bg-black/5"
            >
              <Palette className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* 7-Location Campus Navigation Strip */}
        <div className="border-t border-[var(--border-hairline)] bg-[var(--surface-paper-warm)]/80">
          <div className="mx-auto flex max-w-7xl items-center gap-1.5 overflow-x-auto px-4 py-2">
            {ALL_LOCATIONS.map((locId) => {
              const meta = LOCATION_META[locId];
              const isCurrent = progress.currentLocation === locId;
              const openInRoom =
                campaign.encounters.filter(
                  (e) => e.locationId === locId && !progress.solvedEncounters[e.id]?.correct
                ).length +
                campaign.gossipEntries.filter(
                  (g) => g.locationId === locId && !progress.heardGossip.includes(g.id)
                ).length;

              return (
                <button
                  key={locId}
                  type="button"
                  onClick={() => handleTravel(locId)}
                  className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                    isCurrent
                      ? "border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--surface-paper)] shadow-xs"
                      : "border-[var(--border-hairline)] bg-[var(--surface-paper)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  <span>{meta.shortName}</span>
                  {openInRoom > 0 && (
                    <span
                      className={`inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold ${
                        isCurrent
                          ? "bg-amber-400 text-[#14261f]"
                          : "bg-[var(--accent-terracotta)] text-white"
                      }`}
                    >
                      {openInRoom}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Content Grid: 3D Campus Viewport + Side Investigator Dock */}
      <main className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-4 p-4 lg:grid-cols-[1fr_340px]">
        {/* Left: 3D Campus Viewport + Location Banner + Quick Action Bar */}
        <section className="flex flex-col gap-3">
          {/* Location Title Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-paper)] px-4 py-3 shadow-xs">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-[var(--ink-muted)]">
                {locMeta.wing}
              </div>
              <h1 className="font-serif text-xl sm:text-2xl font-bold leading-tight">
                {locMeta.name}
              </h1>
              <p className="text-xs text-[var(--ink-secondary)]">{locMeta.tagline}</p>
            </div>
            <div className="text-right text-xs">
              <div className="font-bold text-[var(--accent-green)]">
                {solvedCount} / {totalEncounters} Deductions Solved
              </div>
              <div className="text-[11px] text-[var(--ink-muted)]">
                Est. {campaign.estimatedMinutes} min · {campaign.difficulty}
              </div>
            </div>
          </div>

          {/* 3D Interactive Scene */}
          <div className="h-[430px] sm:h-[500px] lg:h-[540px] w-full">
            <CampusScene3D
              location={progress.currentLocation}
              onSelectAction={handleSceneAction}
              badges={currentBadges}
            />
          </div>

          {/* Tactile Bottom Action Dock (opens dedicated full pages!) */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            <button
              type="button"
              onClick={() => navigateView("folder")}
              className="flex items-center justify-center gap-2 rounded-lg border border-[#b79458] bg-[#f4e5c3] px-3 py-2.5 text-xs font-bold text-[#3f2e12] shadow-xs hover:brightness-95"
            >
              <FolderOpen className="h-4 w-4" />
              <span>Case Folder</span>
            </button>

            <button
              type="button"
              onClick={() => navigateView("terminal")}
              className="flex items-center justify-center gap-2 rounded-lg border border-emerald-700/40 bg-[#0d1a1f] px-3 py-2.5 text-xs font-bold text-emerald-300 shadow-xs hover:brightness-110"
            >
              <Terminal className="h-4 w-4" />
              <span>Terminal</span>
            </button>

            <button
              type="button"
              onClick={() => navigateView("gossip")}
              className="flex items-center justify-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-paper)] px-3 py-2.5 text-xs font-bold hover:bg-[var(--surface-paper-warm)]"
            >
              <MessageCircle className="h-4 w-4 text-blue-600" />
              <span>Gossip</span>
            </button>

            <button
              type="button"
              onClick={() => navigateView("sidequest")}
              className="flex items-center justify-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-paper)] px-3 py-2.5 text-xs font-bold hover:bg-[var(--surface-paper-warm)]"
            >
              <Sparkles className="h-4 w-4 text-amber-600" />
              <span>Side Quests</span>
            </button>

            <button
              type="button"
              onClick={() => handleSceneAction("encounter")}
              className="col-span-2 sm:col-span-1 flex items-center justify-center gap-2 rounded-lg bg-[var(--ink-primary)] px-3 py-2.5 text-xs font-bold text-[var(--surface-paper)] shadow-xs hover:bg-[var(--accent-green)]"
            >
              <ShieldAlert className="h-4 w-4 text-amber-300" />
              <span>Solve Room</span>
            </button>
          </div>
        </section>

        {/* Right: Investigator Dossier Sidebar (Objectives, Clues, Badges & Notes) */}
        <aside className="flex flex-col gap-3">
          {/* Boss Victory Banner */}
          {progress.bossCompleted && (
            <div className="rounded-xl border border-emerald-600 bg-emerald-900 p-4 text-emerald-50 shadow-md">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
                <Trophy className="h-4 w-4" />
                Campaign Cleared!
              </div>
              <p className="mt-1 text-xs leading-relaxed">
                You survived the Boardroom Defense and cracked{" "}
                <strong>{campaign.campaignTitle}</strong>! Open{" "}
                <strong>Roadmap & JSON</strong> to generate Day 2.
              </p>
            </div>
          )}

          {/* Mission Roadmap Checklist */}
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-paper)] p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                <BookOpen className="h-3.5 w-3.5" />
                Workday Objectives
              </h2>
              <button
                type="button"
                onClick={() => navigateView("memo")}
                className="text-[11px] font-semibold text-[var(--accent-green)] underline"
              >
                Read Memo
              </button>
            </div>
            <div className="mt-2.5 space-y-2">
              {campaign.objectives.map((obj) => {
                const visited = progress.visitedLocations.includes(obj.locationId);
                return (
                  <button
                    key={obj.id}
                    type="button"
                    onClick={() => handleTravel(obj.locationId)}
                    className="flex w-full items-start gap-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-paper-warm)]/50 p-2.5 text-left transition hover:border-[var(--accent-green)]"
                  >
                    <span
                      className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${
                        visited ? "bg-[var(--accent-green)]" : "bg-[var(--border-strong)]"
                      }`}
                    />
                    <div>
                      <div className="text-xs font-bold">{obj.title}</div>
                      <div className="text-[11px] text-[var(--ink-muted)]">{obj.detail}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Clue Inventory */}
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-paper)] p-4 shadow-xs">
            <h2 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
              <KeyRound className="h-3.5 w-3.5" />
              Discovered Clues ({progress.discoveredClues.length})
            </h2>
            {progress.discoveredClues.length === 0 ? (
              <p className="mt-2 text-xs text-[var(--ink-muted)]">
                Click the <strong>Manila Case Folder</strong> or{" "}
                <strong>Workstation Monitor</strong> on your 3D desk to log your first clues.
              </p>
            ) : (
              <div className="mt-2.5 max-h-48 space-y-2 overflow-y-auto pr-1">
                {progress.discoveredClues.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-md border border-[var(--border-hairline)] bg-[var(--surface-paper-warm)]/60 p-2.5 text-xs"
                  >
                    <div className="font-bold text-[var(--accent-green)]">{c.title}</div>
                    <div className="mt-0.5 text-[11px] text-[var(--ink-secondary)]">
                      {c.detail}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Badges & Field Notes */}
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-paper)] p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                Field Notes & Badges
              </h2>
              <button
                type="button"
                onClick={() => {
                  const fresh = resetProgress(campaign.id);
                  setProgress(fresh);
                  showToast("Campaign progress reset.");
                }}
                className="inline-flex items-center gap-1 text-[11px] text-[var(--ink-muted)] hover:text-[var(--accent-terracotta)]"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            </div>

            {progress.unlockedBadges.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {progress.unlockedBadges.map((b) => (
                  <span
                    key={b}
                    className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-800"
                  >
                    <Award className="h-3 w-3" />
                    {b}
                  </span>
                ))}
              </div>
            )}

            <textarea
              rows={3}
              value={progress.notes}
              onChange={(e) =>
                updateProgress((prev) => ({ ...prev, notes: e.target.value }))
              }
              placeholder="Jot down IP addresses, Reynolds numbers, prime factors, or suspect alibis..."
              className="mt-2.5 w-full rounded-md border border-[var(--border-hairline)] bg-[var(--surface-paper-warm)]/60 p-2.5 text-xs focus:border-[var(--accent-green)] focus:outline-none"
            />
          </div>
        </aside>
      </main>

      {/* Live Toast Notification */}
      {toast && (
        <div className="fixed top-20 right-5 z-50 rounded-lg border border-emerald-500/40 bg-[#14261f] px-4 py-2.5 text-xs font-bold text-emerald-100 shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}
