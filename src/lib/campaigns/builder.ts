import type { CampaignJSON } from "@/types/campaign";

interface MiniCampaignSpec {
  id: string;
  campusName: string;
  campaignTitle: string;
  subtitle: string;
  roleTitle: string;
  domainTags: string[];
  estimatedMinutes: number;
  difficulty: CampaignJSON["difficulty"];
  from: string;
  date: string;
  memoBody: string;
  exhibits: {
    tab: string;
    title: string;
    category: string;
    loc: CampaignJSON["objectives"][0]["locationId"];
    summary: string;
    body: string[];
    formula?: { label: string; expression: string; note: string };
    table?: { headers: string[]; rows: string[][] };
    clue: { id: string; title: string; detail: string };
  }[];
  terminals: {
    filename: string;
    loc: CampaignJSON["objectives"][0]["locationId"];
    classification: string;
    command: string;
    lines: string[];
    tip: string;
    clue: { id: string; title: string; detail: string };
  }[];
  gossip: {
    loc: "watercooler" | "cafeteria" | "park";
    speaker: string;
    role: string;
    color: string;
    vibe: "Whisper" | "Warning" | "Rumor" | "Insider Tip" | "Red Herring";
    opening: string;
    lines: string[];
    isRedHerring?: boolean;
    unlocksSideQuestId?: string;
    psych: {
      cue: string;
      q: string;
      opts: string[];
      correct: number;
      insight: string;
      tag: string;
    };
    clue?: { id: string; title: string; detail: string };
  }[];
  sideQuests: {
    id: string;
    title: string;
    loc: "watercooler" | "cafeteria" | "park";
    giver: string;
    role: string;
    briefing: string;
    badge: string;
    encounterIds: string[];
  }[];
  encounters: CampaignJSON["encounters"];
}

export function buildStructuredCampaign(spec: MiniCampaignSpec): CampaignJSON {
  return {
    schemaVersion: "1.0",
    id: spec.id,
    campusName: spec.campusName,
    campaignTitle: spec.campaignTitle,
    subtitle: spec.subtitle,
    roleTitle: spec.roleTitle,
    domainTags: spec.domainTags,
    estimatedMinutes: spec.estimatedMinutes,
    difficulty: spec.difficulty,
    openingMemo: {
      from: spec.from,
      subject: `MISSION BRIEF: ${spec.campaignTitle}`,
      date: spec.date,
      body: spec.memoBody,
    },
    objectives: [
      {
        id: `${spec.id}-obj-1`,
        title: "Study Case Folder Exhibits & Log Clues",
        locationId: "office",
        detail: "Read each exhibit and press 'Mark as Understood' to log key evidence.",
      },
      {
        id: `${spec.id}-obj-2`,
        title: "Audit Telemetry & Lab Instruments",
        locationId: spec.terminals[0]?.loc ?? "security_lab",
        detail: "Analyze logs, run calculations, and verify anomalies in the specialized lab.",
      },
      {
        id: `${spec.id}-obj-3`,
        title: "Read Behavioral Subtext Across Campus",
        locationId: "cafeteria",
        detail: "Visit Water Cooler, Cafeteria & Campus Park to separate truth from red herrings.",
      },
      {
        id: `${spec.id}-obj-4`,
        title: "Complete the Executive Boardroom Defense",
        locationId: "boardroom",
        detail: "Synthesize every verified clue and defend your final blueprint.",
      },
    ],
    folderPages: spec.exhibits.map((ex, i) => ({
      id: `${spec.id}-p-${i + 1}`,
      tabLabel: ex.tab,
      title: ex.title,
      category: ex.category,
      locationHint: ex.loc,
      provenance: `${spec.campusName} Archive · Ref #${spec.id.toUpperCase()}-0${i + 1}`,
      summary: ex.summary,
      paragraphs: ex.body,
      formulaBlock: ex.formula,
      table: ex.table,
      clueUnlocked: ex.clue,
    })),
    terminalEntries: spec.terminals.map((t, i) => ({
      id: `${spec.id}-t-${i + 1}`,
      filename: t.filename,
      locationId: t.loc,
      classification: t.classification,
      timestamp: "09:15:00 UTC",
      command: t.command,
      outputLines: t.lines,
      analysisTip: t.tip,
      clueUnlocked: t.clue,
    })),
    gossipEntries: spec.gossip.map((g, i) => ({
      id: `${spec.id}-g-${i + 1}`,
      locationId: g.loc,
      speaker: g.speaker,
      role: g.role,
      avatarColor: g.color,
      vibe: g.vibe,
      openingLine: g.opening,
      dialogue: g.lines,
      isRedHerring: g.isRedHerring,
      unlocksSideQuestId: g.unlocksSideQuestId,
      psychology: {
        behavioralCue: g.psych.cue,
        subtextQuestion: g.psych.q,
        options: g.psych.opts,
        correctIndex: g.psych.correct,
        psychInsight: g.psych.insight,
        conceptTag: g.psych.tag,
      },
      clueUnlocked: g.clue,
    })),
    sideQuests: spec.sideQuests.map((sq) => ({
      id: sq.id,
      title: sq.title,
      locationId: sq.loc,
      giver: sq.giver,
      giverRole: sq.role,
      briefing: sq.briefing,
      estimatedMinutes: 10,
      xpBonus: 180,
      reputationBonus: 20,
      rewardBadge: sq.badge,
      encounterIds: sq.encounterIds,
    })),
    encounters: spec.encounters,
  };
}
