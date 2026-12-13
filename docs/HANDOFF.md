# GradePoint — Handoff

**Last updated:** 2026-11-26
**Completed:** Milestone 3D — Marks Validation and Policy-Dependent Grade Conversion
**Active branch:** `chore/project-foundation`

## Current state

M1, M1.1, and M2 are recorded complete. M3A documented the architecture,
module contracts, Mermaid diagrams, test matrix, and M3B–M3H plan. M3B
implemented curriculum lookup and runtime validation in
`src/lib/curriculum/registry.ts`, with tests for all 26 registered combinations,
error paths, metadata/provenance, elective/credit invariants, retrieval, and
selection rules. M3B did not change existing types, curriculum JSON, academic
regulations, or dependencies.

The application remains a Next.js landing page. There are 48 curriculum JSON
files for 2022/2024/2025 CSE, AIML, CV, ME, ECE, and EEE combinations (see
`docs/PROJECT_STATUS.md`). M3C added `src/lib/policies/registry.ts` and an
empty unverified 2022 draft in `src/data/academic-policies/`; there are no
2024/2025 policy configs. M3D implemented generic marks validation in
`src/lib/validation/marks.ts` and exact-policy grade conversion boundaries in
`src/lib/calculations/grades.ts`. It added no VVCE thresholds or mappings;
other calculation modules remain stubs. Grade-conversion success tests use
synthetic test-only fixtures and do not establish academic correctness.

## Test baseline

At commit `9e927aa` (46 curriculum files), validation reported **305 tests passed
across five test files**; lint, typecheck, production build, and
`git diff --check` passed. Following the 2025 CV Sem 3–4 ingestion and 2024 CV
Sem 5–6 update (48 curriculum files), `npm run typecheck` and `npx eslint src tests`
passed on Linux, while Vitest (`npm test`) and Next SWC commands (`next lint` /
`next build`) require platform-matching native bindings (`node_modules` currently
contains `win32-x64-msvc` bindings) and should be rerun on Windows or after
installing Linux bindings. Lint/build report existing unused-parameter warnings
on calculation stubs and the `next lint` deprecation notice. No test result is a
claim of academic correctness for unverified policies.

Read `AGENTS.md`, then:

- `docs/PROJECT_STATUS.md` — current milestone, policy blockers, sequence.
- `docs/ARCHITECTURE.md` — component contracts and data-flow diagrams.
- `docs/ACADEMIC_REGULATIONS.md` — verified facts versus unverified rules.
- `docs/CURRICULUM_DATA.md` and `src/data/grading-schemes/README.md` — data
  sources and coverage.
- `docs/CALCULATION_METHODOLOGY.md` — formula evidence requirements.
- `docs/TESTING_STRATEGY.md` — immediate and regulation-dependent tests.
- `src/types/academic.ts` and `src/types/grading-scheme.ts` — existing
  curriculum/legacy grading types remain separate from the M3C policy model.

## Implemented APIs and next work: M3D

`src/lib/curriculum/registry.ts` exports `getSupportedCurriculumCombinations`,
`getCurriculum`, `validateCurriculum`, `parseCurriculumJson`, `getSubjects`,
`getSubjectByCode`, `getElectivesByGroup`, `getZeroCreditSubjects`, and
`selectSubjects`. Results use the `CurriculumResult<T>` discriminated union.
Records returned by registry/validation are cloned and deeply frozen.
Validation preserves verified/unverified statuses and source/version metadata.
See `docs/ARCHITECTURE.md` for validation rules and limitations.

M3C is implemented. Its public APIs include
`validateAcademicPolicyConfig`, `loadAcademicPolicyConfig`,
`parseAcademicPolicyConfig`, `registerAcademicPolicyConfig`,
`getAcademicPolicyBySchemeAndBatch`, `resolveAcademicPolicy`,
`getPolicyCategoryVerification`, and `resolveVerifiedPolicyCategory`. Exact
resolution uses scheme, admission batch, effective year, branch, and course
type. `officialEligible` is false for partially verified policies, even when
the queried category itself is verified. See `docs/ARCHITECTURE.md` and
`src/data/academic-policies/README.md`.

M3D marks APIs: `validateMarksAgainstMaximum`, `validateMarks`,
`validateCieMarks`, `validateSeeMarks`, `validateAggregateMarks`,
`validateCieSeeMarks`, and `validateAssessmentComponents`. Decimal input must
be explicitly enabled per applicable input rule; no rounding occurs. Absence
and withholding return states without a grade treatment.

M3D grade APIs: `marksToGrade` and `gradeToGradePoint`. They require exact
scheme/batch/effective-year/branch/course-type matches and verified threshold
and mapping categories. A partial policy can only yield a non-official
inspection result; missing/unverified required rules and unsupported matches
are structured outcomes. Synthetic success fixtures exist only in tests.

Proceed to M3E: SGPA and CGPA engines. Obtain authoritative batch/course-type
policy sources before official conversion or aggregate calculations. Never
silently use VVCE 2022 policy for 2024 or 2025.

## Academic blockers

Before official grade/GPA/predictor/planner/backlog outputs, obtain and
cross-reference official regulations for thresholds and grade points,
precision/rounding, fail/absence treatment, pass and eligibility conditions,
SGPA/CGPA aggregation, CIE components, SEE scaling, classification, lateral
entry, and repeat/backlog rules. See `docs/ACADEMIC_REGULATIONS.md`. Do not
label results official when any applicable policy is unverified.

## Commands

```bash
npm run lint
npm run typecheck
npm run build
npm test
```

The lint script is `next lint`; check its compatibility for migration before
Next.js 16. It passes on the current version with existing warnings. No
dependencies were added in M3B–M3D.
