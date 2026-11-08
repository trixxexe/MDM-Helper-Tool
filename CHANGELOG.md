# Changelog

All notable changes to the **MDM Helper Tool** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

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
