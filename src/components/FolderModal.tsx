"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  FileText,
  KeyRound,
  MapPin,
} from "lucide-react";
import type { CampaignJSON, CampusLocationId, PlayerProgress } from "@/types/campaign";
import { LOCATION_META } from "@/lib/storage";

interface FolderModalProps {
  campaign: CampaignJSON;
  progress: PlayerProgress;
  onClose: () => void;
  onMarkPageRead: (pageId: string) => void;
  onJumpLocation: (loc: CampusLocationId) => void;
}

export default function FolderModal({
  campaign,
  progress,
  onClose,
  onMarkPageRead,
  onJumpLocation,
}: FolderModalProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const pages = campaign.folderPages;
  const page = pages[activeIdx] ?? pages[0];

  if (!page) return null;
  const isPageCompleted = progress.readFolderPages.includes(page.id);

  return (
    <div className="min-h-screen flex flex-col bg-[#f4ecd8] text-[#1c241f]">
      {/* Sticky Full-Page Manila Folder Header */}
      <header className="sticky top-0 z-30 border-b border-[#d5c4a1] bg-[#ead9b7] shadow-xs">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2.5">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#14261f] px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-[#2d624d]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to 3D Campus
          </button>

          <div className="text-xs font-bold text-[#5c4b2c]">
            Manila Case Folder · {progress.readFolderPages.length}/{pages.length} Understood
          </div>
        </div>

        {/* Manila Folder Tabs */}
        <div className="mx-auto flex max-w-5xl items-center gap-2 overflow-x-auto px-4 pb-2">
          {pages.map((p, idx) => {
            const isRead = progress.readFolderPages.includes(p.id);
            const isActive = idx === activeIdx;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setActiveIdx(idx);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className={`flex items-center gap-1.5 whitespace-nowrap rounded-md border px-3 py-1.5 text-xs font-bold transition ${
                  isActive
                    ? "border-[#b79458] bg-[#f8f3e6] text-[#14261f] shadow-xs"
                    : "border-transparent bg-[#dfc99e]/70 text-[#5c4b2c] hover:bg-[#f2e7cf]"
                }`}
              >
                <span>{p.tabLabel}</span>
                {isRead && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Centered Dossier Sheet */}
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-3 py-5 sm:px-6">
        <div className="flex flex-1 flex-col overflow-hidden rounded-xl border-2 border-[#b79458] bg-[#f8f3e6] shadow-lg">

        {/* Provenance Strip + Explicit Mark as Understood Button */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e3d7be] bg-[#fcf9f2] px-6 py-2 text-xs text-[#645943]">
          <span className="flex items-center gap-1.5 font-mono uppercase tracking-wider">
            <FileText className="h-3.5 w-3.5" />
            {page.provenance}
          </span>
          <div className="flex items-center gap-2">
            <span className="rounded bg-[#ead9b7] px-2 py-0.5 font-semibold text-[#5c4b2c]">
              {page.category} · Page {activeIdx + 1}/{pages.length}
            </span>
            <button
              type="button"
              onClick={() => onMarkPageRead(page.id)}
              disabled={isPageCompleted}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-bold transition ${
                isPageCompleted
                  ? "border border-emerald-700/30 bg-emerald-100 text-emerald-900 cursor-default"
                  : "bg-[#2d624d] text-white shadow-xs hover:bg-[#1f4a39]"
              }`}
            >
              {isPageCompleted ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
                  Understood
                </>
              ) : (
                <>
                  <Circle className="h-3.5 w-3.5" />
                  Mark as Understood (+20 XP)
                </>
              )}
            </button>
          </div>
        </div>

        {/* Folder Page Content */}
        <div className="flex-1 overflow-y-auto px-6 py-6 sm:px-8">
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#14261f]">
            {page.title}
          </h2>
          <p className="mt-2 rounded border-l-4 border-[#2d624d] bg-[#eff5f1] px-4 py-2.5 text-sm font-medium text-[#213a30]">
            {page.summary}
          </p>

          <div className="mt-5 space-y-3.5 text-[15px] leading-relaxed text-[#2b3731]">
            {page.paragraphs.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>

          {page.calloutQuote && (
            <blockquote className="my-5 border-l-4 border-[#b45309] bg-[#fdf6e7] px-4 py-3 font-serif text-base italic text-[#4a3214]">
              {page.calloutQuote}
            </blockquote>
          )}

          {page.formulaBlock && (
            <div className="my-5 rounded-md border border-[#c7d6ce] bg-[#14261f] p-4 text-[#f8f6f0]">
              <div className="text-[11px] font-bold uppercase tracking-widest text-emerald-300">
                {page.formulaBlock.label}
              </div>
              <div className="mt-1.5 font-mono text-base sm:text-lg font-semibold text-amber-200">
                {page.formulaBlock.expression}
              </div>
              <div className="mt-2 text-xs text-emerald-100/85">
                {page.formulaBlock.note}
              </div>
            </div>
          )}

          {page.bulletPoints && page.bulletPoints.length > 0 && (
            <ul className="my-5 list-disc space-y-2 pl-5 text-sm text-[#2b3731]">
              {page.bulletPoints.map((bp, i) => (
                <li key={i}>{bp}</li>
              ))}
            </ul>
          )}

          {page.table && (
            <div className="my-5 overflow-x-auto rounded border border-[#d6ccb4] bg-white">
              <table className="w-full border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[#d6ccb4] bg-[#f1ead9]">
                    {page.table.headers.map((h, i) => (
                      <th key={i} className="px-3 py-2 font-bold uppercase tracking-wide text-[#4e432c]">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {page.table.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="border-b border-[#eee7d6] last:border-b-0">
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="px-3 py-2 font-mono text-xs sm:text-sm text-[#1f2924]">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Clue Unlocked Card */}
          {page.clueUnlocked && (
            <div
              className={`mt-6 flex items-start justify-between gap-3 rounded-md border p-3.5 ${
                isPageCompleted
                  ? "border-emerald-700/30 bg-emerald-50 text-emerald-950"
                  : "border-amber-700/30 bg-amber-50/70 text-amber-950"
              }`}
            >
              <div className="flex items-start gap-3">
                <KeyRound
                  className={`mt-0.5 h-5 w-5 shrink-0 ${
                    isPageCompleted ? "text-emerald-700" : "text-amber-700"
                  }`}
                />
                <div className="text-sm">
                  <div className="font-bold">
                    {isPageCompleted
                      ? `Clue Logged: ${page.clueUnlocked.title}`
                      : `Evidence Clue Ready: ${page.clueUnlocked.title}`}
                  </div>
                  <div className="mt-0.5 opacity-90">
                    {isPageCompleted
                      ? page.clueUnlocked.detail
                      : "Click 'Mark as Understood' to log this exhibit clue to your inventory and earn +20 XP."}
                  </div>
                </div>
              </div>
              {!isPageCompleted && (
                <button
                  type="button"
                  onClick={() => onMarkPageRead(page.id)}
                  className="shrink-0 rounded-md bg-[#2d624d] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1f4a39]"
                >
                  Mark Understood
                </button>
              )}
            </div>
          )}

          {page.locationHint && (
            <div className="mt-4 flex items-center justify-between rounded border border-[#d6ccb4] bg-[#f3ecdc] px-4 py-2.5 text-xs">
              <span>
                <strong>Recommended Campus Location:</strong>{" "}
                {LOCATION_META[page.locationHint].name}
              </span>
              <button
                type="button"
                onClick={() => {
                  onJumpLocation(page.locationHint!);
                  onClose();
                }}
                className="inline-flex items-center gap-1 rounded bg-[#14261f] px-3 py-1.5 font-bold text-white hover:bg-[#2d624d]"
              >
                <MapPin className="h-3.5 w-3.5" />
                Go There
              </button>
            </div>
          )}
        </div>

        {/* Page Flipping Footer */}
        <div className="flex items-center justify-between border-t border-[#d5c4a1] bg-[#ead9b7] px-5 py-3">
          <button
            type="button"
            disabled={activeIdx === 0}
            onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-1 rounded border border-[#9e7e46] bg-[#f8f3e6] px-3.5 py-1.5 text-xs font-bold text-[#14261f] disabled:opacity-40 hover:bg-white"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous Page
          </button>

          <div className="text-xs font-semibold text-[#5c4b2c]">
            Read {progress.readFolderPages.length} / {pages.length} Exhibits
          </div>

          <button
            type="button"
            disabled={activeIdx === pages.length - 1}
            onClick={() => {
              setActiveIdx((i) => Math.min(pages.length - 1, i + 1));
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="inline-flex items-center gap-1 rounded bg-[#14261f] px-3.5 py-1.5 text-xs font-bold text-white disabled:opacity-40 hover:bg-[#2d624d]"
          >
            Next Page
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
        </div>
      </main>
    </div>
  );
}
