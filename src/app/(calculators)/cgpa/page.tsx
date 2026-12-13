'use client';

import { useState } from 'react';
import { Plus, Trash2, TrendingUp } from 'lucide-react';

interface Semester {
  id: string;
  number: number;
  sgpa: number;
  credits: number;
}

export default function CGPACalculatorPage() {
  const [semesters, setSemesters] = useState<Semester[]>([
    { id: '1', number: 1, sgpa: 0, credits: 0 },
  ]);
  const [useCredits, setUseCredits] = useState(true);

  const addSemester = () => {
    setSemesters([
      ...semesters,
      {
        id: Date.now().toString(),
        number: semesters.length + 1,
        sgpa: 0,
        credits: 0,
      },
    ]);
  };

  const removeSemester = (id: string) => {
    if (semesters.length > 1) {
      setSemesters(semesters.filter((s) => s.id !== id).map((s, idx) => ({
        ...s,
        number: idx + 1,
      })));
    }
  };

  const updateSemester = (id: string, field: 'sgpa' | 'credits', value: number) => {
    setSemesters(
      semesters.map((s) => (s.id === id ? { ...s, [field]: value } : s))
    );
  };

  const calculateCGPA = () => {
    if (useCredits) {
      // Credit-weighted calculation
      const validSemesters = semesters.filter((s) => s.sgpa > 0 && s.credits > 0);
      if (validSemesters.length === 0) return '0.00';

      const totalCredits = validSemesters.reduce((sum, s) => sum + s.credits, 0);
      const totalPoints = validSemesters.reduce((sum, s) => sum + s.sgpa * s.credits, 0);

      return totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : '0.00';
    } else {
      // Simple average calculation (no credits)
      const validSemesters = semesters.filter((s) => s.sgpa > 0);
      if (validSemesters.length === 0) return '0.00';

      const totalSGPA = validSemesters.reduce((sum, s) => sum + s.sgpa, 0);
      return (totalSGPA / validSemesters.length).toFixed(2);
    }
  };

  const cgpa = calculateCGPA();
  const totalCredits = semesters.reduce((sum, s) => sum + s.credits, 0);
  const validSemesters = useCredits 
    ? semesters.filter((s) => s.sgpa > 0 && s.credits > 0).length
    : semesters.filter((s) => s.sgpa > 0).length;

  const getClassification = (cgpa: number) => {
    if (cgpa >= 7.75) return 'First Class with Distinction';
    if (cgpa >= 6.25) return 'First Class';
    if (cgpa >= 5.5) return 'Second Class';
    if (cgpa >= 5.0) return 'Pass Class';
    return 'Below Pass';
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">CGPA Calculator</h1>
        <p className="text-gray-600 mt-2">
          Calculate your Cumulative Grade Point Average across all semesters
        </p>
        <div className="mt-4 inline-flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-800 text-sm px-3 py-1 rounded-full">
          <span className="font-semibold">⚠ UNOFFICIAL</span>
          <span>Results are unverified - for estimation only</span>
        </div>
      </div>

      {/* Semesters Input */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h2 className="text-lg font-semibold text-gray-900">Semester-wise SGPA</h2>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useCredits}
                  onChange={(e) => setUseCredits(e.target.checked)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700 font-medium">Include Credits</span>
              </label>
            </div>
            <button
              onClick={addSemester}
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="h-4 w-4" />
              Add Semester
            </button>
          </div>

          {/* Table Header */}
          <div className="grid grid-cols-12 gap-4 pb-2 border-b text-sm font-medium text-gray-700">
            <div className="col-span-3">Semester</div>
            <div className={useCredits ? "col-span-4" : "col-span-8"}>SGPA</div>
            {useCredits && <div className="col-span-4">Credits</div>}
            <div className="col-span-1"></div>
          </div>

          {/* Semester Rows */}
          {semesters.map((semester) => (
            <div key={semester.id} className="grid grid-cols-12 gap-4 items-center">
              <div className="col-span-3">
                <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-gray-700 font-medium">
                  Sem {semester.number}
                </div>
              </div>
              <div className={useCredits ? "col-span-4" : "col-span-8"}>
                <input
                  type="number"
                  min="0"
                  max="10"
                  step="0.01"
                  placeholder="e.g., 8.75"
                  value={semester.sgpa || ''}
                  onChange={(e) =>
                    updateSemester(semester.id, 'sgpa', parseFloat(e.target.value) || 0)
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              {useCredits && (
                <div className="col-span-4">
                  <input
                    type="number"
                    min="0"
                    max="50"
                    placeholder="e.g., 24"
                    value={semester.credits || ''}
                    onChange={(e) =>
                      updateSemester(semester.id, 'credits', parseInt(e.target.value) || 0)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              )}
              <div className="col-span-1 flex justify-center">
                <button
                  onClick={() => removeSemester(semester.id)}
                  disabled={semesters.length === 1}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-md disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Results */}
      <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg p-6 text-white">
        <div className="flex items-center gap-3 mb-4">
          <TrendingUp className="h-6 w-6" />
          <h2 className="text-xl font-semibold">Your CGPA</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <div className="text-5xl font-bold">{cgpa}</div>
            <div className="text-green-100 mt-1">Out of 10.00</div>
            <div className="mt-3 text-sm font-medium bg-white/20 inline-block px-3 py-1 rounded-full">
              {getClassification(parseFloat(cgpa))}
            </div>
          </div>
          <div className="space-y-2 text-sm">
            {useCredits && (
              <div className="flex justify-between">
                <span className="text-green-100">Total Credits:</span>
                <span className="font-semibold">{totalCredits}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-green-100">Semesters Counted:</span>
              <span className="font-semibold">
                {validSemesters} / {semesters.length}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-green-100">Calculation Method:</span>
              <span className="font-semibold">
                {useCredits ? 'Credit-Weighted' : 'Simple Average'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Classification Guide */}
      <div className="bg-gray-50 rounded-lg p-6">
        <h3 className="font-semibold text-gray-900 mb-3">Degree Classification Guide</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between items-center">
            <span className="text-gray-700">First Class with Distinction</span>
            <span className="font-mono font-semibold text-gray-900">CGPA ≥ 7.75</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-700">First Class</span>
            <span className="font-mono font-semibold text-gray-900">6.25 ≤ CGPA &lt; 7.75</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-700">Second Class</span>
            <span className="font-mono font-semibold text-gray-900">5.50 ≤ CGPA &lt; 6.25</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-700">Pass Class</span>
            <span className="font-mono font-semibold text-gray-900">5.00 ≤ CGPA &lt; 5.50</span>
          </div>
        </div>
      </div>

      {/* Instructions */}
      <div className="bg-blue-50 rounded-lg p-6 text-sm text-gray-600">
        <h3 className="font-semibold text-gray-900 mb-2">How to use:</h3>
        <ol className="list-decimal list-inside space-y-1">
          <li>Enter your SGPA for each completed semester</li>
          <li>Toggle &quot;Include Credits&quot; to choose calculation method:
            <ul className="list-disc list-inside ml-6 mt-1 text-xs space-y-0.5">
              <li><strong>With Credits:</strong> CGPA = Σ(SGPA × Credits) / Σ(Credits) — official method</li>
              <li><strong>Without Credits:</strong> CGPA = Σ(SGPA) / Number of Semesters — simple average</li>
            </ul>
          </li>
          <li>Your CGPA will be calculated automatically</li>
          <li>Add more semesters using the &quot;Add Semester&quot; button</li>
        </ol>
      </div>
    </div>
  );
}
