/**
 * Unit tests for SGPA calculation engine
 *
 * Tests verify:
 * - Basic SGPA calculation with verified policy
 * - SGPA calculation with unverified policy (UNOFFICIAL status)
 * - Failed subjects (F grade with zero grade point)
 * - Zero-credit subjects (AUDIT)
 * - Error handling for empty subjects array
 * - Error handling for zero total credits
 * - Verification status propagation
 * - Two decimal precision rounding
 */

import { describe, it, expect } from "vitest";
import { calculateSGPA } from "./sgpa";
import type { SubjectResult } from "./types";

describe("calculateSGPA", () => {
  /**
   * Test 1: Basic calculation with verified policy
   * 
   * Requirements: 1.1, 1.3, 1.5, 1.7
   * 
   * Scenario:
   * - 3 subjects with verified status
   * - All have valid grades and grade points
   * - Expected SGPA = (4×10 + 3×9 + 4×8) / (4+3+4) = (40+27+32)/11 = 99/11 ≈ 9.00
   */
  it("should calculate SGPA with verified policy", () => {
    const subjects: SubjectResult[] = [
      {
        code: "21CS41",
        credits: 4,
        cieMarks: 40,
        seeMarks: 60,
        totalMarks: 100,
        grade: "O",
        gradePoint: 10,
        creditProduct: 40,
        status: "VERIFIED",
      },
      {
        code: "21CS42",
        credits: 3,
        cieMarks: 35,
        seeMarks: 45,
        totalMarks: 80,
        grade: "A+",
        gradePoint: 9,
        creditProduct: 27,
        status: "VERIFIED",
      },
      {
        code: "21CS43",
        credits: 4,
        cieMarks: 30,
        seeMarks: 40,
        totalMarks: 70,
        grade: "A",
        gradePoint: 8,
        creditProduct: 32,
        status: "VERIFIED",
      },
    ];

    const result = calculateSGPA(subjects);

    expect(result.sgpa).toBe(9.0);
    expect(result.totalCredits).toBe(11);
    expect(result.totalCreditProducts).toBeCloseTo(99, 1);
    expect(result.verificationStatus).toBe("OFFICIAL");
    expect(result.subjects).toHaveLength(3);
    expect(result.timestamp).toMatch(/\d{4}-\d{2}-\d{2}T/);
  });

  /**
   * Test 2: Calculation with unverified policy
   * 
   * Requirements: 1.4, 1.5
   * 
   * Scenario:
   * - Mix of verified and unverified subjects
   * - Expected SGPA should be UNOFFICIAL if ANY subject is unverified
   * - SGPA = (4×10 + 3×9) / (4+3) = 67/7 ≈ 9.57
   */
  it("should mark SGPA as UNOFFICIAL if any subject is unverified", () => {
    const subjects: SubjectResult[] = [
      {
        code: "21CS41",
        credits: 4,
        cieMarks: 40,
        seeMarks: 60,
        totalMarks: 100,
        grade: "O",
        gradePoint: 10,
        creditProduct: 40,
        status: "VERIFIED",
      },
      {
        code: "CUSTOM01",
        credits: 3,
        cieMarks: 35,
        seeMarks: 45,
        totalMarks: 80,
        grade: "A+",
        gradePoint: 9,
        creditProduct: 27,
        status: "UNVERIFIED",
      },
    ];

    const result = calculateSGPA(subjects);

    expect(result.sgpa).toBeCloseTo(9.57, 1);
    expect(result.verificationStatus).toBe("UNOFFICIAL");
    expect(result.subjects).toHaveLength(2);
  });

  /**
   * Test 3: Failed subject (F grade with zero grade point)
   * 
   * Requirements: 1.3, 1.5, 1.7
   * 
   * Scenario:
   * - Subject with F grade (grade point = 0)
   * - Credit product = 4 × 0 = 0
   * - SGPA = (4×10 + 4×0 + 3×9) / (4+4+3) = (40+0+27)/11 = 67/11 ≈ 6.09
   */
  it("should handle failed subjects (F grade) correctly", () => {
    const subjects: SubjectResult[] = [
      {
        code: "21CS41",
        credits: 4,
        cieMarks: 40,
        seeMarks: 60,
        totalMarks: 100,
        grade: "O",
        gradePoint: 10,
        creditProduct: 40,
        status: "VERIFIED",
      },
      {
        code: "21CS42",
        credits: 4,
        cieMarks: 10,
        seeMarks: 15,
        totalMarks: 25,
        grade: "F",
        gradePoint: 0,
        creditProduct: 0,
        status: "VERIFIED",
      },
      {
        code: "21CS43",
        credits: 3,
        cieMarks: 35,
        seeMarks: 45,
        totalMarks: 80,
        grade: "A+",
        gradePoint: 9,
        creditProduct: 27,
        status: "VERIFIED",
      },
    ];

    const result = calculateSGPA(subjects);

    expect(result.sgpa).toBeCloseTo(6.09, 1);
    expect(result.totalCredits).toBe(11);
    expect(result.totalCreditProducts).toBeCloseTo(67, 0);
    expect(result.verificationStatus).toBe("OFFICIAL");
  });

  /**
   * Test 4: Zero-credit subject (AUDIT)
   * 
   * Requirements: 1.3, 1.7
   * 
   * Scenario:
   * - Subject with 0 credits (audit)
   * - Contributes 0 to both totalCredits and totalCreditProducts
   * - SGPA = (4×10 + 3×9) / (4+3) = 67/7 ≈ 9.57
   */
  it("should handle zero-credit subjects (AUDIT) correctly", () => {
    const subjects: SubjectResult[] = [
      {
        code: "21CS41",
        credits: 4,
        cieMarks: 40,
        seeMarks: 60,
        totalMarks: 100,
        grade: "O",
        gradePoint: 10,
        creditProduct: 40,
        status: "VERIFIED",
      },
      {
        code: "AUDIT01",
        credits: 0,
        cieMarks: 50,
        seeMarks: 50,
        totalMarks: 100,
        grade: "O",
        gradePoint: 10,
        creditProduct: 0,
        status: "VERIFIED",
      },
      {
        code: "21CS43",
        credits: 3,
        cieMarks: 35,
        seeMarks: 45,
        totalMarks: 80,
        grade: "A+",
        gradePoint: 9,
        creditProduct: 27,
        status: "VERIFIED",
      },
    ];

    const result = calculateSGPA(subjects);

    expect(result.sgpa).toBeCloseTo(9.57, 1);
    expect(result.totalCredits).toBe(7); // 4 + 0 + 3
    expect(result.totalCreditProducts).toBeCloseTo(67, 0); // 40 + 0 + 27
    expect(result.verificationStatus).toBe("OFFICIAL");
  });

  /**
   * Test 5: Null grade point (absent/withheld)
   * 
   * Requirements: 1.3, 1.8
   * 
   * Scenario:
   * - Subject with null grade point (absent/withheld status)
   * - Contributes 0 to totalCreditProducts but credits count normally
   * - SGPA = (4×10 + 3×9) / (4+3+4) = 67/11 ≈ 6.09
   */
  it("should handle null grade points (absent/withheld) correctly", () => {
    const subjects: SubjectResult[] = [
      {
        code: "21CS41",
        credits: 4,
        cieMarks: 40,
        seeMarks: 60,
        totalMarks: 100,
        grade: "O",
        gradePoint: 10,
        creditProduct: 40,
        status: "VERIFIED",
      },
      {
        code: "21CS42",
        credits: 4,
        cieMarks: null,
        seeMarks: null,
        totalMarks: null,
        grade: null,
        gradePoint: null,
        creditProduct: 0,
        status: "VERIFIED",
      },
      {
        code: "21CS43",
        credits: 3,
        cieMarks: 35,
        seeMarks: 45,
        totalMarks: 80,
        grade: "A+",
        gradePoint: 9,
        creditProduct: 27,
        status: "VERIFIED",
      },
    ];

    const result = calculateSGPA(subjects);

    expect(result.sgpa).toBeCloseTo(6.09, 1);
    expect(result.totalCredits).toBe(11);
    expect(result.totalCreditProducts).toBeCloseTo(67, 0);
  });

  /**
   * Test 6: Empty subjects array should throw error
   * 
   * Requirements: 1.8
   */
  it("should throw error for empty subjects array", () => {
    expect(() => {
      calculateSGPA([]);
    }).toThrow("Cannot calculate SGPA: subjects array is empty");
  });

  /**
   * Test 7: Zero total credits should throw error
   * 
   * Requirements: 1.8
   * 
   * Scenario:
   * - All subjects have 0 credits
   * - Total credits = 0, which is invalid
   */
  it("should throw error for zero total credits", () => {
    const subjects: SubjectResult[] = [
      {
        code: "AUDIT01",
        credits: 0,
        cieMarks: 40,
        seeMarks: 60,
        totalMarks: 100,
        grade: "O",
        gradePoint: 10,
        creditProduct: 0,
        status: "VERIFIED",
      },
      {
        code: "AUDIT02",
        credits: 0,
        cieMarks: 35,
        seeMarks: 45,
        totalMarks: 80,
        grade: "A+",
        gradePoint: 9,
        creditProduct: 0,
        status: "VERIFIED",
      },
    ];

    expect(() => {
      calculateSGPA(subjects);
    }).toThrow("Cannot calculate SGPA: total credits is zero");
  });

  /**
   * Test 8: Two decimal precision rounding
   * 
   * Requirements: 1.7
   * 
   * Scenario:
   * - SGPA calculation results in repeating decimal
   * - Should round to exactly 2 decimal places
   * - SGPA = (4×10 + 3×8.5) / (4+3) = (40+25.5)/7 = 65.5/7 ≈ 9.36
   */
  it("should round SGPA to two decimal places", () => {
    const subjects: SubjectResult[] = [
      {
        code: "21CS41",
        credits: 4,
        cieMarks: 40,
        seeMarks: 60,
        totalMarks: 100,
        grade: "O",
        gradePoint: 10,
        creditProduct: 40,
        status: "VERIFIED",
      },
      {
        code: "21CS42",
        credits: 3,
        cieMarks: 30,
        seeMarks: 42.5,
        totalMarks: 72.5,
        grade: "B+",
        gradePoint: 8.5,
        creditProduct: 25.5,
        status: "VERIFIED",
      },
    ];

    const result = calculateSGPA(subjects);

    // 65.5 / 7 = 9.357142...
    expect(result.sgpa).toBe(9.36);
    expect(String(result.sgpa).split(".")[1].length).toBeLessThanOrEqual(2);
  });

  /**
   * Test 9: Single subject
   * 
   * Requirements: 1.3, 1.5, 1.7
   * 
   * Scenario:
   * - Only one subject
   * - SGPA = (4×9) / 4 = 36/4 = 9.00
   */
  it("should calculate SGPA for single subject", () => {
    const subjects: SubjectResult[] = [
      {
        code: "21CS41",
        credits: 4,
        cieMarks: 35,
        seeMarks: 45,
        totalMarks: 80,
        grade: "A+",
        gradePoint: 9,
        creditProduct: 36,
        status: "VERIFIED",
      },
    ];

    const result = calculateSGPA(subjects);

    expect(result.sgpa).toBe(9.0);
    expect(result.totalCredits).toBe(4);
    expect(result.verificationStatus).toBe("OFFICIAL");
  });

  /**
   * Test 10: Perfect SGPA (all O grades)
   * 
   * Requirements: 1.3, 1.5, 1.7
   * 
   * Scenario:
   * - All subjects have O grade (10 grade point)
   * - SGPA = (4×10 + 3×10 + 4×10) / (4+3+4) = 110/11 = 10.00
   */
  it("should calculate perfect SGPA (10.0) correctly", () => {
    const subjects: SubjectResult[] = [
      {
        code: "21CS41",
        credits: 4,
        cieMarks: 50,
        seeMarks: 100,
        totalMarks: 150,
        grade: "O",
        gradePoint: 10,
        creditProduct: 40,
        status: "VERIFIED",
      },
      {
        code: "21CS42",
        credits: 3,
        cieMarks: 50,
        seeMarks: 100,
        totalMarks: 150,
        grade: "O",
        gradePoint: 10,
        creditProduct: 30,
        status: "VERIFIED",
      },
      {
        code: "21CS43",
        credits: 4,
        cieMarks: 50,
        seeMarks: 100,
        totalMarks: 150,
        grade: "O",
        gradePoint: 10,
        creditProduct: 40,
        status: "VERIFIED",
      },
    ];

    const result = calculateSGPA(subjects);

    expect(result.sgpa).toBe(10.0);
    expect(result.verificationStatus).toBe("OFFICIAL");
  });

  /**
   * Test 11: Minimum SGPA (all F grades)
   * 
   * Requirements: 1.3, 1.5, 1.7
   * 
   * Scenario:
   * - All subjects have F grade (0 grade point)
   * - SGPA = (4×0 + 3×0 + 4×0) / (4+3+4) = 0/11 = 0.00
   */
  it("should calculate minimum SGPA (0.0) correctly", () => {
    const subjects: SubjectResult[] = [
      {
        code: "21CS41",
        credits: 4,
        cieMarks: 10,
        seeMarks: 15,
        totalMarks: 25,
        grade: "F",
        gradePoint: 0,
        creditProduct: 0,
        status: "VERIFIED",
      },
      {
        code: "21CS42",
        credits: 3,
        cieMarks: 10,
        seeMarks: 15,
        totalMarks: 25,
        grade: "F",
        gradePoint: 0,
        creditProduct: 0,
        status: "VERIFIED",
      },
      {
        code: "21CS43",
        credits: 4,
        cieMarks: 10,
        seeMarks: 15,
        totalMarks: 25,
        grade: "F",
        gradePoint: 0,
        creditProduct: 0,
        status: "VERIFIED",
      },
    ];

    const result = calculateSGPA(subjects);

    expect(result.sgpa).toBe(0.0);
    expect(result.verificationStatus).toBe("OFFICIAL");
  });

  /**
   * Test 12: Verification status propagation - all unverified
   * 
   * Requirements: 1.4, 1.5
   * 
   * Scenario:
   * - All subjects are unverified
   * - Result should be UNOFFICIAL
   */
  it("should mark all-unverified subjects as UNOFFICIAL", () => {
    const subjects: SubjectResult[] = [
      {
        code: "CUSTOM01",
        credits: 4,
        cieMarks: 40,
        seeMarks: 60,
        totalMarks: 100,
        grade: "O",
        gradePoint: 10,
        creditProduct: 40,
        status: "UNVERIFIED",
      },
      {
        code: "CUSTOM02",
        credits: 3,
        cieMarks: 35,
        seeMarks: 45,
        totalMarks: 80,
        grade: "A+",
        gradePoint: 9,
        creditProduct: 27,
        status: "UNVERIFIED",
      },
    ];

    const result = calculateSGPA(subjects);

    expect(result.verificationStatus).toBe("UNOFFICIAL");
    expect(result.sgpa).toBeCloseTo(9.57, 1);
  });

  /**
   * Test 13: Mixed credits and grades
   * 
   * Requirements: 1.3, 1.5, 1.7
   * 
   * Scenario:
   * - Various credit values (1, 2, 3, 4)
   * - Various grades (O, A+, A, B+, B, C, P)
   * - Complex calculation to verify correctness
   */
  it("should handle complex mixed credit and grade combinations", () => {
    const subjects: SubjectResult[] = [
      {
        code: "21CS41",
        credits: 4,
        cieMarks: 40,
        seeMarks: 60,
        totalMarks: 100,
        grade: "O",
        gradePoint: 10,
        creditProduct: 40,
        status: "VERIFIED",
      },
      {
        code: "21CS42",
        credits: 2,
        cieMarks: 35,
        seeMarks: 45,
        totalMarks: 80,
        grade: "A+",
        gradePoint: 9,
        creditProduct: 18,
        status: "VERIFIED",
      },
      {
        code: "21CS43",
        credits: 3,
        cieMarks: 30,
        seeMarks: 40,
        totalMarks: 70,
        grade: "A",
        gradePoint: 8,
        creditProduct: 24,
        status: "VERIFIED",
      },
      {
        code: "21CS44",
        credits: 1,
        cieMarks: 25,
        seeMarks: 35,
        totalMarks: 60,
        grade: "B+",
        gradePoint: 7,
        creditProduct: 7,
        status: "VERIFIED",
      },
    ];

    const result = calculateSGPA(subjects);

    // (40+18+24+7) / (4+2+3+1) = 89/10 = 8.9
    expect(result.sgpa).toBe(8.9);
    expect(result.totalCredits).toBe(10);
    expect(result.totalCreditProducts).toBe(89);
    expect(result.verificationStatus).toBe("OFFICIAL");
  });
});
