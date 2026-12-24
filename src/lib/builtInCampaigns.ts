import type { CampaignJSON } from "@/types/campaign";
import { DAY_1_CAMPAIGN } from "@/lib/sampleCampaign";
import { WORLD_1_DAYS_2_TO_5 } from "@/lib/campaigns/world1Days2to5";
import { WORLD_2_DAYS_1_TO_5 } from "@/lib/campaigns/world2Days1to5";
import { WORLD_3_DAYS_1_TO_5 } from "@/lib/campaigns/world3Days1to5";
import { WORLD_4_DAYS_1_TO_5 } from "@/lib/campaigns/world4Days1to5";
import { WORLD_5_DAYS_1_TO_5 } from "@/lib/campaigns/world5Days1to5";
import { WORLD_6_DAYS_1_TO_5 } from "@/lib/campaigns/world6Days1to5";

export const BUILT_IN_CAMPAIGNS: Record<string, CampaignJSON> = {
  "day-1-zeta-vortex": DAY_1_CAMPAIGN,
  ...WORLD_1_DAYS_2_TO_5,
  ...WORLD_2_DAYS_1_TO_5,
  ...WORLD_3_DAYS_1_TO_5,
  ...WORLD_4_DAYS_1_TO_5,
  ...WORLD_5_DAYS_1_TO_5,
  ...WORLD_6_DAYS_1_TO_5,
};
