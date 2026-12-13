# AGENTS.md — GradePoint AI Development Instructions

> **Every AI coding tool or agent MUST read this file and the files listed in
> Section 1 before making any changes to this repository.**

---

## 1. Required Reading Before Any Change

| File | Purpose |
|------|---------|
| `docs/PRODUCT_REQUIREMENTS.md` | Planned modules and product scope |
| `docs/ACADEMIC_REGULATIONS.md` | VVCE grading rules (verify status before using) |
| `docs/CURRICULUM_DATA.md` | Subject/credit data schema and sources |
| `docs/CALCULATION_METHODOLOGY.md` | Every formula and eligibility condition |
| `docs/ARCHITECTURE.md` | Layer separation and design decisions |
| `docs/PROJECT_STATUS.md` | Completed work, open items, current milestone |
| `docs/HANDOFF.md` | What to inspect before continuing development |
| `docs/TESTING_STRATEGY.md` | Test plans and coverage requirements |

---

## 2. Mandatory Conduct Rules

### 2.1 Inspect Before Modifying
- Read the relevant source files **before** editing them.
- Understand the existing code structure; never assume it matches a template.
- Run `git status` and `git log --oneline -10` before starting work.

### 2.2 Academic Data Integrity
- **Never invent** VVCE subject names, subject codes, credit values, or
  assessment weightings.
- **Never invent** regulations, grade thresholds, or eligibility criteria.
- Every academic data value must be traceable to a specific official source
  document, recorded in `docs/CURRICULUM_DATA.md` or
  `docs/ACADEMIC_REGULATIONS.md`.
- If a regulation is not yet verified, mark it `[UNVERIFIED]` and add a TODO.

### 2.3 Calculation Engine Rules
- Keep all calculation logic in `src/lib/calculations/`.
- Calculation functions must be **pure functions** with no UI side-effects.
- Calculation functions must have **no dependency** on external AI services.
- Every public calculation function must have a corresponding unit test in
  `tests/`.
- Write tests **before or alongside** implementing a calculation — never after
  without explicit instruction.

### 2.4 Preservation Rules
- **Never rewrite** working, tested features without explicit approval.
- **Never delete** existing documentation files without explicit approval.
- **Never overwrite** user-generated data or configuration.
- **Never commit** secrets, API keys, tokens, or passwords.
- Preserve the full repository history — never force-push or rebase shared
  branches without approval.

### 2.5 Quality Gates (run before completing any milestone)
```bash
npm run lint          # Must pass with zero errors
npm run typecheck     # Must pass with zero errors
npm run build         # Must succeed
npm test              # All tests must pass
```

### 2.6 Branch Discipline
- Feature work goes on a named branch (`feat/`, `fix/`, `chore/`).
- Do not commit directly to `main` without review.
- Create a branch before starting milestone work if one is not already active.

### 2.7 Documentation Discipline
- Update `docs/PROJECT_STATUS.md` at the end of every milestone.
- Update `docs/HANDOFF.md` so the next session starts with accurate context.
- Update `docs/CALCULATION_METHODOLOGY.md` for every new formula added.

### 2.8 Monetisation and Privacy
- Student marks must **never** be transmitted to external AI or analytics
  services.
- Advertisements must never obscure, block, or interfere with calculation
  results.
- Never generate fake or invisible ad impressions.
- Basic GPA calculations must remain free and account-free.

---

## 3. Technology Stack (locked for Milestone 1)

| Concern | Choice |
|---------|--------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript (strict mode) |
| Styling | Tailwind CSS |
| Linting | ESLint (eslint-config-next) |
| Unit tests | Vitest |
| Package manager | npm |

Do not add dependencies without documenting the rationale in
`docs/ARCHITECTURE.md`.

---

## 4. Grade Threshold Policy

The thresholds below are the **initial product requirements supplied by the
project owner**. They must be verified against official VVCE regulatory
documents before being used in any production calculation.

| Grade | Minimum marks (supplied) | Status |
|-------|--------------------------|--------|
| O | 90 | ⚠ UNVERIFIED |
| A+ | 80 | ⚠ UNVERIFIED |
| A | 70 | ⚠ UNVERIFIED |
| B+ | 60 | ⚠ UNVERIFIED |
| B | 55 | ⚠ UNVERIFIED |
| C | 50 | ⚠ UNVERIFIED |
| P | 40 | ⚠ UNVERIFIED |

**Rule:** The recommended minimum target for a grade must equal the official
threshold. Never add an arbitrary safety buffer above an official threshold.

**Rule:** Do not assume all admission batches share the same grading scheme.

---

## 5. Scope Reminders

**Always permitted:**
- Reading and annotating documentation
- Adding tests for existing calculations
- Fixing lint or type errors
- Updating project status and handoff files

**Requires explicit approval:**
- Adding new npm dependencies
- Changing the directory structure
- Modifying grading thresholds or academic formulas
- Implementing authentication or payment features
- Adding advertisement integration

**Never permitted without documented evidence:**
- Treating any VVCE regulation as verified
- Hardcoding curriculum data not sourced from an official document
