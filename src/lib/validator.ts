import type { CampaignJSON, CampusLocationId, EncounterQuestion } from "@/types/campaign";

const VALID_LOCATIONS: Set<CampusLocationId> = new Set([
  "office",
  "boardroom",
  "watercooler",
  "cafeteria",
  "park",
  "security_lab",
  "math_lab",
  "chem_lab",
  "bio_greenhouse",
  "design_studio",
]);

export interface ValidationResult {
  ok: boolean;
  campaign?: CampaignJSON;
  errors: string[];
  warnings: string[];
}

/**
 * Forgiving sanitizer for AI-generated JSON:
 * strips markdown code fences, prose wrappers, smart quotes, and trailing commas.
 */
export function sanitizeRawJson(raw: string): string {
  let text = raw.trim();

  // Strip ```json ... ``` or ``` ... ```
  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch && fenceMatch[1]) {
    text = fenceMatch[1].trim();
  }

  // Extract outermost JSON object if stray prose surrounds it
  const firstBrace = text.indexOf("{");
  const lastBrace = text.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    text = text.slice(firstBrace, lastBrace + 1);
  }

  // Replace smart quotes with straight quotes
  text = text
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2018\u2019]/g, "'");

  // Remove trailing commas before } or ]
  text = text.replace(/,\s*([}\]])/g, "$1");

  return text;
}

function normalizeLocation(loc: unknown): CampusLocationId {
  if (typeof loc === "string" && VALID_LOCATIONS.has(loc as CampusLocationId)) {
    return loc as CampusLocationId;
  }
  return "office";
}

export function parseAndValidateCampaign(raw: string): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!raw || !raw.trim()) {
    return { ok: false, errors: ["Input is empty. Paste a JSON campaign or drop a .json file."], warnings };
  }

  const cleaned = sanitizeRawJson(raw);
  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(cleaned) as Record<string, unknown>;
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Invalid JSON syntax";
    return {
      ok: false,
      errors: [
        `Could not parse JSON: ${msg}. Make sure the AI finished outputting the entire JSON object without cutting off.`,
      ],
      warnings,
    };
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { ok: false, errors: ["Root JSON value must be an object { ... }."], warnings };
  }

  if (typeof parsed.campaignTitle !== "string" || !parsed.campaignTitle.trim()) {
    errors.push('Missing required string field: "campaignTitle".');
  }
  if (!Array.isArray(parsed.folderPages) || parsed.folderPages.length === 0) {
    errors.push('Missing required non-empty array: "folderPages".');
  }
  if (!Array.isArray(parsed.encounters) || parsed.encounters.length === 0) {
    errors.push('Missing required non-empty array: "encounters".');
  }

  if (errors.length > 0) {
    return { ok: false, errors, warnings };
  }

  const rawEncounters = parsed.encounters as EncounterQuestion[];
  const sanitizedEncounters: EncounterQuestion[] = rawEncounters.map((enc, idx) => {
    const loc = normalizeLocation(enc.locationId);
    if (loc !== enc.locationId) {
      warnings.push(`Encounter #${idx + 1} had unknown location "${String(enc.locationId)}", mapped to "office".`);
    }
    return {
      ...enc,
      id: enc.id || `enc-${idx + 1}`,
      locationId: loc,
      questType: enc.questType || "main",
      type: enc.type || "inference",
      difficulty: enc.difficulty || "Hard",
      xpReward: typeof enc.xpReward === "number" ? enc.xpReward : 120,
      reputationReward: typeof enc.reputationReward === "number" ? enc.reputationReward : 15,
      hint: enc.hint || "Review the Case Folder exhibits and cross-check timestamps in the Terminal.",
      explanation: enc.explanation || "Deduction verified against campus records.",
      conceptTag: enc.conceptTag || "Critical Reasoning",
    };
  });

  const campaign: CampaignJSON = {
    schemaVersion: typeof parsed.schemaVersion === "string" ? parsed.schemaVersion : "1.0",
    id: typeof parsed.id === "string" && parsed.id.trim() ? parsed.id : `custom-${Date.now()}`,
    campusName: typeof parsed.campusName === "string" ? parsed.campusName : "Helios Research Campus",
    campaignTitle: String(parsed.campaignTitle),
    subtitle: typeof parsed.subtitle === "string" ? parsed.subtitle : "Interactive 3D Campus Investigation",
    roleTitle: typeof parsed.roleTitle === "string" ? parsed.roleTitle : "Systems & Research Analyst",
    domainTags: Array.isArray(parsed.domainTags) ? parsed.domainTags.map(String) : ["Cybersecurity", "Applied Math"],
    estimatedMinutes: typeof parsed.estimatedMinutes === "number" ? parsed.estimatedMinutes : 50,
    difficulty: (parsed.difficulty as CampaignJSON["difficulty"]) || "Advanced",
    openingMemo:
      parsed.openingMemo && typeof parsed.openingMemo === "object"
        ? (parsed.openingMemo as CampaignJSON["openingMemo"])
        : {
            from: "Director of Operations",
            subject: String(parsed.campaignTitle),
            date: "Monday, 08:30 AM",
            body: "Review the case folder on your desk, inspect the campus labs, and report your findings in the Boardroom.",
          },
    objectives: Array.isArray(parsed.objectives)
      ? (parsed.objectives as CampaignJSON["objectives"]).map((o, i) => ({
          ...o,
          id: o.id || `obj-${i + 1}`,
          locationId: normalizeLocation(o.locationId),
        }))
      : [],
    folderPages: (parsed.folderPages as CampaignJSON["folderPages"]).map((p, i) => ({
      ...p,
      id: p.id || `page-${i + 1}`,
      tabLabel: p.tabLabel || `Exhibit ${i + 1}`,
      locationHint: p.locationHint ? normalizeLocation(p.locationHint) : undefined,
      paragraphs: Array.isArray(p.paragraphs) ? p.paragraphs : [],
    })),
    terminalEntries: Array.isArray(parsed.terminalEntries)
      ? (parsed.terminalEntries as CampaignJSON["terminalEntries"]).map((t, i) => ({
          ...t,
          id: t.id || `term-${i + 1}`,
          locationId: normalizeLocation(t.locationId),
          outputLines: Array.isArray(t.outputLines) ? t.outputLines : [],
        }))
      : [],
    gossipEntries: Array.isArray(parsed.gossipEntries)
      ? (parsed.gossipEntries as CampaignJSON["gossipEntries"]).map((g, i) => ({
          ...g,
          id: g.id || `gossip-${i + 1}`,
          locationId: normalizeLocation(g.locationId),
          dialogue: Array.isArray(g.dialogue) ? g.dialogue : [],
        }))
      : [],
    sideQuests: Array.isArray(parsed.sideQuests)
      ? (parsed.sideQuests as CampaignJSON["sideQuests"]).map((sq, i) => ({
          ...sq,
          id: sq.id || `sq-${i + 1}`,
          locationId: normalizeLocation(sq.locationId),
          encounterIds: Array.isArray(sq.encounterIds) ? sq.encounterIds : [],
        }))
      : [],
    encounters: sanitizedEncounters,
  };

  if (campaign.terminalEntries.length === 0) {
    warnings.push("No terminalEntries provided — Workstation Terminal will show an empty inbox.");
  }
  if (campaign.gossipEntries.length === 0) {
    warnings.push("No gossipEntries provided — Water Cooler & Cafeteria gossip will be quiet.");
  }

  return { ok: true, campaign, errors, warnings };
}
