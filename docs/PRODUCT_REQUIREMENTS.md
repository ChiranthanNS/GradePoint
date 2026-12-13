# GradePoint — Product Requirements

**Status:** Draft — Milestone 1  
**Last updated:** 2026-11-21  
**Institution:** Vidyavardhaka College of Engineering (VVCE), Mysuru

---

## Vision

GradePoint is an accuracy-critical academic performance calculator and planning
platform built exclusively for VVCE students. Every calculation reflects
verified, institution-specific regulations and curriculum data. No calculation
relies on external AI inference.

---

## Core Principles

1. **Accuracy first** — Every formula and threshold must be traced to an
   official VVCE document before use in production.
2. **Offline-capable** — Basic GPA calculations work without an internet
   connection and without user accounts.
3. **Privacy by design** — Student marks are never sent to third-party servers
   or AI services.
4. **Institution-specific** — Supports all branches and all applicable
   admission batches at VVCE; never assumes generic university rules.
5. **Non-intrusive monetisation** — Ads, if any, never interfere with
   calculations.

---

## Planned Modules

### Module 1 — SGPA Calculator
Calculate the Semester Grade Point Average for a single semester.

**Key requirements:**
- Student selects their admission batch, branch, and semester.
- Official verified subjects are loaded from the verified curriculum data for that combination.
- Official verified subjects automatically populate their official credits.
- Verified curriculum credits are read-only by default to prevent accidental alteration.
- Students can add custom subjects if necessary (e.g. unlisted electives, transfer courses, or curriculum revisions).
- Custom subjects must be clearly marked `UNVERIFIED` across the UI and in calculation results.
- Manual credits entered for custom subjects must never be represented as official VVCE credits.
- The calculation engine and metadata must preserve the selected subject's curriculum source and version.
- Student enters marks for each assessment component (IA, SEE, etc.).
- The calculator applies the verified grading scheme for the student's batch.
- Output: subject-wise grades, grade points, SGPA.
- Validation: flag invalid or out-of-range marks before computing.

---

### Module 2 — CGPA Calculator
Calculate the Cumulative Grade Point Average across all completed semesters.

**Key requirements:**
- Accepts SGPA inputs for each semester (or reuses saved SGPA results).
- Applies the verified aggregation formula for the batch.
- Correctly handles repeating semesters and backlog results.
- Output: semester-wise SGPAs, overall CGPA, classification (if applicable).

---

### Module 3 — Smart Subject Selection with Automatic Credits
Subject picker that auto-fills credits from verified curriculum data.

**Key requirements:**
- Filterable by admission batch → branch → semester.
- Each subject entry shows: code, name, credits, course type, L-T-P structure.
- Official verified subjects automatically populate their official credits from the curriculum.
- Verified curriculum credits are read-only by default.
- Students can add custom subjects if necessary.
- Custom subjects must be clearly marked `UNVERIFIED`.
- Manual credits entered for custom subjects must never be represented as official VVCE credits.
- Preserve the selected subject's curriculum source and version in all displays, calculations, and exports.
- Elective subjects clearly marked; student selects the actual elective taken.
- No subject or credit value may be invented or crowd-sourced without
  official verification.

---

### Module 4 — Internal Assessment (IA) Marks Predictor
Help students estimate their likely IA marks and what they need to score in
remaining tests.

**Key requirements:**
- Accepts completed test marks and weights per the verified assessment scheme.
- Shows current IA total and what is achievable in remaining tests.
- Respects per-component maximums and rounding rules from official regulations.
- Does not use AI inference; pure arithmetic.

---

### Module 5 — SEE Marks Predictor / Target Calculator
Show the minimum Semester-End Examination marks needed to achieve a target grade.

**Key requirements:**
- Inputs: current IA marks, desired grade.
- Output: required SEE marks and whether the target is feasible.
- Must account for eligibility cut-offs (e.g. IA minimum to sit SEE) from
  verified regulations.
- Explicitly flag cases where the target is mathematically impossible.

---

### Module 6 — Target CGPA Planner
Given a current CGPA and remaining semesters, show what SGPA is needed each
semester to reach a target CGPA.

**Key requirements:**
- Inputs: completed semesters with credits and SGPA, remaining semesters,
  target CGPA.
- Output: required SGPA per remaining semester; range of outcomes.
- Uses verified credit and GPA aggregation formula.

---

### Module 7 — Backlog Tracker and Simulator
Track subjects with backlogs and simulate the effect of clearing them.

**Key requirements:**
- Student registers backlog subjects with original grade.
- After clearing, student enters new grade; CGPA is recalculated.
- Respects any batch-specific rules for backlog grade treatment (e.g. grade
  capping, attempt limits) — only after those rules are verified.
- Clearly flags any batch-specific rules that are still UNVERIFIED.

---

### Module 8 — Academic Dashboard
A unified view of academic progress.

**Key requirements:**
- Semester-wise performance chart.
- Subjects by grade distribution.
- CGPA trend over time.
- Backlog status summary.
- Works without user accounts for the basic view.
- If accounts are added in a later milestone, data must be stored locally-first
  with optional sync, and no marks shared with third parties.

---

### Module 9 — PDF Reports
Export a formatted academic report.

**Key requirements:**
- Includes student details (self-entered, not fetched from VTU/college systems).
- Includes semester-wise and subject-wise performance.
- Includes CGPA and classification.
- Clearly watermarks unverified data.
- No external service required; generated client-side or on a self-hosted
  function.

---

### Module 10 — Optional Monetisation (future, compliance-required)
Sustainable revenue that never compromises user trust.

**Constraints (non-negotiable):**
- Ads must never cover or push down calculation results.
- No fake or hidden ad impressions.
- No data sold or shared with advertisers.
- Premium features must be additive (e.g. historical sync, advanced reports),
  never paywalling core calculations.
- Full compliance with applicable ad platform policies.
- Implementation deferred until core modules are complete and verified.

---

## Out of Scope (all milestones)

- Integrating with VTU or college internal systems
- Fetching student data automatically from any registry
- Generating or submitting academic documents to the institution
- Any calculation that relies on unverified regulations

---

## Milestone Plan (high-level)

| Milestone | Focus |
|-----------|-------|
| M1 (current) | Project foundation — scaffolding, structure, documentation |
| M2 | Verified curriculum data schema; VVCE 2022 regulation research |
| M3 | SGPA calculator core with Vitest-tested calculation engine |
| M4 | SGPA UI; subject picker with verified data |
| M5 | CGPA calculator |
| M6 | IA and SEE predictors |
| M7 | Target CGPA planner and backlog tracker |
| M8 | Academic dashboard |
| M9 | PDF export |
| M10+ | Monetisation, accounts, sync (if approved) |
