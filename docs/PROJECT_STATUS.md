# GradePoint — Project Status

**Last updated:** 2026-11-26
**Current milestone:** Milestone 3D — Marks Validation and Policy-Dependent Grade Conversion
**Active branch:** `chore/project-foundation`

## Milestone summary

| Milestone | Status | Scope |
|---|---|---|
| M1 — Foundation | ✅ Complete | Next.js/TypeScript project, initial types, stubs, requirements and guidance |
| M1.1 — Documentation corrections | ✅ Complete | Corrected initial setup and stack documentation |
| M2 — Curriculum research/data | ✅ Reported complete | 26 curriculum files for 2022/2024/2025 CSE and AIML; schema tests; documented verified curriculum facts and remaining policy gaps |
| M3A — Architecture design | ✅ Complete | Reconciled requested docs, documented module contracts/diagrams/test matrix/roadmap; no source or academic data changed |
| M3B — Curriculum registry and runtime validation | ✅ Complete | Exact registry for 26 records, runtime schema checks, immutable subject retrieval/selection APIs, and comprehensive tests |
| M3C — Academic policy registry | ✅ Complete | Independent versioned policy schema, exact resolver, category-level verification, structured validation and errors; no policy values promoted |
| M3D — Marks validation and grade conversion boundary | ✅ Complete | Generic marks validation and exact-policy threshold/mapping boundary; no real VVCE grade policy added |
| M3E onward | ⏳ Planned | GPA and policy-gated calculations as sequenced below |

M2's reported lint/typecheck/build results are historical handoff claims, not
rerun during M3A. M3B quality-gate results are recorded below.

## Current implementation

- Next.js App Router page and root layout; no calculator UI or results flow.
- 48 curriculum JSON files covering:
  - 2022: CSE (sem 3–8), AIML (sem 3–8)
  - 2024: CSE (sem 3–6), AIML (sem 3–8), CV (sem 3–8), ME (sem 3–4), ECE (sem 3–6), EEE (sem 3–6)
  - 2025: CSE (sem 3–4), AIML (sem 3–4), CV (sem 3–4), ECE (sem 3–4), EEE (sem 3–4)
- One 2022 grading-scheme JSON template, marked unverified. No policy
  configuration for 2024 or 2025.
- `src/lib/curriculum/registry.ts` provides lookup, runtime JSON validation,
  structured errors, immutable records, subject/elective/zero-credit retrieval,
  and duplicate/elective selection checks for all 48 registered combinations.
- `src/lib/policies/registry.ts` defines ten independent policy categories,
  validates configuration structure/provenance/version, provides immutable
  registration and exact scheme/batch/year/branch/course-type resolution, and
  reports category verification without promoting status. M3C data is in
  `src/data/academic-policies/`; the sole 2022 record is an empty unverified
  draft. There are no 2024 or 2025 policy configs.
- `src/lib/validation/marks.ts` validates marks against explicit caller
  maxima, separate CIE/SEE and aggregate values, component completeness,
  actual/estimated/hypothetical input, absent/withheld states, and explicit
  decimal-input rules. It performs no scaling or rounding.
- `src/lib/calculations/grades.ts` resolves exact policy and uses only verified
  threshold and grade-point categories. Unverified/partial policies cannot
  produce official-eligible results. No production grade values are bundled.
- SGPA, CGPA, predictors, planning, backlog simulation, and formatting
  exports remain unimplemented.
- Curriculum, policy, marks, and grade-boundary tests are present. There is
  no coverage report or UI integration test suite.

## M3B quality results

Ran the required quality gates on 2026-11-23 using the locked dependencies:

```text
Lint       passed (existing stub unused-parameter warnings; next lint deprecation notice)
Typecheck  passed
Tests      2 files passed; 158 tests passed
Build      passed (same existing stub lint warnings)
```

M3A's measured baseline was 105 tests; M3B added 53 tests, for 158 passing
tests. The registry suite enumerates all 26 combinations and exercises each
record through runtime validation. `git diff --check` passed before commit.

## M3C quality results

M3C validation: **179 tests passed across three files**; typecheck passed;
lint passed with existing unused-parameter warnings and the `next lint`
deprecation notice; production build passed with the same existing warnings;
`git diff --check` passed. Passing structural checks is not evidence that
academic rules or citations are correct.

## M3D quality results

M3D validation: **205 tests passed across five files**; typecheck passed;
lint passed with existing unused-parameter warnings and the `next lint`
deprecation notice; production build passed with the same existing warnings;
`git diff --check` passed. Grade conversion's verified-policy success path is
covered only by explicitly synthetic test fixtures, not VVCE source data.

## Curriculum coverage

| Batch | CSE | AIML | CV | ME | ECE | EEE |
|---|---|---|---|---|---|---|
| 2022 | Semesters 3–8 | Semesters 3–8 | — | — | — | — |
| 2024 | Semesters 3–6 | Semesters 3–8 | Semesters 3–8 | Semesters 3–4 | Semesters 3–6 | Semesters 3–6 |
| 2025 | Semesters 3–4 | Semesters 3–4 | Semesters 3–4 | — | Semesters 3–4 | Semesters 3–4 |

Not present: semesters 1–2 for all; CSE 2024 semesters 7–8; ME 2024 semesters
5–8; ECE/EEE 2024 semesters 7–8; 2025 semesters 5–8; CSE-DS, ISE.

## Academic policy blockers

See `docs/ACADEMIC_REGULATIONS.md`. Grade thresholds, grade points, treatment
of failed/absent results, credit-bearing pass/eligibility rules, rounding,
SGPA/CGPA policy, CIE component breakdown, classification, repeat/backlog
handling, and lateral-entry rules remain unverified. Curriculum-level credit
and aggregate assessment facts documented as verified do not settle these
calculation rules. Do not produce an official result without an exact verified
policy for scheme, batch, effective academic year, and course type.

## Remaining implementation roadmap

| Milestone | Deliverable | Dependency / exit condition |
|---|---|---|
| **M3B** | Curriculum registry and runtime validation | ✅ Complete; see `docs/ARCHITECTURE.md`. |
| **M3C** | Academic policy registry/configuration | ✅ Complete as infrastructure. Exact scheme, batch, year, branch, and course-type matching; per-category provenance/status; no 2022 fallback. Official calculations still require verified policy data. |
| **M3D** | Marks validation and policy-dependent grade conversion | ✅ Complete as a generic validation and policy-gated boundary. Official VVCE conversion remains gated on verified exact-batch/course policy data and precision rules. |
| **M3E** | SGPA and CGPA engines | Depends on verified inclusion, weighting, completeness, rounding, repeat, and lateral-entry rules for the intended scope. |
| **M3F** | Internal assessment and SEE predictors | Depends on verified CIE components/weights, raw-to-scaled SEE, eligibility, pass rules, thresholds, and rounding. |
| **M3G** | Target CGPA planner | Depends on M3E, verified maximum/aggregation rules, and curriculum credit plans for future semesters. |
| **M3H** | Backlog simulator | Depends on M3E and verified attempt, grade replacement/cap, and subject matching rules. |

M3B through M3D precede GPA code so no module can accidentally bind to an
implicit policy. M3F follows M3D/E dependencies. M3G and M3H can be developed
independently after M3E, but are sequenced to keep the backlog simulator's
repeat semantics explicitly evidence-gated. Every public calculation requires
tests alongside implementation; do not invent expected academic outputs.

## Known engineering issues

- Documentation was stale and has been reconciled in the requested files.
- `npm run lint` is configured as `next lint`; verify command compatibility
  for migration before Next.js 16. It passes on the current Next.js version
  with warnings.
- Project status previously recorded two transitive PostCSS audit findings in
  Next.js 15.5.29; no dependency changes were made in M3A.
- M3A made no code/data changes. M3B through M3D preserve the existing
  curriculum JSON, academic policy facts, and dependencies. No real threshold
  or mapping was added in M3D.
