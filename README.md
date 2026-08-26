# QUANTUM SHIELD – 2026
**IFET College of Engineering — Code Debugging Competition**

A self-contained, front-end-only web application for running an in-person, timed, five-round code debugging competition. No backend, no database, no login system — students register with basic details, complete the challenge in-browser, and download their own result at the end.

---

## Project Structure

```
quantum-shield-2026/
│
├── index.html          # Page structure only (all rounds, screens, modals)
├── css/
│   └── style.css        # All styling: theme, layout, animations, responsive rules
├── js/
│   └── script.js         # All application logic: rounds, scoring, timer, results
├── assets/
│   └── college-bg.jpg    # Full-page background photograph
└── README.md
```

This is a refactor of a single-file version of the same application — the HTML, CSS, and JavaScript were split into separate files with no changes to functionality, questions, scoring, or design. There is exactly one copy of each script/style rule; nothing is duplicated between `index.html` and the `css/`/`js/` files.

---

## Running It

No build step, no dependencies, no server required.

1. Keep the four items above (`index.html`, `css/`, `js/`, `assets/`) together in the same relative structure.
2. Open `index.html` directly in a modern browser (Chrome, Edge, Firefox, Safari).

That's it — the app runs entirely client-side.

---

## Deploying

### GitHub Pages
1. Push this folder's contents to a GitHub repository (the contents of `quantum-shield-2026/`, not the folder itself, should sit at the repo root — or in whatever subpath you point Pages at).
2. In the repo, go to **Settings → Pages**, set **Source** to your branch and the `/ (root)` folder, and save.
3. GitHub will publish a URL such as `https://your-username.github.io/your-repo/`.

All asset references (`css/style.css`, `js/script.js`, `assets/college-bg.jpg`) use **relative paths**, so this works whether the site is served from a repo root or a subpath — no absolute `/css/...` paths are used anywhere.

### Vercel
1. Import the repository (or drag-and-drop the folder) into a new Vercel project.
2. Framework preset: **Other / Static**. No build command and no output directory override are needed — Vercel will serve the files as-is.
3. Deploy.

No environment variables, no serverless functions, and no backend of any kind are required for either platform.

---

## Department URL Auto-Selection

The registration screen's department dropdown can be pre-selected via a URL query parameter, useful if you hand out department-specific links at the event:

```
index.html?dept=cse
index.html?dept=aiml
index.html?dept=cyber
```

Supported codes: `cse`, `ece`, `it`, `eee`, `mech`, `cyber` / `csecyber` / `cyber-security`, `aiml`, `aids`. If no `dept` parameter is present, the app also checks the current page's file path for one of these codes as a fallback. The dropdown is always shown and editable regardless — auto-selection is a convenience, not a lock.

---

## How the Competition Works

1. **Registration** — student enters Name, Register Number, and Department, and confirms they'll complete the challenge individually. All fields are required.
2. **60-minute timer** starts the moment registration is submitted, shown continuously in the header (cyan → orange under 10 minutes → red pulse under 5 minutes). It persists across accidental page refreshes via `localStorage`.
3. **Five escalating rounds**, each with its own instructions screen and transition screen between rounds:
   - **Round 1 — Bug Hunt** (15 pts): short Python snippets, multiple question styles (What Happens, Expected vs Actual, Find the Real Bug, Two Bugs, Predict First), with seeded per-session variation so not every student sees identical wording/numbers.
   - **Round 2 — Match the Bug** (15 pts): connect observed behavior to root cause to fix.
   - **Round 3 — Code Repair Garage** (20 pts): live-edited buggy code checked against structural JavaScript test rules, with clues instead of instant answers.
   - **Round 4 — Debugging Simulator** (25 pts): step-through execution trace with a variable inspector, followed by a guided Observe → Hypothesize → Investigate → Root Cause → Fix sequence.
   - **Round 5 — The Black Box** (25 pts): a larger multi-bug program with a breakpoint-clickable code panel, an evidence board, a dynamic bug-investigation form, and a final-fix code editor.
4. **Review & Submit** — a summary of flagged/unanswered items and remaining time, followed by a confirmation modal before final submission (or automatic submission when the timer hits zero).
5. **Result page** — animated score reveal, a performance tier (Exceptional / Strong / Developing / Apprentice Debugger), round-by-round breakdown, a personalized debugging insight list generated from the student's own score distribution, and a unique submission code.
6. **Result download** — a standalone, print-friendly HTML certificate downloads automatically on submission (and is available anytime via the **Download My Result** button), named `IFET_QuantumShield2026_Result_[RegisterNumber]_[StudentName].html`. A **Print Result** button is also provided.
7. **Re-entry protection** — if a student reopens the page after submitting (same browser), they see a "You have already completed this challenge" screen instead of being able to restart, with options to view or re-download their result.

---

## Important Notes on Data & Fairness

- **Everything is local to the browser.** There is no server collecting results — each student's data lives only in their own browser's `localStorage` and in the file they download. If you need a consolidated list of results, you'll need students to submit their downloaded result file to you separately (email, shared drive, handing over the file, etc.).
- **This is not a secure exam platform.** `localStorage` and client-side JavaScript can be inspected or tampered with by a technically determined student. It's designed for the practical realities of an in-person college competition, not a remotely-proctored, tamper-proof assessment. Treat the downloaded result as a convenient student-facing record, not as the sole official score — organizers should still track scoring through the event's own process if that matters for prizes/ranking.
- **Switching devices mid-challenge starts fresh** on the new device, since progress is tied to that browser's local storage, not to a student account.

---

## Browser Support

Built with plain HTML/CSS/vanilla JavaScript — no framework, no build tooling, no external CDN dependencies. Works in current versions of Chrome, Edge, Firefox, and Safari, on both desktop and mobile (the layout is responsive and stacks panels vertically on small screens).

---

*IFET College of Engineering · QUANTUM SHIELD – 2026 · Observe. Think. Trace. Debug.*
