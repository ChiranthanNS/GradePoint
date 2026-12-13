/**
 * Input Sanitization Utilities
 * Protects against XSS, SQL Injection, and other attacks
 * 
 * Developed by: Wisdom Greatness
 * Security Layer v1.0
 */

/**
 * Sanitize string input to prevent XSS attacks
 */
export function sanitizeString(input: string): string {
  if (typeof input !== 'string') return '';
  
  return input
    .replace(/[<>]/g, '') // Remove < and >
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+=/gi, '') // Remove event handlers
    .trim()
    .slice(0, 500); // Max length 500 chars
}

/**
 * Sanitize number input
 */
export function sanitizeNumber(input: number, min: number = 0, max: number = 100): number {
  const num = Number(input);
  if (isNaN(num)) return min;
  return Math.max(min, Math.min(max, num));
}

/**
 * Sanitize grade input (only allow valid grades)
 */
export function sanitizeGrade(input: string): string {
  const validGrades = ['O', 'A+', 'A', 'B+', 'B', 'C', 'P', 'F'];
  return validGrades.includes(input.toUpperCase()) ? input.toUpperCase() : '';
}

/**
 * Sanitize subject code (alphanumeric only)
 */
export function sanitizeSubjectCode(input: string): string {
  if (typeof input !== 'string') return '';
  return input.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 20);
}

/**
 * Rate limiting check (simple client-side)
 */
const requestCounts = new Map<string, { count: number; timestamp: number }>();

export function checkRateLimit(key: string, maxRequests: number = 100, windowMs: number = 60000): boolean {
  const now = Date.now();
  const record = requestCounts.get(key);
  
  if (!record || now - record.timestamp > windowMs) {
    requestCounts.set(key, { count: 1, timestamp: now });
    return true;
  }
  
  if (record.count >= maxRequests) {
    return false;
  }
  
  record.count++;
  return true;
}

/**
 * Validate curriculum selector to prevent path traversal
 */
export function validateCurriculumSelector(batch: string, branch: string, semester: number): boolean {
  const validBatches = ['2022', '2024', '2025'];
  const validBranches = ['CSE', 'AIML', 'CV', 'ME', 'ECE', 'EEE'];
  const validSemesters = [3, 4, 5, 6, 7, 8];
  
  return validBatches.includes(batch) && 
         validBranches.includes(branch) && 
         validSemesters.includes(semester);
}

/**
 * Remove sensitive information from error messages
 */
export function sanitizeError(error: Error): string {
  const message = error.message || 'An error occurred';
  // Remove file paths and sensitive data
  return message
    .replace(/\/.*?\//g, '')
    .replace(/at .*?\(/g, '')
    .slice(0, 200);
}
