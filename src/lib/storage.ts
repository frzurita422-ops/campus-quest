import type { CampaignJSON, CampusLocationId, PlayerProgress, ThemeId } from "@/types/campaign";

const PROGRESS_PREFIX = "campus_quest_progress_v1_";
const CUSTOM_CAMPAIGNS_KEY = "campus_quest_custom_campaigns_v1";
const COMPLETED_DAYS_KEY = "campus_quest_completed_days_v1";
const THEME_KEY = "campus_quest_theme_v1";

export function loadCompletedDays(): Record<string, boolean> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(COMPLETED_DAYS_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, boolean>;
  } catch {
    return {};
  }
}

export function saveCompletedDays(map: Record<string, boolean>): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(COMPLETED_DAYS_KEY, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}

export function createInitialProgress(campaignId: string): PlayerProgress {
  return {
    campaignId,
    currentLocation: "office",
    visitedLocations: ["office"],
    readFolderPages: [],
    inspectedTerminals: [],
    heardGossip: [],
    discoveredClues: [],
    solvedEncounters: {},
    completedSideQuests: [],
    unlockedBadges: [],
    xp: 0,
    reputation: 10,
    notes: "",
    bossCompleted: false,
  };
}

export function loadProgress(campaignId: string): PlayerProgress {
  if (typeof window === "undefined") return createInitialProgress(campaignId);
  try {
    const raw = window.localStorage.getItem(PROGRESS_PREFIX + campaignId);
    if (!raw) return createInitialProgress(campaignId);
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    return {
      ...createInitialProgress(campaignId),
      ...parsed,
      campaignId,
    };
  } catch {
    return createInitialProgress(campaignId);
  }
}

export function saveProgress(progress: PlayerProgress): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PROGRESS_PREFIX + progress.campaignId, JSON.stringify(progress));
  } catch {
    // Ignore quota errors in private browsing
  }
}

export function resetProgress(campaignId: string): PlayerProgress {
  const fresh = createInitialProgress(campaignId);
  saveProgress(fresh);
  return fresh;
}

export function loadCustomCampaigns(): Record<string, CampaignJSON> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(CUSTOM_CAMPAIGNS_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, CampaignJSON>;
  } catch {
    return {};
  }
}

export function saveCustomCampaign(slotId: string, campaign: CampaignJSON): void {
  if (typeof window === "undefined") return;
  try {
    const existing = loadCustomCampaigns();
    existing[slotId] = campaign;
    window.localStorage.setItem(CUSTOM_CAMPAIGNS_KEY, JSON.stringify(existing));
  } catch {
    // Ignore storage errors
  }
}

export function loadTheme(): ThemeId {
  if (typeof window === "undefined") return "campus-paper";
  const val = window.localStorage.getItem(THEME_KEY);
  if (val === "midnight-soc" || val === "sage-archive" || val === "campus-paper") {
    return val;
  }
  return "campus-paper";
}

export function saveTheme(theme: ThemeId): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(THEME_KEY, theme);
}

export function computeRank(xp: number): { level: number; title: string; nextXp: number; pct: number } {
  const ranks = [
    { min: 0, title: "Campus Intern" },
    { min: 250, title: "Junior Systems Analyst" },
    { min: 550, title: "Incident Investigator" },
    { min: 900, title: "Senior Threat Mathematician" },
    { min: 1350, title: "Principal Research Architect" },
    { min: 1850, title: "Chief Campus Fellow" },
  ];

  let idx = 0;
  for (let i = 0; i < ranks.length; i++) {
    if (xp >= ranks[i].min) idx = i;
  }
  const current = ranks[idx];
  const next = ranks[idx + 1];
  const nextXp = next ? next.min : current.min + 500;
  const span = next ? next.min - current.min : 500;
  const pct = Math.min(100, Math.round(((xp - current.min) / span) * 100));

  return {
    level: idx + 1,
    title: current.title,
    nextXp,
    pct,
  };
}

export const LOCATION_META: Record<
  CampusLocationId,
  { name: string; shortName: string; wing: string; tagline: string; accent: string }
> = {
  office: {
    name: "Your Desk & Office",
    shortName: "Office",
    wing: "Building A — Floor 4",
    tagline: "Review the manila case folder, check your workstation, and plan your route.",
    accent: "#2d624d",
  },
  boardroom: {
    name: "Executive Boardroom",
    shortName: "Boardroom",
    wing: "Building A — Floor 8",
    tagline: "Present verified deductions to leadership and survive cross-examination.",
    accent: "#8a5a19",
  },
  watercooler: {
    name: "Water Cooler Lounge",
    shortName: "Water Cooler",
    wing: "Building A — Atrium",
    tagline: "Catch whispered office gossip, subtle contradictions, and unexpected leads.",
    accent: "#2563eb",
  },
  cafeteria: {
    name: "Helios Campus Cafeteria",
    shortName: "Cafeteria",
    wing: "Commons Pavilion",
    tagline: "Grab espresso, overhear lunch-table rumors, and pick up rewarding side quests.",
    accent: "#b45309",
  },
  park: {
    name: "Campus Park & Courtyard",
    shortName: "Campus Park",
    wing: "Central Green",
    tagline: "Step outside to connect departments, spot anomalies, and solve outdoor riddles.",
    accent: "#15803d",
  },
  security_lab: {
    name: "Cybersecurity SOC & Server Room",
    shortName: "Security SOC",
    wing: "Building B — Vault",
    tagline: "Inspect firewall logs, packet captures, cryptographic keys, and intrusion alerts.",
    accent: "#b91c1c",
  },
  math_lab: {
    name: "Applied Math & Research Lab",
    shortName: "Math Lab",
    wing: "Building C — Observatory",
    tagline: "Analyze prime distributions, fluid dynamics, probability models, and proofs.",
    accent: "#6d28d9",
  },
  chem_lab: {
    name: "Physics & Chemistry Wet Lab",
    shortName: "Chem & Phys Lab",
    wing: "Quantum Wing — Lab 204",
    tagline: "Inspect optical benches, pressurized vessels, stoichiometry flasks, and fume hoods.",
    accent: "#0284c7",
  },
  bio_greenhouse: {
    name: "Biology & Ecology Greenhouse",
    shortName: "Bio Greenhouse",
    wing: "Eden Conservatory",
    tagline: "Monitor bioreactors, botanical specimens, watershed sensors, and genetic diversity.",
    accent: "#16a34a",
  },
  design_studio: {
    name: "VibeCoder Design & Ship Studio",
    shortName: "Vibe Studio",
    wing: "Prism Loft — Floor 6",
    tagline: "Build modern UI systems, audit live deployments, and ship AI-assisted web products.",
    accent: "#db2777",
  },
};

export function exportFieldReportMarkdown(campaign: CampaignJSON, progress: PlayerProgress): string {
  const rank = computeRank(progress.xp);
  const solvedCount = Object.values(progress.solvedEncounters).filter((e) => e.correct).length;
  const totalEncounters = campaign.encounters.length;

  const lines: string[] = [
    `# Campus Quest Field Report: ${campaign.campaignTitle}`,
    ``,
    `- **Campus:** ${campaign.campusName}`,
    `- **Role:** ${campaign.roleTitle}`,
    `- **Rank Achieved:** Level ${rank.level} — ${rank.title} (${progress.xp} XP | ${progress.reputation} Rep)`,
    `- **Encounters Solved:** ${solvedCount} / ${totalEncounters}`,
    `- **Side Quests Completed:** ${progress.completedSideQuests.length} / ${campaign.sideQuests.length}`,
    `- **Badges Earned:** ${progress.unlockedBadges.length > 0 ? progress.unlockedBadges.join(", ") : "None yet"}`,
    ``,
    `## Discovered Clues (${progress.discoveredClues.length})`,
    ...progress.discoveredClues.map((c) => `- **${c.title}** _(${c.source})_: ${c.detail}`),
    ``,
    `## Key Concepts & Deductions Mastered`,
    ...campaign.encounters
      .filter((e) => progress.solvedEncounters[e.id]?.correct)
      .map(
        (e) =>
          `### ${e.title} [${e.conceptTag}]\n- **Location:** ${LOCATION_META[e.locationId].name}\n- **Takeaway:** ${e.explanation}\n`
      ),
    ``,
    `## Investigator Field Notes`,
    progress.notes.trim() ? progress.notes.trim() : "_No manual notes recorded._",
  ];

  return lines.join("\n");
}
