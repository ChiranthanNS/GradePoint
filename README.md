# GradePoint

**Academic calculator and planning platform for VVCE engineering students.**

GradePoint has completed Milestone 3B. The current application is a Next.js
landing page with a runtime-validated curriculum registry for the existing
batch/branch/semester records. GPA, grade conversion, marks validation,
prediction, planning, and reporting are not implemented; calculation modules
remain stubs.

## Academic accuracy and privacy

- Grade thresholds, credit-bearing pass/eligibility rules, rounding, GPA
  aggregation, CIE components, backlog treatment, and other policy details
  remain unverified unless explicitly cited as verified in
  [Academic Regulations](docs/ACADEMIC_REGULATIONS.md).
- Unverified policies must never produce results labelled official.
- Curriculum and grading policy are separate. Do not apply VVCE 2022 policy to
  2024 or 2025 students by default.
- Student marks must not be sent to external AI or analytics services.
- Credits are populated from verified curriculum records; custom values must
  remain visibly unverified.

## Current data coverage

The repository contains 26 semester curriculum files:

| Batch | CSE | AIML |
|---|---|---|
| 2022 | Semesters 3–8 | Semesters 3–8 |
| 2024 | Semesters 3–6 | Semesters 3–8 |
| 2025 | Semesters 3–4 | Semesters 3–4 |

Semesters 1–2, CSE 2024 semesters 7–8, 2025 semesters 5–8, and other branches
are not present. The `schemes/` directory has one 2022 grading-scheme template
whose thresholds are unverified; 2024/2025 policy configurations are absent.
See [Curriculum Data](docs/CURRICULUM_DATA.md).

## Technology and commands

Next.js 15 App Router, TypeScript strict mode, React 19, Tailwind CSS 4,
ESLint 9, Vitest 4, and npm. The lockfile pins resolved package versions.

```bash
npm install
npm run dev
npm run lint
npm run typecheck
npm run build
npm test
npm run test:watch
```

The current Vitest suite validates curriculum JSON and registry behavior. On
2026-11-23, it reported **158 passing tests**. See
[Testing Strategy](docs/TESTING_STRATEGY.md) for coverage and remaining gaps.

## Project map

```text
src/app/                         Next.js landing page and root layout
src/data/grading-schemes/        Curriculum JSON and unverified policy template
src/lib/curriculum/               Curriculum registry and runtime validation
src/lib/calculations/            Calculation stubs (no production logic)
src/lib/validation/               Validation stubs
src/lib/utilities/                Formatting stubs
src/types/                        Current academic and curriculum interfaces
tests/curriculum/                  Current schema and credit integrity tests
docs/                              Requirements, regulations, data, design, status
```

## Documentation

Start with `AGENTS.md`, then `docs/HANDOFF.md`. The Milestone 3A design,
module boundaries, data flow, and milestone sequence are in
`docs/ARCHITECTURE.md`, `docs/CALCULATION_METHODOLOGY.md`,
`docs/TESTING_STRATEGY.md`, and `docs/PROJECT_STATUS.md`.

Private project. Not affiliated with VVCE or VTU.
