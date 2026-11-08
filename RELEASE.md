# Release Notes: v2.0.0 - The PC Mode & Productivity Release 💻📄

**Tag**: `v2.0.0`  
**Date**: November 8, 2026  
**Author**: Jyotirmoy Ghosh ([@trixxexe](https://github.com/trixxexe))  
**Target**: Main Branch  

---

## 🌟 What's New in v2.0.0

This major release introduces **PC Mode**—a complete desktop workspace for teachers using laptops or desktop computers—while strictly preserving the exact A4 government form specifications and keeping the mobile mode 100% untouched.

---

### 🚀 Key Highlights

1. **💻 High-Productivity PC Mode**:
   - **Wide Desktop Dashboard**: A clean two-column dashboard on `index.html` featuring persistent school configuration, form status tracking, and 1-click cross-form data sync.
   - **Persistent Form Navigation**: Navigate between Form C, Form M, and School Data with a single click without browser reloads.
   - **Smart Zoom & Fit Page**: Use `↕ Fit Page` to automatically scale the A4 preview to your screen's height—eliminating vertical scrolling while editing.
   - **Mode Switcher**: Easily switch between `💻 PC Mode` and `📱 Mobile Mode` at any time with user preference saved automatically.

2. **⚡ Form C Speed Enhancements**:
   - **📅 Auto-Fill Dates**: Click one button to populate all 26 school dates for the selected month/year—automatically skipping all Sundays.
   - **⚡ Quick Fill Attendance**: Fill uniform attendance across active serving days in seconds.
   - **⌨️ Keyboard Navigation**: Use `Enter` / `Down Arrow` to navigate down table rows, and `Up Arrow` to navigate up like a spreadsheet.
   - **🔢 Auto-Advancing Digit Boxes**: Type in 11-digit DISE codes or enrollment boxes with auto-cursor advance and full clipboard paste support.
   - **🔄 Cross-Form Data Sync**: Transfer calculated cooking days, total meal takers, and utilized rice/cost directly into Form M and School Data with 1 click.

3. **📝 Form M & School Data Improvements**:
   - **📥 Import from Form C**: 1-click import pulls calculated values directly from Form C, saving teachers from manual double-entry.
   - **Bank Account 16-Digit Auto-Split**: Paste or type full 16-digit account numbers with automatic box distribution.

4. **🖨️ Strict A4 Printing Compliance**:
   - Official `210mm × 297mm` boundaries, `10mm` margins, and box dimensions are strictly preserved.
   - Guarantees clean, single-page printouts on standard A4 paper with zero overflow.

5. **💾 Local Backup & Restore**:
   - Backup all saved data to a `.json` file (`MDM_Backup_[School]_[Month].json`) and restore it on any computer.

6. **📱 100% Untouched Mobile Mode**:
   - Zero changes made to the mobile layout, CSS, or behavior on mobile screens.

---

## 📦 Files Updated & Added

- `index.html` — Added PC dashboard, backup/restore, status tracking, and mode switcher.
- `form_c.html` — Added PC workspace topbar, zoom controls, date generator, keyboard nav, and auto-sync.
- `form_m.html` — Added PC topbar, zoom controls, 1-click Form C import, and digit box auto-advance.
- `school_data.html` — Added PC topbar, zoom controls, 1-click Form C import, and table navigation.
- `README.md` — Complete documentation, printing instructions, and GitHub Pages guide.
- `CHANGELOG.md` — Full version history following SemVer standards.
- `RELEASE.md` — Release notes and publish guide.

---

## 🏷️ How to Publish this Release on GitHub

When pushing your repository tomorrow, you can publish this release with:

```bash
# 1. Commit and push everything to main
git add .
git commit -m "docs: add README, CHANGELOG, and release notes for v2.0.0"
git push origin main

# 2. (Optional) Create a Git Tag and GitHub Release
git tag -a v2.0.0 -m "Release v2.0.0 - The PC Mode & Productivity Release"
git push origin v2.0.0
```

Or copy the contents of this file into **GitHub &rarr; Releases &rarr; Draft a new release** (`v2.0.0`).
