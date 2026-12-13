# Tests

Vitest is installed. Run the current suite with `npm test` and watch mode with
`npm run test:watch`.

## Current tests

- `curriculum/curriculum-schema.test.ts` scans the 48 semester JSON files while
  excluding `src/data/grading-schemes/schemes/`. It checks JSON parsing,
  top-level metadata, selected subject fields, assessment aggregate values, and
  semester credit/elective consistency.
- `curriculum/curriculum-registry.test.ts` tests the registry, runtime
  validator, immutable retrieval, and selection errors against all 48
  registered combinations.
- `policies/academic-policy-registry.test.ts` tests policy config validation,
  exact scheme/batch/year/branch/course-type resolution, and category
  verification status handling.
- `validation/marks-validation.test.ts` tests generic marks validation,
  decimal-input rules, component completeness, and absent/withheld states.
- `calculations/grade-conversion.test.ts` tests exact-policy grade conversion
  and grade-point boundaries using synthetic test fixtures.

At commit `9e927aa` (46 curriculum files), the measured baseline was **305 tests
passed across five test files** (before adding 2025 CV Sem 3–4). SGPA, CGPA,
predictor, planner, and backlog calculation tests do not exist yet.

## Planned structure

See `docs/TESTING_STRATEGY.md` for the immediate and regulation-dependent test
matrix. Planned areas are `curriculum/`, `policy/`, `validation/`,
`calculations/`, and later `integration/`. Do not use unverified grade
thresholds or assumed regulations as expected outputs. Synthetic fixtures may
test generic branches but must be labelled as test-only, not VVCE data.
