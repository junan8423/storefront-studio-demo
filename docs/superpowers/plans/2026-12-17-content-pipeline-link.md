# 3번 콘텐츠 파이프라인 연동 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Export v0.2 site requests (`cafe24_banner`, `cafe24_detail`) and import approved results byte-for-byte.

**Architecture:** A DOM-free kit `creative.js` (browser global `StudioCreativeKit` + `module.exports`) holds request building, v0.2 checks, image header sniffing, SHA-256 and data normalization. `creative-ui.js` renders a new "콘텐츠" tab. The engine keeps `project.creative` and section `id`s through `normalize()` and strips `creative` from the store build. `banner-ui.js` prefers an applied original over the canvas render.

**Tech Stack:** Vanilla JS (no build, no dependencies), Web Crypto (`crypto.subtle.digest`), `node --test` (Node 24 built-ins), Python Playwright for browser checks.

**Spec:** `docs/superpowers/specs/2026-12-17-content-pipeline-link-design.md`, 3번 README v0.2 (outside the repo).

## Global Constraints

- `schemaVersion: "0.2"`, `request_source: "site"`, ids match `^[a-z0-9][a-z0-9_-]{0,63}$` (lowercase on export).
- Site slots: `channel: "cafe24"`, `safe_area_owner: "site"`, no `utm` / `tracking` / `variant`, links without `utm_*` · `gclid` · `fbclid` · `msclkid` · `ttclid`.
- Times: Storefront `YYYY-MM-DDTHH:MM` → `YYYY-MM-DDTHH:MM:00+09:00`, `timeZone: "Asia/Seoul"`.
- Safe area px = `ceil(round(side × ratio, 3 decimals))`.
- Detail photos: `placement: "detail-photo"`, `asset_type: "detail_image"`, `text_in_image: false`, `min_width_px: 860`, `min_height_px: ceil(860 × h / w)`, mime PNG or JPEG.
- Storage cap: data URL ≤ 3,800,000 chars (section `pic()` limit); larger files are refused with a message.
- No resize, crop, re-encode or format change on import.

## Review Focus

- Result for an older `revision` than the last export → shown, never applied.
- Section reordered or item title changed after export → slot refused with a message, nothing written.
- Same file path claimed by two slots, or a path missing from the chosen folder → slot refused.
- Banner copy edited after the original was applied → warning in the banner checks, ZIP still uses the original.
- Duplicated section must not inherit the id of its source.

---

### Task 1: Kit `creative.js` + Node tests

**Files:** Create `creative.js`, `tests/creative.test.js`.

**Interfaces (produces):** `StudioCreativeKit()` → `{ID, toId, ceilPx, stamp, sniff(bytes) → {mime,width,height}|null, sha256(bytes) → Promise<hex>, siteLink(url) → string, bannerSlots(p, banner, sizes, kit) → slot[], detailPhotos(p, product, sectionsKit) → pick[], detailSlot(p, product, pick) → slot, buildRequest(p, {banner, sizes, product, picks, dueAt, bannerKit, sectionsKit}) → {request, record}, checkRequest(req) → string[], checkResult(result, record, files: Map<path, Uint8Array>) → Promise<{errors, slots:[{slotId, ok, apply, problems, file}]}>, normalize(source, {clean,id}) → creative, CAP}`.

- [ ] Tests: request from a normalized project validates with `checkRequest` → `[]`; PC 1920×650 safe area `{78,336,78,336}`; 1080×1350 block → `203` top; detail 4:5 → `min_height_px 1075`; result round trip with real PNG bytes → slot `apply: true`; sha mismatch, wrong dimensions, older revision, `review.pending` → `apply: false` with a problem; data URL over cap → refused.
- [ ] Run `node --test tests/` → pass. Commit.

### Task 2: Data model (engine, sections, sections-ui)

**Files:** Modify `engine.js` (load kit, `out.creative`, strip in `build`), `sections.js` (`normalize` keeps a valid `id`), `sections-ui.js` (duplicate clears `id`).

- [ ] `node tools/shop.js` output identical to committed `shop/index.html`; Node test: `normalize` keeps `creative` and section `id`, `build()` HTML does not contain `creative`. Commit.

### Task 3: "콘텐츠" tab (`creative-ui.js`, `index.html`, `design.js` tips, `studio.js` renderer, `studio.css`)

- [ ] Export: banner select + its site sizes, product select + photo checklist with 전체 선택 / 해제 and ratio select, due time (default now + 3h), slot preview, button saves `creative-request.json` and records the request.
- [ ] Import: folder input (`webkitdirectory`) and multi-file input, per-slot report, "승인된 원본 적용" applies eligible slots, re-hashes stored bytes, logs history.
- [ ] Applied list with "원본 해제" for banner sizes. Commit.

### Task 4: Banner ZIP / preview prefer originals (`banner-ui.js`)

- [ ] ZIP writes original bytes (`.png`/`.jpg`) for sizes with an applied original; README marks them with hash prefix; preview draws the original; checks warn when copy changed since the request. Commit.

### Task 5: Verify and record

- [ ] Browser E2E (Python Playwright): export → build result folder (Pillow) → import → apply → banner ZIP bytes and Cafe24 detail ZIP bytes equal the originals' SHA-256.
- [ ] 4-width audit passes, console errors 0, visual-qa 390 · 768 · 1440 on the new tab.
- [ ] DESIGN.md §22 + change log, PLAN.md §5 note, README file table, `?v=` bump. Commit.
