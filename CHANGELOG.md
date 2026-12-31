# Changelog

All notable changes to the **MDM Helper Tool** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [2.6.0] - 2026-12-31

### ✨ Liquid Glass UI, Dark Mode, Animated Onboarding & Form Alignments

#### Added
- **Animated Onboarding Setup & Tutorial (`onboarding.css`, `onboarding.js`, `index.html`)**:
  - Added a 5-slide liquid glass onboarding & interactive quick-setup wizard that auto-launches on first visit and can be reopened anytime via the **`📖 Tutorial`** buttons on Mobile & PC.
  - Includes live School & Month quick setup, live **5+PP / Curved / Dark Mode** toggles, 60-second Form C Voice & Scan walkthrough, and A4 Print/Backup checklist.
- **Persistent Dark Mode Toggle (`index.html`)**:
  - Added synced **`🌙 Dark` / `☀️ Light`** buttons (`#mobDarkBtn`, `#pcDarkBtn`) persisted in `localStorage` (`mdm_dark_mode`) with obsidian liquid glass styling.
- **Sub-Division in Common Data Setup (`index.html`)**:
  - Added `#g_subdiv` (Mobile) and `#pc_subdiv` (PC) wired directly into `c_subdiv` (Form C / 5+PP Form C) and `u_subdiv` (Form M / 5+PP Form M).

#### Changed
- **Liquid Glass & Apple 3D Card Levitation (`index.html`)**:
  - Upgraded frosted blur (`28px`), specular borders, multi-tone mesh + dot-matrix background, and smooth `scale(1.01)` / `cubic-bezier(0, 0, 0.5, 1)` hover levitation across all dashboard cards.
- **Guided Voice & AI Scan Refinements (`form-assist.js`, `form-assist.css`)**:
  - Made **CP & MT separate by default (`MT = CP: OFF`)** with spoken pair support (`"22 20"`), smart **`= Same CP`** shortcut on MT, and a 3-step free personal Gemini API key guide inside **📸 Scan**.
- **Form M & School Data Class Labels (`form_m.html`, `5ppform_m.html`, `school_data.html`, `5ppschool_data.html`, `5ppform_c.html`, `index.html`)**:
  - Updated standard Form M & School Monthly Data labels to **Class I–IV** (`Class I to IV`).
  - Removed separate Class V rows from `5ppform_m.html` & `5ppschool_data.html` and combined Class I–IV + Class V into **Class I–V** (`Class I to V`) across display, calculations, and 5+PP sync.
- **Developer Bio & Links (`index.html`, `terms.html`)**:
  - Updated developer bio and updated Instagram links to `@ritam.zip`.
- **PWA Cache (`sw.js`)**: Cached `onboarding.css` and `onboarding.js` under `mdm-helper-offline-v18`.

---

## [2.5.0] - 2026-12-24

### 🗣️ Guided Voice Fill & 📸 AI Paper Register Scan

#### Added
- **Guided "One Number at a Time" Voice & Touch Keypad (`form-assist.js`, `form-assist.css`)**:
  - Works 100% free and offline on both Mobile & PC (`form_c.html` and `5ppform_c.html`) inside a non-intrusive overlay outside the strict A4 `.page`.
  - Supports **Row by row** and **Column by column** navigation, **`MT = CP`** single-number toggle, Web Audio *tick*/*boop* cues, `en-IN`/`bn-IN`/`hi-IN` mic support, touch keypad fallback, and 5 spoken commands (`"same"`, `"skip"`, `"holiday"`, `"back"`, `"stop"`).
  - **Enrollment Guardrail**: Reads enrolled student boxes (`enbv`–`env`) and catches common `-teen` vs `-ty` speech mix-ups (`50` vs `15`) with a one-tap confirmation chip, plus Bengali/Devanagari digit (`১২` → `12`) and phonetic homophone normalization.
- **📸 Scan Paper Register Photo (AI Vision + Confidence Review)**:
  - Supports multi-photo mobile camera (`capture="environment"`) and PC drag-and-drop for both MDM summary sheets and single-class attendance registers, with client-side canvas resize (`1600px`) and contrast boost.
  - Parses Bengali (`০–৯`) and English (`0–9`) handwritten numerals, runs statistical outlier and `MT > CP` / `CP > Enrolled` sanity checks, highlights uncertain cells **amber** with 1-tap alternative guesses, bridges directly into **`🗣️ Fix Amber with Voice`**, and supports **1-Click Undo**.
- **Zero-Setup Cloudflare Worker Proxy (`worker/worker.js`, `worker/wrangler.toml`, `worker/DEPLOY.md`)**:
  - Added stateless, in-memory Gemini Vision proxy template locked to `https://trixxexe.github.io` (with per-IP rate limiting) plus `DEFAULT_PROXY_URL` & **⚙️ AI Setup** configuration in `form-assist.js`.
- **PWA Cache Update (`sw.js`)**: Cached `form-assist.css` and `form-assist.js` under `mdm-helper-offline-v8`.

#### Changed
- **Developer Watermark Alignment**: Moved `DEVELOPED BY JYOTIRMOY GHOSH` to the bottom-left opposite the HM/HT signature in `form_c.html`, `5ppform_c.html`, `school_data.html`, and `5ppschool_data.html`, and centered cleanly below the signature row in `form_m.html` and `5ppform_m.html`.

---

## [2.4.1] - 2026-12-11

### 📜 Terms & Privacy Page + Custom 404 Page

#### Added
- **`terms.html`**: Added professional Terms of Use, 100% Local Privacy Policy (`localStorage` transparency), Official Government Non-Affiliation Disclaimer, and Copyright notice, linked from both Mobile & PC views in `index.html` and added to `sitemap.xml`.
- **`404.html`**: Added custom glassmorphism 404 error page for GitHub Pages with subpath-safe recovery links to Dashboard, Form C, Form M, and School Data (`noindex, follow`).
- **PWA Cache Update**: Added `terms.html` and `404.html` to `sw.js` (`mdm-helper-offline-v2`).

---

## [2.4.0] - 2026-12-11

### 📲 Offline PWA & Real Global View Counter

#### Added
- **Offline PWA Support (`manifest.json`, `sw.js`, `icon-192.png`, `icon-512.png`)**:
  - Generated true `192×192` and `512×512` PNG app icons (`icon-192.png`, `icon-512.png`) and configured `manifest.json` with relative `./` scope for GitHub Pages installability ("Add to Home Screen" / Desktop App).
  - Added Service Worker (`sw.js`) pre-caching all 7 pages, icons, and manifest with **Network-First + Offline Cache Fallback** so the entire app works offline in low-connectivity areas while staying up-to-date when online.
  - Added **`📲 Install App`** prompt buttons (`#mobInstallBtn`, `#pcInstallBtn`) and live **`🟢 Online • Offline Ready` / `🟠 Offline Mode`** indicator pills on `index.html`.
- **Real Global View Counter (`index.html`)**:
  - Replaced local-only view counting with live global view tracking (`countapi.mileshilliard.com`) shared across all users, with automatic `localStorage` caching and offline fallback.

---

## [2.3.4] - 2026-12-11

### 🔎 Google Search SEO, Canonical Ownership & Social Previews

#### Added
- **`robots.txt` & `sitemap.xml`**: Added root `robots.txt` and `sitemap.xml` indexing all 7 official pages under `https://trixxexe.github.io/MDM-Helper-Tool/` for Google Search Console submission.
- **SEO & Canonical Tags**: Added `<link rel="canonical">`, `<meta name="description">`, `<meta name="robots" content="index, follow">`, and `<link rel="icon" href="logo.png">` across all 7 HTML files to establish original domain ownership in search rankings.
- **Social Media & WhatsApp Previews**: Added Open Graph (`og:*`) and Twitter Card tags across all pages, plus `WebApplication` JSON-LD structured data in `index.html`.

---

## [2.3.3] - 2026-12-10

### 📱 Curved Screen Safe Mode

#### Added
- **Curved Screen Mode Switch (`index.html` & Form Toolbars)**:
  - Added synced **Curved Screen Mode** toggle switches (`#mobCurvedToggle` in Mobile View and `#pcCurvedToggle` in PC View) on `index.html`, plus a quick **`📱 Curved`** toggle (`#mobileCurvedBtn`) inside the mobile settings bar on all 6 forms (`form_c.html`, `5ppform_c.html`, `form_m.html`, `5ppform_m.html`, `school_data.html`, `5ppschool_data.html`).
  - Persists setting in `localStorage` (`mdm_curved_mode`) and includes it in JSON Backup/Restore.
- **Flat-Center Safe Gutters & Auto-Fit**:
  - Enabled `viewport-fit=cover` across all 7 HTML files and used `env(safe-area-inset-*)` + extra horizontal safe padding (`22px`–`24px` left/right gutter) so curved/rounded OLED edges never clip outer table borders, `Sl. No.` / `Date`, `Menu`, or toolbar controls.
  - When Curved Screen Mode is active on mobile, `applyCurvedMode()` automatically fits the entire A4 sheet cleanly inside the flat center of the screen so all 4 grid borders are visible at once, while keeping strict `210mm × 297mm` print output untouched.

---

## [2.3.2] - 2026-12-10

### 🔍 Mobile Zoom Controls (`🔍-` / `%` / `🔍+` / `↔ Fit`)

#### Added
- **Mobile Toolbar Zoom Controls**: Added `🔍-`, `100%` (reset), `🔍+`, and `↔ Fit` buttons directly inside the sticky mobile `.settings-bar-inner` across all 6 forms (`form_c.html`, `5ppform_c.html`, `form_m.html`, `5ppform_m.html`, `school_data.html`, `5ppschool_data.html`).
- **Responsive Mobile Scaling**: `setZoom()`, `resetZoom()`, and `zoomFitWidth()` dynamically scale from `top left` (`30%`–`180%`) and resize the scrollable container cleanly in Mobile Mode so there is zero empty dead-space, while keeping the `Sl. No.` / `Date` column anchored on the left and `@media print` at strict `100%` A4 dimensions.

---

## [2.3.1] - 2026-12-10

### 🐛 Mobile Chrome Zooming & Date Column Scroll Fix

#### Fixed
- **Mobile Pinch-Zoom (In & Out) Restored**:
  - Removed the inner `100%`-width `overflow-x: auto` wrapper trap in `body.mode-mobile` across all 6 form pages (`form_c.html`, `5ppform_c.html`, `form_m.html`, `5ppform_m.html`, `school_data.html`, `5ppschool_data.html`) and set `min-width: calc(210mm + 20px)` on `body.mode-mobile` so Chrome Mobile natively allows zooming all the way out to view the full A4 sheet as well as zooming in.
  - Wrapped dashboard background blobs in a fixed `.bg-blobs` container in `index.html` and removed `overflow-x: hidden` from `body` so pinch-zoom and panning work smoothly.
- **Unreachable Date Column on Mobile Fixed**:
  - Replaced `justify-content: center` with block document flow on mobile (and `justify-content: flex-start` + `margin: 0 auto` on `.page-scaler` in PC mode) so the left side (`Sl. No.` and `CMDM Serving Date` column) is never pushed into negative unreachable scroll space.
  - Left-aligned `.settings-bar` controls on mobile so settings, rates, `Adv`, `Clear`, and `Print` buttons are immediately accessible at the top-left without horizontal scrolling.
- **Mobile Device Mode Detection Safeguard**:
  - Added mobile user-agent detection in `getActiveMode()` across all 7 HTML files so phones and tablets remain in Mobile Mode by default even in landscape orientation or when Chrome "Desktop site" is enabled (unless manually switched).
- **Print Safety**:
  - Added `min-width: 0 !important` in `@media print` across all forms to guarantee strict single-page A4 printing.

---

## [2.3.0] - 2026-12-09

### ©️ Copyright & All Rights Reserved

#### Added
- Added [`LICENSE`](LICENSE) reserving all rights under **Copyright © 2026 Jyotirmoy Ghosh (@trixxexe)**.
- Added HTML copyright comments and `<meta name="author">` / `<meta name="copyright">` tags across all 7 HTML files (`index.html`, `form_c.html`, `form_m.html`, `school_data.html`, `5ppform_c.html`, `5ppform_m.html`, `5ppschool_data.html`).

#### Changed
- Updated [`README.md`](README.md) to replace the MIT license badge and text with **Copyright — All Rights Reserved**, added the `5+PP` forms to the forms overview table, and updated GitHub Pages deployment notes.

---

## [2.2.0] - 2026-12-07

### 🏫 5+PP Primary School Mode (Bal Vatika + Classes I–V)

#### Added
- **5+PP Mode Toggle & Redirects (`index.html`)**:
  - Added synced **5+PP Mode** toggle switches (`#mob5ppToggle` in Mobile View and `#pc5ppToggle` in PC View), persisted via `mdm_5pp_mode` in `localStorage`.
  - Automatically redirects form links to `5ppform_c.html`, `5ppform_m.html`, and `5ppschool_data.html` when enabled.
  - Extended Common School Setup, Form Status Chips, 1-Click Sync (`syncFormCToAll`), JSON Backup/Restore, and Reset to manage dedicated 5+PP storage keys (`mdm_5pp_form_c_final`, `mdm_5pp_form_m_final`, `mdm_5pp_school_data`) cleanly alongside standard data.
- **`5ppform_c.html`**:
  - Dedicated Form C with an extra **Class V (`g5`: CP & MT)** column alongside Bal Vatika and Classes I–IV inside the strict `210mm × 297mm` A4 layout.
  - Auto-calculates footer summaries for Bal Vatika, Class I–IV, Class V (`summ_v_cp` / `summ_v_mt`), and Combined PP + I–V (`summ_all_cp` / `summ_all_mt`).
  - Updated **Quick Fill**, **Advanced Per-Class Rates Modal** (all 6 classes + 5+PP preset), Excel keyboard navigation, and **Sync All** for Class V support.
- **`5ppform_m.html`**:
  - Added separate **Class V** rows (`rice_v_*`, `cost_v_*`) in Food Grains Utilization and Cooking Cost Utilization, plus Class V-aware `calcRice()`, `calcCost()`, and `importFromFormC()`.
- **`5ppschool_data.html`**:
  - Added **Total Meals Served of Class V** (`s_meals_v`) and separate **Class V** reconciliation rows for Cooking Cost (`cc_v_*`) and Food Grains / Rice (`ri_v_*`), plus Class V-aware `calcCC()`, `calcRice()`, and `importFromFormC()`.

---

## [2.1.0] - 2026-12-07

### ⚙️ Advanced Per-Class Rice Allotment & Cost Rate Setter

#### Added
- **Per-Class Rate Configuration (`form_c.html`, `5ppform_c.html`)**:
  - Added **`⚙️ Advanced`** button in the PC top bar (`#advRateBtn`) and **`⚙️ Adv`** button in the Mobile settings bar (`#mobileAdvRateBtn`) right beside the universal `Rice(g)` and `Cost(Rs)` inputs.
  - Added `#advRatesModal` allowing individual **Rice Allotment (g)** and **Cooking Cost (₹)** configuration for each class column (`Bal Vatika`, `Class I/V`–`Class IV/VIII`, or `Class I`–`Class V` in 5+PP mode).
  - Includes quick presets (**Copy Universal Rate to All**, **Primary + Upper Primary Preset**) and a 1-click **Use Universal Rate** toggle to revert to standard universal mode.
  - Automatically disables universal rate inputs and highlights the active button (`ON`) when per-class mode is enabled; persists settings in `localStorage`.
- **Per-Class Sync Compatibility (`index.html`, `form_m.html`, `school_data.html`)**:
  - Updated `syncToAllForms()`, `syncFormCToAll()`, and `importFromFormC()` to compute exact Bal Vatika and Class I–IV/V–VIII totals using per-class rates whenever Advanced mode is active.

---

## [2.0.0] - 2026-11-08

### 🌟 Major Update: PC Mode & Productivity Release

#### Added
- **PC Mode Architecture**:
  - Full responsive PC Mode that activates automatically on desktop screens (`>= 992px`) or via manual toggle.
  - Interactive mode switchers (`💻 PC Mode` / `📱 Mobile View`) available on every page.
  - User preference persisted in `localStorage` under `mdm_view_mode`.
- **Desktop Workspace Dashboard (`index.html`)**:
  - Wide 2-column glassmorphism layout with brand logo and portal header.
  - Persistent Common School Setup panel with live form status checklist (`Data Saved` vs `Empty`).
  - Hero Form Cards for Form C, Form M, and School Data with direct launch buttons.
  - Integrated One-Click Cross-Form Data Sync Center.
  - JSON Data Backup (`.json` export) and Restore feature for offline archiving.
- **Strict A4 Zoom & Viewport Controls**:
  - Added `↕ Fit Page` control that calculates monitor height and scales the A4 page preview using CSS transforms so the full sheet is visible without vertical scrolling.
  - Added `↔ Fit Width`, `🔍+` (Zoom In), `🔍-` (Zoom Out), and `100%` reset buttons.
  - Preserved native A4 output (`transform: none !important`) during print execution.
- **Form C Productivity Enhancements**:
  - **Auto-Fill Dates**: 1-click school date generator that calculates all 26 dates for the selected month/year while automatically skipping Sundays.
  - **Quick Fill Attendance**: Bulk uniform attendance applicator for active school days.
  - **Excel-Style Navigation**: `Enter` / `ArrowDown` navigates down rows; `Shift+Enter` / `ArrowUp` navigates up rows.
  - **Auto-Advance & Paste**: 11-digit DISE code and 4-digit enrollment boxes auto-advance focus upon entry, handle Backspace, and support pasting full digit strings.
  - **Cross-Form Sync**: Pushes calculated cooking days, meal takers, rice (kg), and cooking cost (₹) directly into Form M and School Monthly Data.
- **Form M Productivity Enhancements**:
  - **Import from Form C**: 1-click import that auto-populates Cooking Days, MDM Takers, Rice Utilized, and Cooking Cost Utilized.
  - **Auto-Advance & Paste**: Supports automatic cursor advance and full-number pasting for 11-digit DISE code and 16-digit Bank Account Number.
- **School Monthly Data Productivity Enhancements**:
  - **Import from Form C**: 1-click import for Days Served, Bal Vatika Meals, Class I-V Meals, Rice Expenditure, and Cooking Cost Expenditure.
- **Documentation**:
  - Added comprehensive [`README.md`](README.md) with A4 printing guidelines, developer bio, and GitHub Pages setup.
  - Added [`RELEASE.md`](RELEASE.md) with full release notes.

#### Preserved
- **Strict Government Form Sizing**: Form C, Form M, and School Data maintain identical `210mm × 297mm` A4 boundaries, 10mm padding, exact box dimensions (`.num-box` 22px, `.box-cell` 20px), table row heights, watermarks, and single-page print rules.
- **Untouched Mobile Mode**: Mobile layout, touch interactions, accordions, and styles are 100% identical to the original implementation on mobile screens.

---

## [1.2.0] - 2026-02-26

### Added
- Common Setup panel on `index.html` allowing one-time input for Month, Year, School Name, District, Block, GP/Ward, and DISE Code.
- Global config auto-injection into Form C, Form M, and School Data local storage.
- Local visit counter on `index.html`.
- Developer bio details and social links.

---

## [1.1.0] - 2026-02-26

### Fixed
- Date picker sync and display formatting in `form_c.html`.
- Box group wrap prevention in enrollment rows.
- Table cell calculation listeners and column totals.

---

## [1.0.0] - 2026-02-25

### Initial Release
- Initial deployment of MDM Data Entry Helper Tool.
- Standalone HTML implementations for Form C, Form M, and School Monthly Data.
- Core rice and cooking cost auto-calculations.
- LocalStorage memory persistence for entered data.
