import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import type { CurriculumFile } from "../../src/types/grading-scheme";
import type { Subject, CourseType } from "../../src/types/academic";

const VALID_COURSE_TYPES: CourseType[] = [
  "THEORY",
  "THEORY_LAB",
  "LAB",
  "PROJECT",
  "SEMINAR",
  "INTERNSHIP",
  "AUDIT",
  "ACTIVITY",
  "ELECTIVE_THEORY",
  "ELECTIVE_LAB",
];

const DATA_DIR = path.resolve(__dirname, "../../src/data/grading-schemes");

/**
 * Recursively collect semester-N.json curriculum files,
 * excluding the `schemes/` subdirectory (which holds grading-scheme templates,
 * not curriculum semester files).
 */
function getAllCurriculumFiles(dir: string): string[] {
  let results: string[] = [];
  const list = fs.readdirSync(dir);
  for (const file of list) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      // Skip the `schemes/` directory — it contains grading-scheme templates,
      // not semester curriculum files.
      if (file === "schemes") continue;
      results = results.concat(getAllCurriculumFiles(fullPath));
    } else if (file.endsWith(".json")) {
      results.push(fullPath);
    }
  }
  return results;
}

const files = getAllCurriculumFiles(DATA_DIR);

describe("Curriculum Data Files Integrity & Schema Validation", () => {
  it("should have loaded all 48 verified curriculum files", () => {
    expect(files.length).toBe(48);
  });

  files.forEach((filePath) => {
    const relativePath = path.relative(DATA_DIR, filePath).replace(/\\/g, "/");

    describe(`File: ${relativePath}`, () => {
      const rawContent = fs.readFileSync(filePath, "utf-8");
      let data: CurriculumFile;

      it("should be valid parseable JSON", () => {
        expect(() => {
          data = JSON.parse(rawContent);
        }).not.toThrow();
      });

      it("should have valid top-level metadata", () => {
        data = JSON.parse(rawContent);
        expect(["2022", "2024", "2025"]).toContain(data.batch);
        expect(["CSE", "AIML", "CV", "ME", "ECE", "EEE"]).toContain(data.branch);
        expect(data.branchFull).toBeTruthy();
        expect(data.semester).toBeGreaterThanOrEqual(3);
        expect(data.semester).toBeLessThanOrEqual(8);
        expect(data.gradingSchemeId).toMatch(/^VVCE-(2022|2024|2025)$/);
        expect(data.status).toBe("VERIFIED");
        expect(data.sourceDocument).toBeTruthy();
        expect(data.verifiedDate).toBeTruthy();
        expect(data.verifiedBy).toBeTruthy();
        expect(Array.isArray(data.subjects)).toBe(true);
        expect(data.subjects.length).toBeGreaterThan(0);
      });

      it("should have valid subject records conforming to Subject interface", () => {
        data = JSON.parse(rawContent);
        for (const sub of data.subjects) {
          expect(sub.subjectCode).toBeTruthy();
          expect(typeof sub.subjectCode).toBe("string");
          expect(sub.subjectName).toBeTruthy();
          expect(typeof sub.credits).toBe("number");
          expect(sub.credits).toBeGreaterThanOrEqual(0);
          expect(VALID_COURSE_TYPES).toContain(sub.courseType);
          expect(typeof sub.lectureHours).toBe("number");
          expect(typeof sub.tutorialHours).toBe("number");
          expect(typeof sub.practicalHours).toBe("number");
          expect(typeof sub.isElective).toBe("boolean");

          if (sub.isElective) {
            expect(sub.electiveGroup).toBeTruthy();
          } else {
            expect(sub.electiveGroup).toBeNull();
          }

          expect(sub.assessmentScheme).toBeDefined();
          expect(sub.assessmentScheme.iaMaxMarks).toBe(50);
          expect(sub.assessmentScheme.seeMaxMarks).toBe(50);
          expect(sub.assessmentScheme.seeScaledTo).toBe(50);
          expect(sub.assessmentScheme.finalMaxMarks).toBe(100);
          expect(sub.status).toBe("VERIFIED");
          expect(sub.sourceDocument).toBe(data.sourceDocument);
        }
      });

      it("should calculate exact semester credits matching totalCredits", () => {
        data = JSON.parse(rawContent);

        // Core subjects (isElective == false)
        const coreSubjects = data.subjects.filter((s) => !s.isElective);
        const coreCredits = coreSubjects.reduce((acc, s) => acc + s.credits, 0);

        // Elective groups: select 1 subject per elective group
        const electiveGroups = new Map<string, number>();
        for (const sub of data.subjects) {
          if (sub.isElective && sub.electiveGroup) {
            if (!electiveGroups.has(sub.electiveGroup)) {
              electiveGroups.set(sub.electiveGroup, sub.credits);
            } else {
              // all choices in the same elective group must carry identical credits
              expect(sub.credits).toBe(electiveGroups.get(sub.electiveGroup));
            }
          }
        }

        const electiveCredits = Array.from(electiveGroups.values()).reduce(
          (acc, c) => acc + c,
          0
        );
        const calculatedSemesterCredits = coreCredits + electiveCredits;

        expect(calculatedSemesterCredits).toBe(data.totalCredits);
      });
    });
  });
});
