# Campus Quest — Architecture Guide

**Campus Quest** is a 3D Tech-Campus Office RPG built with **Next.js (Static Export)**, **React**, **TypeScript**, **Tailwind CSS**, and **Three.js**. It follows the **Prompt-Driven JSON Studio** pattern so it runs with **\$0 server/API costs** and deploys statically to Vercel, Cloudflare Pages, Netlify, GitHub Pages, or itch.io for both PC and tablets.

## Folder Map

- `src/types/campaign.ts` — TypeScript schema for Campaigns, 7 Campus Locations, Folder Pages, Terminal Logs, Office Gossip, Side Quests, Encounters, and Player Progress.
- `src/lib/sampleCampaign.ts` — Built-in flagship 55-minute Day 1 campaign (**Operation Zeta Vortex**: RSA Prime Entropy, Navier-Stokes Reynolds Numbers, Bayes' Theorem Alert Fatigue, Evil Twin Wi-Fi, and Boardroom Defense).
- `src/lib/promptKit.ts` — The 5-node Duolingo-style Campus Roadmap and the engineered interview-first **Generator Prompt** that teaches any AI how to author new 45–60 minute RPG JSON campaigns.
- `src/lib/validator.ts` — Forgiving client-side JSON sanitizer (strips markdown fences, fixes smart quotes and trailing commas) and schema validator.
- `src/lib/storage.ts` — `localStorage` persistence for progress, custom JSON campaigns, live color themes, RPG rank calculation, and Markdown Field Report export.
- `src/components/CampusScene3D.tsx` — Pure Three.js interactive 3D diorama engine rendering all 7 clickable locations (`office`, `boardroom`, `watercooler`, `cafeteria`, `park`, `security_lab`, `math_lab`) with drag-to-orbit camera controls and projected tablet-friendly hotspot pins.
- `src/components/FolderModal.tsx` — Tactile manila Case Folder with clickable tabs, exhibits, formulas, tables, and page flipping.
- `src/components/TerminalModal.tsx` — Dark SOC & Telemetry Terminal for inspecting logs and unlocking forensic clues.
- `src/components/GossipAndSideQuestsModal.tsx` — Coworker dialogue, rumors vs. red herrings, and multi-step Side Quests with badges.
- `src/components/EncounterModal.tsx` — Deduction engine supporting Inference (MCQ), True/False, Multi-Select, and Numeric/Code Deduction with hints and detailed explanations.
- `src/components/RoadmapAndPromptModal.tsx` — Fixed progression roadmap, prompt customization/copy/download, and JSON paste/upload hydration.
- `src/components/CampusStudio.tsx` — Main application shell connecting the 3D scene, RPG HUD, modals, clue inventory, and notes.

## Running Locally (PC + Tablet on Same Wi-Fi)

```bash
npm install
npm run dev
```

Because `npm run dev` binds to `0.0.0.0`, you can open `http://localhost:3000` on your PC and `http://<your-pc-local-ip>:3000` on your tablet!

## Publishing for \$0 (Static Export)

```bash
npm run build
```

This creates a pure static `out/` folder ready to drop into **Cloudflare Pages**, **Netlify**, **Vercel**, **GitHub Pages**, or **itch.io** (HTML5).
