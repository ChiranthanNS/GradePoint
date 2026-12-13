# GradePoint — Architecture and Calculation Engine Design

**Status:** Milestones 3B–3C registries and M3D marks/grade boundaries implemented
**Last updated:** 2026-11-26

This document records the intended architecture and identifies the parts
implemented in M3B, M3C, and M3D. Curriculum lookup, policy configuration,
marks validation, and policy-dependent grade conversion are implemented.
SGPA/CGPA, predictors, planning, backlog simulation, UI, and formatting
functions remain stubs. No unverified academic rule may be used to produce a
result labelled official.

## Design principles

1. Curriculum facts (subjects, credits, semester, branch) are separate from
   academic policy (grade thresholds, eligibility, rounding, repeat rules).
2. Resolve the student's batch and policy explicitly. Never fall back to a
   policy for another batch or scheme.
3. Validate data at boundaries and pass validated, immutable inputs into pure
   calculation functions. Calculation functions do not read files, access the
   network, use React, or transmit marks.
4. Every result carries provenance: selected batch, branch, semester, curriculum
   source/version, policy identity/status, and assumptions where applicable.
5. An unverified policy may be used only in an explicitly labelled exploratory
   mode; its result must never be presented or exported as official.
6. Missing rules produce a typed failure or a clearly non-official outcome,
   never a guessed value.

## Current repository boundary

The current app consists of the Next.js App Router landing page and layout.
Curriculum JSON exists for 48 batch/branch/semester combinations (2022 CSE and
AIML semesters 3–8; 2024 CSE 3–6, AIML 3–8, CV 3–8, ME 3–4, ECE 3–6, EEE 3–6;
2025 CSE, AIML, CV, ECE, and EEE semesters 3–4). M3B
adds an explicit static registry, JSON parser/runtime validator, immutable
validated records, subject retrieval, and duplicate/elective selection checks.
A legacy 2022 grading-scheme template contains unverified values. The M3C
policy registry is independent from curriculum lookup and loads a separate
empty 2022 draft with no source citation or policy data; it does not import
those legacy thresholds. No 2024 or 2025 policy is registered. M3D adds generic
marks validation and a policy-dependent grade conversion boundary, but no
production academic policy values.

## Implemented M3B APIs

Implementation: `src/lib/curriculum/registry.ts`.

| API | Behavior |
|---|---|
| `getSupportedCurriculumCombinations()` | Returns the 48 registered batch/branch/semester keys. |
| `getCurriculum(selector)` | Loads, validates, and returns a deeply frozen record or a structured error. It never substitutes another batch/scheme. |
| `validateCurriculum(raw, expected?)` | Validates unknown data and optionally checks it against an expected registry identity; returns a cloned immutable record without promoting statuses. |
| `parseCurriculumJson(text, expected?)` | Parses JSON text and returns `INVALID_JSON` or the validation result. |
| `getSubjects(record)` | Returns the validated semester subject list as a structured result. |
| `getSubjectByCode(record, code)` | Returns one immutable subject or `undefined`. |
| `getElectivesByGroup(record, group)` | Returns group choices or `ELECTIVE_GROUP_NOT_FOUND`. |
| `getZeroCreditSubjects(record)` | Returns records whose official curriculum credit is zero. It does not determine GPA treatment. |
| `selectSubjects(record, codes)` | Resolves selected subjects and rejects duplicate codes, unknown codes, or multiple choices in one elective group. |

`CurriculumResult<T>` is a discriminated `{ ok, value }` / `{ ok, error }`
result. Errors include unsupported batch/branch/semester, missing curriculum,
invalid JSON/structure, identity mismatch, duplicate subject code, invalid
credit total/elective reference, missing elective group, duplicate/unknown
selection, and multiple choices in an elective group. Validation issues carry
a JSON-style field path and code.

The validator checks required metadata and source/version/status fields,
supported batch/branch/scheme/course-type identifiers, semester shape,
finite nonnegative credit/hour/assessment values, assessment component shape,
custom subject unverified provenance, unique subject codes, elective group
references and option-credit consistency, and declared total credits (core
subjects plus one option's credits per elective group). It preserves verified
and unverified statuses and provenance. Returned records and their nested
arrays/objects are deeply frozen, so official curriculum credits are read-only
at the API boundary.

The registry loads JSON through explicit static imports and does not validate
against the unverified grade-threshold template. Structural schema validation
is not proof that an academic value is correct or that a regulation is
verified. Custom subjects are not inserted into the official registry; if
provided to the validator as custom entries, they must use `isCustom: true`,
`status: "UNVERIFIED"`, and `sourceDocument: "USER_CUSTOM"`.

No validation dependency was added. The runtime validator uses local type
guards for the existing fixed JSON model; this keeps M3B within the current
dependency set and makes its checks explicit and directly testable.

Tests are in `tests/curriculum/curriculum-registry.test.ts` and cover all 48
keys/files, data shape and invariants, malformed input, provenance/status,
zero-credit/elective retrieval, and selection errors. They do not test GPA or
policy behavior.

## Proposed layers

```mermaid
flowchart LR
  UI[Next.js UI] --> App[Application orchestration]
  App --> CR[Curriculum Registry]
  CR --> CL[Curriculum Loader]
  CL --> SV[Runtime Schema Validation]
  SV --> CD[(Versioned curriculum JSON)]
  App --> PR[Academic Policy Registry]
  PR --> PC[(Batch and year policy configs)]
  App --> MV[Marks Validation]
  MV --> GC[Grade Conversion]
  GC --> SG[SGPA Calculator]
  SG --> CG[CGPA Calculator]
  App --> IA[Internal Assessment Predictor]
  App --> SEE[SEE Predictor]
  App --> PLAN[Target CGPA Planner]
  App --> BL[Backlog Simulator]
  SG --> RS[Result classification and provenance]
  CG --> RS
  IA --> RS
  SEE --> RS
  PLAN --> RS
  BL --> RS
  RS --> REP[Local report generation]
```

The registries and loader are adapters at the data boundary. The calculation
modules consume typed records and resolved policy values, not paths or JSON.
Application orchestration coordinates modules but contains no academic formula.
Report generation consumes a result with its provenance and must preserve its
official/unverified status.

## Implemented M3C academic policy registry

Implementation: `src/lib/policies/registry.ts`; seed draft:
`src/data/academic-policies/vvce-2022-draft.json`.

The policy configuration identifies `policyId`, `schemeId`, `admissionBatch`,
effective academic year, applicable branches, applicable course types,
`policyVersion` (software configuration SemVer, not a regulation edition),
aggregate and category verification status, source document/page or section,
and an entry for each of ten independent policy categories. These categories
cover thresholds, grade points, pass requirements, assessment components,
SGPA/CGPA rules, precision, absent/fail, repeat/backlog, and classification.
Each verified category requires its own data and provenance. Aggregate status
must accurately reflect category statuses.

| API | Behavior |
|---|---|
| `validateAcademicPolicyConfig(raw)` | Runtime-validates structure, identity, category statuses, version, provenance, threshold shape, and grade-point mapping shape; returns a cloned, deeply frozen policy or structured issues. |
| `loadAcademicPolicyConfig(raw)` / `parseAcademicPolicyConfig(text)` | Validate an object or parse and validate JSON. |
| `registerAcademicPolicyConfig(raw, registry?)` | Purely returns a new registry; rejects invalid configs and duplicate `policyId` without mutating the input registry. |
| `getAcademicPolicyBySchemeAndBatch(schemeId, batch, registry?)` | Exact scheme/batch lookup, with missing/ambiguous results as structured errors. |
| `resolveAcademicPolicy(query, registry?)` | Exact scheme, batch, effective year, branch, and course-type lookup; no cross-batch fallback. |
| `getPolicyCategoryVerification(policy, category)` | Returns category status and source fields. |
| `resolveVerifiedPolicyCategory(query, category, registry?)` | Resolves only a verified category; includes `officialEligible`, true only when the entire policy is verified. |

Policy calls use `PolicyResult<T>` and stable `PolicyErrorCode` values. The
validator checks structural consistency only; it cannot establish academic
correctness or verify source evidence. Category data is intentionally opaque
except for generic grade-threshold and grade-point mapping shape checks. M3D
implements a separate policy-dependent grade conversion boundary; GPA
formulas remain unimplemented. A verified category inside a partially
verified policy may be inspected, but cannot make a result official
(`officialEligible` remains false).

The built-in 2022 draft has unknown effective year and branch/course scope,
null provenance, and all categories `UNVERIFIED` with no values. Consequently
it can be inspected by scheme/batch but cannot resolve for a calculation
query. No policy for 2024 or 2025 exists. Obtain authoritative sources before
adding values; do not copy the legacy grading-scheme template into this
registry or infer regulations from successful validation.

## Implemented M3D marks validation and grade conversion

Marks validation is in `src/lib/validation/marks.ts` and performs pure
structural checks against caller-supplied maxima. It does not derive maxima,
scale CIE/SEE, round marks, or decide absence/withheld treatment.

| API | Behavior |
|---|---|
| `validateMarksAgainstMaximum(marks, maximum, options?)` / `validateMarks(...)` | Validates finite numeric marks and an explicit finite non-negative maximum; distinguishes missing, absent, withheld, actual, estimated, and hypothetical states. |
| `validateCieMarks`, `validateSeeMarks`, `validateAggregateMarks` | Apply the same generic range check with field-specific paths. |
| `validateCieSeeMarks(input)` | Validates CIE and SEE independently and returns both results; it does not scale or add them. |
| `validateAssessmentComponents(components, requiredIds?)` | Validates component-specific maxima, reports missing required component IDs and duplicate IDs, and preserves component mark states. |
| `validateCredits(credits)` | Retained generic finite/non-negative shape check; it does not determine GPA treatment. |
| `marksToGrade(marks, maximum, query, registry?, options?)` | Resolves exact policy and verified `gradeThresholds` plus `gradePointMapping`; returns structured status/errors, provenance policy, optional grade/point, and `officialEligible`. |
| `gradeToGradePoint(grade, query, registry?)` | Resolves the exact policy's verified mapping category; never uses a default mapping. |

All result states are explicit. Missing values are `INCOMPLETE`; invalid
numbers/ranges are `INVALID`; absent and withheld are returned as states with
no inferred grade. Estimated and hypothetical inputs remain labelled and
cannot be official. Decimal marks require `allowDecimals: true` from an
explicit caller rule; `false` rejects them and an omitted rule returns
`UNSUPPORTED`. No rounding is performed. Component maxima and aggregate
maxima are inputs and must come from the caller's applicable assessment
definition.

Grade conversion fails with `POLICY_UNVERIFIED` when a required policy
category is not verified; fractional conversion also requires the verified
`roundingPrecision` category. Missing, ambiguous, incomplete-scope, or
non-applicable policy matches are returned as `UNSUPPORTED` with the registry
error code. A category-verified but partially verified policy may produce a
non-official grade/point for inspection, with status `POLICY_UNVERIFIED` and
`officialEligible: false`. Marks below all supplied thresholds or with no
mapped grade return structured errors; the code does not invent a failing
grade or mapping. Even `officialEligible: true` is only a policy-boundary
eligibility signal; report/application layers must also establish verified
curriculum and valid actual inputs before labelling a complete result official.

Tests are in `tests/validation/marks-validation.test.ts` and
`tests/calculations/grade-conversion.test.ts`. Grade conversion uses isolated
synthetic test policies only; no synthetic policy is registered in production
data. The built-in VVCE 2022 draft remains entirely unverified.

## Academic policy configuration contract (design rationale)

Every policy configuration must identify:

| Field | Meaning |
|---|---|
| `schemeId` | Stable identifier of the regulatory scheme |
| `admissionBatch` | Explicit batch to which the policy applies |
| `effectiveAcademicYear` | Start/end or other source-defined effective period |
| `verificationStatus` | `VERIFIED`, `PARTIALLY_VERIFIED`, or `UNVERIFIED`, with category-level status |
| `sourceDocument` | Exact official source title/reference |
| `sourcePageOrSection` | Page, clause, or section supporting each rule |
| `applicableCourseTypes` | Explicit course types the rule covers; `ALL` only when supported, `null` when unknown |

The legacy TypeScript `GradingScheme` and its JSON template remain unchanged
and do not satisfy this contract. The new M3C config is separate. Missing,
unknown, or ambiguous identity/scope returns a structured error; it must never
silently substitute VVCE 2022 policy for 2024 or 2025.

## Data flow

```mermaid
flowchart TD
  A[Student selects admission batch, branch, semester] --> B[Normalize and validate selection]
  B --> C[Exact curriculum registry lookup]
  C --> D[Load curriculum record]
  D --> E[Runtime schema and provenance validation]
  E --> F[Student selects required subjects and elective choices]
  F --> G[Enter IA, SEE, and attempt data]
  G --> H[Validate presence, numeric form, ranges, and completeness]
  H --> I[Resolve policy by scheme, batch, effective year, course type]
  I --> J{Policy usable for requested result?}
  J -- No --> K[Return typed unsupported/unverified-policy outcome]
  J -- Yes --> L[Pure calculation module]
  L --> M[Classify outcome and attach provenance/status]
  M --> N[Render result]
  M --> O[Generate local report with same status and provenance]
```

Subject selection must enforce one valid selection per elective group where
the curriculum defines mutually exclusive alternatives. Zero-credit courses
remain visible when required, but their GPA treatment is a policy decision and
must not be inferred from the credit value alone. Incomplete semesters must
not be silently treated as final results.

## Module specifications

All errors below should be represented as stable, typed domain errors/results
(for example, unsupported combination, malformed curriculum, missing input,
invalid mark, policy unavailable, or infeasible target). Exact TypeScript
interfaces are a later implementation decision; do not change existing types
as part of this design phase.

### 1. Curriculum Registry

- **Responsibility:** Enumerate supported batch/branch/semester combinations
  and map each exact key to a curriculum resource.
- **Inputs:** Admission batch, branch code, semester; registry manifest.
- **Outputs:** Exact resource descriptor or `UNSUPPORTED_COMBINATION`.
- **Dependencies:** Static manifest and curriculum loader; no policy registry.
- **Validation:** Reject malformed selectors and ambiguous/duplicate keys.
- **Errors:** Unsupported combination, duplicate registry key, missing resource.
- **Tests:** Every registered key resolves once; unsupported keys do not fall
  back; uniqueness and coverage manifest checks.

### 2. Curriculum Loader

- **Responsibility:** Load a curriculum resource and preserve its source and
  version metadata.
- **Inputs:** Resource descriptor from registry.
- **Outputs:** Parsed, validated curriculum record.
- **Dependencies:** JSON import/file adapter and runtime schema validator.
- **Validation:** Parse failures; expected batch/branch/semester must agree
  with resource key; source metadata must be present.
- **Errors:** `CURRICULUM_NOT_FOUND`, `CURRICULUM_PARSE_ERROR`, or validation
  error with resource and field path.
- **Tests:** Valid record load; malformed JSON; absent resource; metadata/key
  mismatch; metadata preservation.

### 3. Runtime Schema Validation

- **Responsibility:** Validate untrusted JSON at runtime; TypeScript interfaces
  alone do not validate JSON.
- **Inputs:** Unknown JSON value and expected resource identity.
- **Outputs:** Validated curriculum/policy value or field-specific issues.
- **Dependencies:** Domain types and structural/invariant rules.
- **Validation:** Required fields, primitive types, enum membership, finite
  numbers, nonnegative credits/hours, valid electives, totals, source/status,
  assessment maxima and nested component shape. Do not infer missing values.
- **Errors:** Structured path/code/message issues; reject the full record if
  calculation-critical fields are invalid.
- **Tests:** Valid fixtures; missing/extra/mistyped fields; NaN/infinity;
  duplicate subject codes; elective inconsistency; totals; malformed
  provenance. Test fixtures must not invent official academic facts.

### 4. Academic Policy Registry

- **Responsibility:** Resolve policy by exact scheme, admission batch,
  effective academic year, and course type.
- **Inputs:** Student/curriculum identity and requested rule domain.
- **Outputs:** Matching policy with verification status and source provenance,
  or a typed no-match/ambiguous/unverified outcome.
- **Dependencies:** Versioned policy configurations and runtime validator.
- **Validation:** Require all policy identity/source fields in the contract
  above; prevent overlapping ambiguous applicability; verify status before
  official-result requests.
- **Errors:** `POLICY_NOT_FOUND`, `POLICY_AMBIGUOUS`, `POLICY_UNVERIFIED`,
  `POLICY_NOT_APPLICABLE`.
- **Tests:** Exact batch/year match; course-type applicability; missing policy;
  ambiguity; unverified policy blocked from official path; explicit check that
  2024/2025 never resolve to 2022 configuration implicitly.

### 5. Marks Validation

- **Responsibility:** Validate entered assessment values and completeness
  against the applicable assessment definition.
- **Inputs:** Unknown/raw mark values, component identity, policy/course
  assessment limits, requiredness, and semester completeness intent.
- **Outputs:** Validated marks or field-level errors/warnings.
- **Dependencies:** Assessment policy for maxima, eligibility, and permitted
  precision; no grade conversion.
- **Validation:** Missing versus zero, numeric finite values, lower/upper
  bounds, decimals/precision, duplicate or unknown components, required
  assessments, and incomplete-semester state.
- **Errors:** Return field-level invalid/missing/out-of-range/unsupported
  precision results; never coerce invalid input silently.
- **Tests:** Valid boundaries, negative/over-maximum, strings/NaN/infinity,
  missing mark, explicit zero, decimals, unknown component, incomplete input.

### 6. Grade Conversion

- **Responsibility:** Convert eligible final marks to grade and grade point
  using a resolved, applicable policy.
- **Inputs:** Validated marks and verified policy for batch/year/course type.
- **Outputs:** Grade result with policy and source provenance.
- **Dependencies:** Marks validation and policy registry output.
- **Validation:** Policy verified/applicable for official output; valid ordered
  thresholds and defined grade points; valid total range and precision.
- **Errors:** Policy unavailable/unverified, invalid marks, malformed policy;
  no guessed threshold or default grade.
- **Tests:** Each official threshold boundary and adjacent values, decimal
  behavior, invalid ranges, policy batch boundaries, absent outcome if the
  regulation defines one. Threshold fixtures wait for authoritative evidence.

### 7. SGPA Calculator

- **Responsibility:** Aggregate selected subject outcomes for one semester.
- **Inputs:** Complete selected subject results, curriculum identity, explicit
  verified SGPA policy.
- **Outputs:** SGPA, numerator/denominator, inclusion/exclusion explanation,
  completeness and provenance.
- **Dependencies:** Curriculum selection, grade conversion, verified credit
  inclusion, fail/absence and rounding rules.
- **Validation:** One selection per required elective group, no duplicate
  subjects, complete results, credit and grade consistency, nonzero eligible
  denominator.
- **Errors:** Empty/incomplete semester, zero denominator, duplicate/mismatched
  subject, policy unavailable. Do not silently drop a failed or zero-credit
  course absent a rule.
- **Tests:** Normal, single subject, electives, zero-credit, failed/absent,
  incomplete, denominator, precision, boundaries. Regulatory cases require
  official policy.

### 8. CGPA Calculator

- **Responsibility:** Aggregate completed semester/subject results according
  to the applicable cumulative policy.
- **Inputs:** Completed semester results and explicit batch policy; attempt
  identity where applicable.
- **Outputs:** CGPA and weighted totals, contributing records, provenance.
- **Dependencies:** SGPA/subject results and verified cross-semester credit,
  repeat, lateral-entry, and rounding rules.
- **Validation:** No duplicate semester/attempt records; compatible batch and
  scheme; required semesters/results complete for the requested calculation.
- **Errors:** Empty or mixed-scheme input, incomplete records, unresolved
  backlog history, policy unavailable.
- **Tests:** One/multiple semesters, unequal credits, missing semesters,
  repeated attempts, failed/absent handling, rounding; exact repeat semantics
  require regulation evidence.

### 9. Internal Assessment Predictor

- **Responsibility:** Calculate attainable/current IA totals and required
  remaining component marks from verified component weights.
- **Inputs:** Component marks completed, remaining components, target if
  requested, course type, verified assessment policy.
- **Outputs:** Current total, attainable range, required marks/feasibility, and
  source status.
- **Dependencies:** Policy registry and marks validation.
- **Validation:** Component identity, maxima, weights, completed/remaining
  consistency, rounding and eligibility.
- **Errors:** Missing component policy, impossible target, invalid marks,
  incomplete input. Never invent a test count or weighting.
- **Tests:** Normal/maximum cases, partial completion, invalid/missing
  components, attainable/impossible target; policy-dependent cases wait.

### 10. SEE Predictor

- **Responsibility:** Determine required raw SEE marks for a target grade and
  report feasibility subject to independent eligibility/pass rules.
- **Inputs:** Validated IA marks, target grade, course type, verified grade and
  assessment policy.
- **Outputs:** Required SEE mark, feasibility, eligibility conditions,
  already-achieved status where rules permit, provenance.
- **Dependencies:** Grade conversion, marks validation, policy registry.
- **Validation:** IA and SEE limits/scaling, independent minima, aggregate
  threshold, grade thresholds, rounding/whole-mark rules.
- **Errors:** Unverified/missing policy, invalid IA, impossible target,
  eligibility failure. No calculation based on an assumed 50:50 scaling rule.
- **Tests:** Feasible, boundary, impossible, eligibility failure, already met,
  precision and component type; official thresholds needed for expected marks.

### 11. Target CGPA Planner

- **Responsibility:** Determine required future performance to reach a target
  CGPA using known completed and remaining credit loads.
- **Inputs:** Completed results/credits, remaining semester credit plans,
  target, verified aggregation and maximum-grade policy.
- **Outputs:** Required outcome by remaining semester or plan, feasibility,
  maximum achievable result, provenance.
- **Dependencies:** CGPA aggregation and policy; curriculum credit lookup for
  future semesters.
- **Validation:** Target domain, positive/known credits, no missing completed
  credits, compatible policy, declared treatment of differing credit loads.
- **Errors:** Unsupported future curriculum, impossible target, invalid
  credits, policy unavailable. Do not assume equal semester credit loads.
- **Tests:** Already reached, feasible, impossible, unequal remaining credits,
  exact maximum, no remaining credits, missing curriculum/policy.

### 12. Backlog Simulator

- **Responsibility:** Simulate the CGPA effect of clearing/repeating a subject
  using verified attempt/replacement rules.
- **Inputs:** Original subject/attempt, subsequent result, credits, batch policy.
- **Outputs:** Before/after totals and CGPA, attempt treatment, warnings,
  provenance.
- **Dependencies:** CGPA engine, subject identity, verified backlog policy.
- **Validation:** Same subject and applicable scheme, attempt chronology,
  valid grades, caps and attempt count if specified.
- **Errors:** Unresolved attempt history, unknown replacement/cap rule,
  mismatched subject or policy. Must not assume latest/best-grade treatment.
- **Tests:** First clear, multiple attempts, grade improvement/decline, cap,
  repeat constraints, mixed batch and unresolved policy; policy expectations
  require official regulation.

## Result status and reporting

Every result should state `official` only when its curriculum record is
verified, the exact policy is verified and applicable, all required inputs are
valid, and no unresolved assumption affects the result. An exploratory result
using an unverified policy must be labelled `unverified` at the result and
report level, with the policy source/status and assumptions visible. Prefer to
block the official calculation path entirely while the policy is unverified.
Reports must preserve this status and provenance and must be generated locally;
student marks must not be transmitted to external AI or analytics services.

## Dependency and implementation policy

No new dependency is proposed by this design. Any later dependency requires
the rationale and approval described in `AGENTS.md` and this document's
dependency section. Calculation code remains in `src/lib/calculations/` and
pure. Runtime validation and registries should be placed in existing logical
areas unless an approved structure change is made.
