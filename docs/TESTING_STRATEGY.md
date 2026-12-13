# GradePoint — Testing Strategy

**Last updated:** 2026-11-26
**Current coverage:** curriculum and policy registries, marks validation, and policy-dependent grade conversion

## Current test baseline

Vitest 4.1.12 is installed and configured through `npm test` (`vitest run`)
and `npm run test:watch` (`vitest`). Current suites include curriculum schema
and registry, policy registry, marks validation, and grade conversion. On
2026-11-24 (M3D), `npm.cmd test` reported **5 test files passed; 205 tests
passed; 0 failed**; following the 2024/2025 CV, ME, ECE, and EEE expansion
to 46 curriculum files (`9e927aa`), `docs/HANDOFF.md` recorded **305 tests
passed across five test files**. Adding 2025 CV Sem 3–4 (48 curriculum files)
adds two files and two registry test assertions, pending a Vitest rerun in an
environment with matching native bindings. Use Vitest output as the source of
truth. The previous M2 claim of 106 tests was reconciled to 105 in M3A; M3B
added 53 registry tests.

The suites check JSON parseability, top-level metadata, subject fields,
assessment totals, semester credit/elective consistency, exact registry
coverage for all 48 records, runtime schema/invariant failures, provenance and
status preservation, retrieval, immutability, selection errors, policy
matching and verification, supplied mark maxima, decimal-rule handling,
missing/incomplete inputs, absent/withheld states, and synthetic policy grade
conversion. The file scanner skips `schemes/`. The suites do not test GPA
calculations, predictors, planners, backlog behavior, or UI. There is no
coverage provider/coverage command configured.

## Testing principles

- Pure calculation tests import only calculation/domain modules; no React,
  Next.js, network, file writes, or student data.
- Test academic results only against verified, source-linked rules and
  examples. Never encode the unverified threshold table as expected truth.
- Test errors and provenance as well as numeric outputs.
- Test one public function at a time, then add boundary integration tests for
  registry → validation → policy resolution → calculation.
- 100% branch coverage is the project target for calculation modules once
  implemented. Coverage configuration is not yet present.

## Test matrix

| Case | Structural/validation test can be added now? | Requires verified regulation for result oracle? | Planned coverage |
|---|---:|---:|---|
| Normal calculation inputs | Yes: generic validation and synthetic policy grade conversion | Yes, for VVCE output or any academic formula | M3D boundary; per-function source-linked examples later |
| Zero-credit courses | Yes: preserve and validate record | Yes: inclusion/exclusion from GPA | SGPA and policy behavior |
| Electives | Yes: exactly one valid group choice; credit consistency | GPA semantics if policy-specific | Selection integration and SGPA |
| Missing marks | Yes | No, to assert missing-input rejection | Marks validation |
| Invalid marks | Yes, against an explicitly supplied maximum; no VVCE maximum is inferred | Yes, for official maxima and accepted precision | M3D generic validation; policy-specific maxima later |
| Decimal precision | Yes, explicit allow/reject/unspecified branches, without rounding | Yes, for VVCE acceptance and rounding outcome | M3D generic branch; official policy cases later |
| Incomplete semesters | Yes, completeness detection | Yes, whether provisional estimates are allowed | SGPA/CGPA orchestration |
| Failed subjects | Structural grade state can be represented | Yes, denominator, eligibility, GPA treatment | Grade, SGPA, CGPA |
| Absent students | Structural absent input can be represented | Yes, official grade/status and GPA treatment | Grade, SGPA, SEE |
| Backlog attempts | Validate same-subject/attempt record shape | Yes, replacement, cap, and attempt rules | CGPA and backlog simulator |
| Unsupported batch combinations | Yes | No | Curriculum registry |
| Unverified academic policies | Yes: block official result and retain status | No | Policy registry and report status |
| Mandatory eligibility conditions | Missing/unsupported condition handling can be tested | Yes, exact conditions and thresholds | SEE, IA, result classification |
| Impossible target scores | Generic infeasibility branches can be tested with explicitly synthetic policy fixtures | Yes, official feasibility output | SEE and target CGPA planner |

“Structural test can be added now” means a test may cover shape, rejection,
and provenance without claiming an academic outcome. Synthetic policies used
for algorithm branch coverage must be clearly labelled test-only and never
presented as VVCE values.

## Registry and schema tests implemented in M3B–M3D

- Registry tests cover every current key/file, unsupported combinations,
  missing records, parse and identity failures, malformed fields, invalid
  values, duplicate subject codes, elective consistency, total credits,
  provenance/status, zero-credit/elective retrieval, read-only records, and
  duplicate/unknown/conflicting selections.
- M3C tests cover exact scheme/batch/year/branch/course-type matching,
  unsupported/missing/ambiguous policies, verification per category,
  provenance, and no cross-batch fallback.
- M3D tests cover zero/max/negative/over-max/decimal values, invalid maxima,
  missing/incomplete assessment components, separate CIE/SEE checks,
  absent/withheld states, actual/estimated/hypothetical kinds, and conversion
  using synthetic policies explicitly labelled as test fixtures. These tests
  do not establish VVCE limits, decimal acceptance, thresholds, or mappings.

## Regulation-dependent tests

Wait for official sources before writing expected outcomes for grade boundary
marks, decimal rounding, fail/absence, independent eligibility, pass rules,
zero-credit GPA treatment, CIE/SEE formulas, CGPA/backlog replacement,
classification, lateral entry, and feasibility results. For each source,
record title, page/section, effective year, batch, course type, and verification
status beside its examples/tests.

## File conventions and commands

```text
tests/
├── curriculum/       # Current file integrity tests; future loader/registry
├── policy/           # Policy applicability, status, provenance
├── validation/       # Marks and record validation
├── calculations/    # Grades, SGPA, CGPA, predictors, planner, backlog
└── integration/      # Composition of boundaries; later UI flows
```

```bash
npm test
npm run test:watch
```

Do not claim coverage reports until a coverage provider/script is deliberately
added and documented. Adding dependencies requires approval and rationale in
`docs/ARCHITECTURE.md`.
