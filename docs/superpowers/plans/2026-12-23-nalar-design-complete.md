# NALAR Design Completion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Complete NALAR’s main mobile and desktop screen designs and verify them against product and design docs.

**Architecture:** Edit the existing FigCraft document only, reuse its components and frames, and build each route-specific screen from its own relevant content. Make additional state frames only where layout or copy materially changes.

**Tech Stack:** FigCraft document, `docs/PRD.md`, `docs/feature-map.md`, `docs/design.md`.

**Spec:** `docs/superpowers/specs/2026-12-23-nalar-design-complete.md`

## Global Constraints
- Use only Archivo and the ten colors in `docs/design.md`.
- Keep specified sizes, line weights, radii, 44px targets, and input text at least 16px.
- Follow PRD F1–F8 and feature-map routes/copy; no invented product behavior.
- Preserve existing pages and components; do not modify application code.
- Sync the saved document to `nalar-design.figcraft` and verify matching MD5.

## Review Focus
- Long Indonesian error/help copy must fit at 390px and 1280px without clipping.
- Every missing-data/failed-AI state must say why and offer a real next action.
- Duplicated nav/date-strip instances must retain correct active state and destination label.
- Over-target uses “Lebih X kkal”, never negative calories.
- Chart missing days must say “tidak dicatat” and not be interpreted as zero.

---

### Task 1: Close existing mobile gaps and shared token violations

**Files:** Modify `nalar-design.figcraft` (pages 01/02).

- [ ] Add `/daftar`, `/mulai` steps 1/3, Catat Favorit/Manual, AI no-key recovery, Riwayat 30 hari/empty, and Berat insufficient-data mobile frames using matching existing mobile screens as a base.
- [ ] Add Model AI and Zona waktu rows to Saya.
- [ ] Fix API-key error arrow, over-target copy, Riwayat missed-day chart color, and remove every `Semi Bold` weight in favor of defined 400/500/700/800 weights.
- [ ] Set focus ring to 3px ink with 2px offset; turmeric only when focus is on ink.
- [ ] Screenshot representative mobile states and verify clipping, legibility, and 44px touch targets.

### Task 2: Complete desktop route parity

**Files:** Modify `nalar-design.figcraft` (page 03).

- [ ] Build route-specific desktop Masuk, Daftar, Mulai, Catat, Draf AI and Saya screens. Do not use Hari Ini/Label Gizi content as the final content of other routes.
- [ ] Align nav order Hari Ini, Riwayat, Catat, Berat, Saya and make active destination explicit.
- [ ] Include the no-key recovery path in Catat and editable AI draft in Draf.
- [ ] Screenshot desktop at 1280px and check content bounds and hierarchy.

### Task 3: Final audit and delivery

**Files:** Modify `nalar-design.figcraft`; verify `docs/design.md`, `docs/PRD.md`, `docs/feature-map.md`.

- [ ] Audit allowed colors, Archivo, sizes/weights, line/radius rules and touch targets.
- [ ] Screenshot representative normal, empty and error states at 390px and 1280px.
- [ ] Save the open FigCraft file and copy it to `/Users/haedarwezzer/Documents/NALAR/nalar-design.figcraft`.
- [ ] Verify identical MD5 and expected frame names/counts.
