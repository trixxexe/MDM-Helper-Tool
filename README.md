# 🍱 MDM Helper Tool (West Bengal)

> **Cooked Mid Day Meal Programme (PM POSHAN) &bull; School Education Department, Government of West Bengal**  
> An automated, client-side data entry and official reporting helper tool designed to simplify monthly MDM paperwork for primary and upper primary teachers across West Bengal.

[![GitHub Pages](https://img.shields.io/badge/Hosted_with-GitHub_Pages-blue?logo=github)](https://trixxexe.github.io/MDM-Helper-Tool/)
[![Version](https://img.shields.io/badge/Release-v2.5.0-success)](CHANGELOG.md)
[![Paper Size](https://img.shields.io/badge/Print_Format-A4_Strict-red)](#printing-instructions)
[![Copyright](https://img.shields.io/badge/Copyright-All_Rights_Reserved-orange)](#license--copyright)

---

## 👨‍💻 About Developer

This tool was created by **Jyotirmoy Ghosh**, a student of **Class X** at **Labpur Jadablal High School**, Birbhum District, West Bengal (2026).

> *"I initially developed this tool to reduce the paperwork workload for my father. Having accomplished that, I decided to deploy it publicly on GitHub Pages so that teachers across West Bengal can save time on monthly calculations and form formatting."*

- **Developer**: Jyotirmoy Ghosh
- **GitHub**: [@trixxexe](https://github.com/trixxexe)
- **Instagram**: [@ritam.zip](https://instagram.com/ritam.zip)

---

## ✨ Features & Architecture

### 1. 🖨️ Strict Government Form Compliance (A4 Size)
- **Strict Dimensional Fidelity**: Built to match official Government of West Bengal MDM print returns.
- **Fixed Page Specs**: Every form (`form_c.html`, `form_m.html`, `school_data.html`) strictly adheres to standard A4 portrait boundaries (`210mm × 297mm`) with `10mm` margins.
- **Uncompromised Box Sizing**: All official box grids (`.num-box` 22px × 22px, `.box-cell` 20px, 11-digit DISE codes, 16-digit Account Number) and row heights are preserved to the exact millimeter.
- **Single-Page Print Guarantee**: When printed using browser print (`Ctrl+P` / `Cmd+P`), each form outputs to **exactly one single A4 sheet** with zero overflows.

### 2. 📱 Untouched Mobile Experience
- The original mobile interface remains **100% untouched** on mobile devices (`< 992px`) or when Mobile Mode is selected.
- Clean liquid glassmorphism layout, fast touch entry, and intuitive accordions.
- Quick floating toggle (`💻 Switch to PC Mode`) allows seamless switching at any time.

### 3. 💻 Enhanced PC Mode (High-Productivity Desktop Workspace)
- **Wide Desktop Dashboard (`index.html`)**: Two-column desktop dashboard with a persistent common setup panel, real-time status chips for each form, and direct launch cards.
- **Top Navigation Workspace**: Switch between Dashboard, Form C, Form M, and School Data with a single click.
- **Smart Zoom & Fit Controls**:
  - `↕ Fit Page`: Automatically calculates viewport height and scales the A4 page preview via CSS transforms so the entire sheet is visible without vertical scrolling.
  - `↔ Fit Width`: Fits the sheet width to wide screens.
  - `🔍+` / `🔍-` / `100%`: Custom zoom levels. (Print output bypasses scaling for 100% native A4 dimensions).
- **📅 Auto-Fill Dates (Form C)**: Select a month and year, and click **Fill Dates** to auto-populate all 26 school dates while **skipping all Sundays**.
- **⚡ Quick Fill Attendance (Form C)**: Quickly apply uniform attendance across active school days in seconds.
- **⌨️ Excel-Style Navigation**: Navigate vertically through the 26 rows with `Enter` / `ArrowDown` and `Shift+Enter` / `ArrowUp`.
- **🔢 Box Auto-Advance & Paste**: Type digits sequentially in 11-digit DISE code and 16-digit Account boxes with automatic cursor advance, backspace navigation, and full-number clipboard pasting.
- **🔄 One-Click Cross-Form Sync**: Form C automatically computes total cooking days, meal takers, and utilized rice/cost, and transfers them into Form M and School Monthly Data with one click.
- **🗣️ Guided Voice Fill & 📸 AI Register Scan (Form C / 5+PP Form C)**: Dictate attendance one number at a time hands-free (with `-teen`/`-ty` Enrollment Guardrail and offline keypad) or snap a photo of a paper register to auto-fill with amber uncertainty review & 1-click Undo (`form-assist.js`, `worker/`).
- **💾 Local Backup & Restore**: Download all data as a timestamped `.json` file and restore it on any computer without data loss.

---

## 📂 Forms Included

| Form | File | Description | Official Scope |
| :--- | :--- | :--- | :--- |
| **Form C** | [`form_c.html`](form_c.html) | Monthly Coverage Report | 26-day daily meal attendance (Bal Vatika & Classes I–VIII), automatic Rice (kg) and Cost (₹) totals, per-class rate setter, and grand summaries. |
| **Form M** | [`form_m.html`](form_m.html) | Month-Wise Utilization | Food grains opening/closing balance, cooking cost utilization, SHG expenditure (Veg, Pulse, Oil, Spices, Fuel), and honorarium. |
| **School Data**| [`school_data.html`](school_data.html) | School Monthly Data | School working days, meals served, cooking cost & food grains reconciliation, inspection metrics, and monitoring records. |
| **Form C (5+PP)** | [`5ppform_c.html`](5ppform_c.html) | 5+PP Monthly Coverage | Dedicated primary school mode with Bal Vatika, Classes I–IV, and extra **Class V** column & calculations. |
| **Form M (5+PP)** | [`5ppform_m.html`](5ppform_m.html) | 5+PP Monthly Utilization | Dedicated utilization form with separate Bal Vatika, Class I–IV, and **Class V** rows. |
| **School Data (5+PP)** | [`5ppschool_data.html`](5ppschool_data.html) | 5+PP School Data | Dedicated monthly school data sheet with **Class V** meals, cooking cost, and food grains tracking. |

---

## 🚀 GitHub Pages Deployment

This project is completely client-side (pure HTML5, CSS3, vanilla JavaScript) with zero build tools or external server dependencies, deployed from the `main` branch via GitHub Pages at:

`https://trixxexe.github.io/MDM-Helper-Tool/`

---

## 🖨️ Printing Instructions (For Perfect A4 Submissions)

When submitting printed copies to SI of Schools / BDO MDM Sections:

1. Click **Print (A4)** or press **`Ctrl + P`** (Windows) / **`Cmd + P`** (Mac).
2. Set **Destination** to `Save as PDF` or your connected printer.
3. Configure these exact settings:
   - **Paper size**: `A4`
   - **Orientation**: `Portrait`
   - **Margins**: `None` or `Default`
   - **Scale**: `100%` (or `Default`)
   - **Options**: Check **Background graphics** (ensures watermarks, box borders, and table shading render accurately).
4. Verify the preview shows **Page 1 of 1** and print.

---

## 💻 Local Preview

To run and preview the project locally on your machine:

```powershell
# Using Python built-in server
python -m http.server 5500 --directory .

# Or using Node.js npx serve
npx serve -p 5500 .
```

Open [http://localhost:5500](http://localhost:5500) in your browser.

---

## License & Copyright

**Copyright © 2026 Jyotirmoy Ghosh ([@trixxexe](https://github.com/trixxexe)). All Rights Reserved.**

- Teachers and educators are free to **use** this tool via the official hosted website for Mid-Day Meal paperwork and printing.
- Copying, modifying, rebranding, redistributing, removing developer credits, or rehosting this source code without prior written permission from the author is **strictly prohibited**. See [`LICENSE`](LICENSE) for full terms.
