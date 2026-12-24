export type CampusLocationId =
  | "office"
  | "boardroom"
  | "watercooler"
  | "cafeteria"
  | "park"
  | "security_lab"
  | "math_lab"
  | "chem_lab"
  | "bio_greenhouse"
  | "design_studio";

export type EncounterType =
  | "inference"
  | "true_false"
  | "multi_select"
  | "deduction_code";

export type ThemeId = "campus-paper" | "midnight-soc" | "sage-archive";

export interface RoadmapUnit {
  id: string;
  worldId: string;
  order: number;
  phaseLabel: string;
  prerequisiteDay?: number;
  title: string;
  subtitle: string;
  domain: string;
  estimatedMinutes: number;
  difficulty: "Foundational" | "Intermediate" | "Advanced" | "Expert";
  skills: string[];
  promptSeed: string;
  isBuiltIn?: boolean;
}

export interface WorldTrack {
  id: string;
  name: string;
  campusName: string;
  domain: string;
  description: string;
  days: RoadmapUnit[];
}

export interface FolderTable {
  headers: string[];
  rows: string[][];
}

export interface FolderPage {
  id: string;
  tabLabel: string;
  title: string;
  category: string;
  locationHint?: CampusLocationId;
  provenance: string;
  summary: string;
  paragraphs: string[];
  calloutQuote?: string;
  bulletPoints?: string[];
  formulaBlock?: {
    label: string;
    expression: string;
    note: string;
  };
  table?: FolderTable;
  clueUnlocked?: {
    id: string;
    title: string;
    detail: string;
  };
}

export interface TerminalEntry {
  id: string;
  filename: string;
  locationId: CampusLocationId;
  classification: string;
  timestamp: string;
  command: string;
  outputLines: string[];
  analysisTip: string;
  clueUnlocked?: {
    id: string;
    title: string;
    detail: string;
  };
}

export interface GossipPsychology {
  behavioralCue: string;
  subtextQuestion: string;
  options: string[];
  correctIndex: number;
  psychInsight: string;
  conceptTag: string;
}

export interface GossipEntry {
  id: string;
  locationId: CampusLocationId;
  speaker: string;
  role: string;
  avatarColor: string;
  vibe: "Whisper" | "Warning" | "Rumor" | "Insider Tip" | "Red Herring";
  openingLine: string;
  dialogue: string[];
  isRedHerring?: boolean;
  unlocksSideQuestId?: string;
  psychology?: GossipPsychology;
  clueUnlocked?: {
    id: string;
    title: string;
    detail: string;
  };
}

export interface EncounterQuestion {
  id: string;
  locationId: CampusLocationId;
  questType: "main" | "side" | "boss";
  sideQuestId?: string;
  title: string;
  scenario: string;
  type: EncounterType;
  difficulty: "Medium" | "Hard" | "Expert";
  xpReward: number;
  reputationReward: number;
  requiredClues?: string[];
  /** For inference & multi_select */
  options?: string[];
  /** For inference (single index) */
  correctIndex?: number;
  /** For true_false */
  correctBoolean?: boolean;
  /** For multi_select (array of correct indices) */
  correctIndices?: number[];
  /** For deduction_code (case-insensitive string or number match) */
  acceptedAnswers?: string[];
  inputPlaceholder?: string;
  hint: string;
  explanation: string;
  conceptTag: string;
  clueUnlocked?: {
    id: string;
    title: string;
    detail: string;
  };
}

export interface SideQuest {
  id: string;
  title: string;
  locationId: CampusLocationId;
  giver: string;
  giverRole: string;
  briefing: string;
  estimatedMinutes: number;
  xpBonus: number;
  reputationBonus: number;
  rewardBadge: string;
  encounterIds: string[];
}

export interface CampusHotspotMeta {
  id: string;
  locationId: CampusLocationId;
  label: string;
  description: string;
  action: "folder" | "terminal" | "gossip" | "encounter" | "map" | "sidequest";
  targetId?: string;
}

export interface CampaignJSON {
  schemaVersion: string;
  id: string;
  campusName: string;
  campaignTitle: string;
  subtitle: string;
  roleTitle: string;
  domainTags: string[];
  estimatedMinutes: number;
  difficulty: "Foundational" | "Intermediate" | "Advanced" | "Expert";
  openingMemo: {
    from: string;
    subject: string;
    date: string;
    body: string;
  };
  objectives: {
    id: string;
    title: string;
    locationId: CampusLocationId;
    detail: string;
  }[];
  folderPages: FolderPage[];
  terminalEntries: TerminalEntry[];
  gossipEntries: GossipEntry[];
  sideQuests: SideQuest[];
  encounters: EncounterQuestion[];
}

export interface PlayerProgress {
  campaignId: string;
  currentLocation: CampusLocationId;
  visitedLocations: CampusLocationId[];
  readFolderPages: string[];
  inspectedTerminals: string[];
  heardGossip: string[];
  discoveredClues: { id: string; title: string; detail: string; source: string }[];
  solvedEncounters: Record<
    string,
    {
      correct: boolean;
      attempts: number;
      xpEarned: number;
      answeredAt: string;
    }
  >;
  completedSideQuests: string[];
  unlockedBadges: string[];
  xp: number;
  reputation: number;
  notes: string;
  bossCompleted: boolean;
}
