'use client';

import { useState } from 'react';
import { Target, CheckCircle, XCircle } from 'lucide-react';

export default function SEEPredictorPage() {
  const [cieMarks, setCieMarks] = useState<number>(0);
  const [targetGrade, setTargetGrade] = useState<string>('A');

  // Grade thresholds based on TOTAL marks (CIE + SEE scaled to 50)
  const gradeThresholds = {
    'O': 90,   // 90+ total
    'A+': 80,  // 80-89 total
    'A': 70,   // 70-79 total
    'B+': 60,  // 60-69 total
    'B': 55,   // 55-59 total
    'C': 50,   // 50-54 total
    'P': 40,   // 40-49 total
  };

  const targetTotal = gradeThresholds[targetGrade as keyof typeof gradeThresholds] || 0;
  
  // Calculate required SEE marks (out of 100)
  // Formula: Total = CIE + (SEE/2)
  // So: SEE = (Total - CIE) * 2
  const requiredSeeScaled = Math.max(0, targetTotal - cieMarks); // Required after scaling to 50
  const requiredSEE = requiredSeeScaled * 2; // Convert back to marks out of 100
  
  const isFeasible = requiredSEE <= 100 && cieMarks <= 50;

  const getBestGrade = () => {
    // Maximum possible total = CIE + (100/2)
    const maxTotal = cieMarks + 50; // 50 is max SEE after scaling (100/2)
    for (const [grade, threshold] of Object.entries(gradeThresholds)) {
      if (maxTotal >= threshold) {
        return grade;
      }
    }
    return 'F';
  };

  // Calculate what the actual total would be if student gets the required SEE
  const projectedTotal = cieMarks + (requiredSEE / 2);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">SEE Predictor</h1>
        <p className="text-gray-600 mt-2">
          Calculate required SEE marks to achieve your target grade
        </p>
        <div className="mt-4 inline-flex items-center gap-2 bg-blue-50 border border-blue-200 text-blue-800 text-sm px-3 py-1 rounded-full">
          <span className="font-semibold">ℹ️ Note</span>
          <span>SEE marks (100) are scaled to 50 before adding to CIE</span>
        </div>
      </div>

      {/* Input Form */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-6">
        <h2 className="text-lg font-semibold text-gray-900">Subject Details</h2>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            CIE Marks Obtained (out of 50)
          </label>
          <input
            type="number"
            min="0"
            max="50"
            value={cieMarks || ''}
            onChange={(e) => setCieMarks(parseFloat(e.target.value) || 0)}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
            placeholder="e.g., 31"
          />
          <p className="text-sm text-gray-500 mt-1">
            Enter your total Continuous Internal Evaluation marks
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Target Grade
          </label>
          <select
            value={targetGrade}
            onChange={(e) => setTargetGrade(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="O">O (Outstanding) - 90+ total</option>
            <option value="A+">A+ (Excellent) - 80+ total</option>
            <option value="A">A (Very Good) - 70+ total</option>
            <option value="B+">B+ (Good) - 60+ total</option>
            <option value="B">B (Above Average) - 55+ total</option>
            <option value="C">C (Average) - 50+ total</option>
            <option value="P">P (Pass) - 40+ total</option>
          </select>
        </div>
      </div>

      {/* Results */}
      <div className={`rounded-lg p-6 text-white ${isFeasible ? 'bg-gradient-to-br from-orange-500 to-orange-600' : 'bg-gradient-to-br from-red-500 to-red-600'}`}>
        <div className="flex items-center gap-3 mb-4">
          <Target className="h-6 w-6" />
          <h2 className="text-xl font-semibold">Required SEE Marks</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <div className="text-sm text-orange-100 mb-1">Your CIE</div>
            <div className="text-4xl font-bold">{cieMarks}</div>
            <div className="text-orange-100">out of 50</div>
          </div>

          <div>
            <div className="text-sm text-orange-100 mb-1">Required SEE</div>
            <div className="text-4xl font-bold">{Math.ceil(requiredSEE)}</div>
            <div className="text-orange-100">out of 100</div>
            <div className="text-xs text-orange-200 mt-1">
              (Scaled: {requiredSeeScaled.toFixed(1)}/50)
            </div>
          </div>

          <div>
            <div className="text-sm text-orange-100 mb-1">Feasibility</div>
            <div className="flex items-center gap-2">
              {isFeasible && requiredSEE <= 100 ? (
                <>
                  <CheckCircle className="h-8 w-8" />
                  <span className="text-2xl font-bold">Possible</span>
                </>
              ) : (
                <>
                  <XCircle className="h-8 w-8" />
                  <span className="text-2xl font-bold">Not Possible</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Calculation Breakdown */}
        {isFeasible && cieMarks > 0 && (
          <div className="mt-4 bg-white/20 rounded-lg p-4 space-y-2 text-sm">
            <div className="font-semibold text-white mb-2">Calculation Breakdown:</div>
            <div className="flex justify-between">
              <span>CIE Marks:</span>
              <span className="font-mono">{cieMarks} / 50</span>
            </div>
            <div className="flex justify-between">
              <span>Required SEE (out of 100):</span>
              <span className="font-mono">{Math.ceil(requiredSEE)} / 100</span>
            </div>
            <div className="flex justify-between">
              <span>SEE Scaled to 50:</span>
              <span className="font-mono">{requiredSeeScaled.toFixed(1)} / 50</span>
            </div>
            <div className="border-t border-white/30 pt-2 mt-2 flex justify-between font-bold">
              <span>Total Marks:</span>
              <span className="font-mono">{projectedTotal.toFixed(1)} / 100</span>
            </div>
            <div className="flex justify-between font-bold">
              <span>Grade:</span>
              <span className="font-mono">{targetGrade}</span>
            </div>
          </div>
        )}

        {!isFeasible && (
          <div className="mt-4 bg-white/20 rounded-lg p-3">
            <div className="text-sm">
              <strong>Best Achievable Grade:</strong> {getBestGrade()}
            </div>
            <div className="text-sm mt-1">
              Even with 100/100 in SEE (scaled to 50), your maximum total is {cieMarks + 50} marks.
            </div>
          </div>
        )}
      </div>

      {/* Example Calculation */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="font-semibold text-blue-900 mb-3">Example Calculation</h3>
        <div className="text-sm text-blue-800 space-y-2">
          <p><strong>Scenario:</strong> CIE = 31/50, Want Grade A (70+ total)</p>
          <div className="bg-white rounded p-3 font-mono text-xs space-y-1">
            <div>Target Total = 70</div>
            <div>CIE = 31</div>
            <div>Required after scaling = 70 - 31 = 39/50</div>
            <div>Required SEE = 39 × 2 = <strong className="text-blue-600">78/100</strong></div>
            <div className="pt-2 border-t">Final: 31 + (78/2) = 31 + 39 = <strong className="text-blue-600">70 → Grade A ✓</strong></div>
          </div>
        </div>
      </div>

      {/* Grade Table */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Grade Thresholds (Total = CIE + SEE/2)</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.entries(gradeThresholds).map(([grade, marks]) => (
            <div
              key={grade}
              className={`p-3 rounded-lg border-2 ${targetGrade === grade ? 'border-orange-500 bg-orange-50' : 'border-gray-200'}`}
            >
              <div className="text-2xl font-bold text-gray-900">{grade}</div>
              <div className="text-sm text-gray-600">{marks}+ marks</div>
            </div>
          ))}
        </div>
      </div>

      {/* Instructions */}
      <div className="bg-gray-50 rounded-lg p-6 text-sm text-gray-600">
        <h3 className="font-semibold text-gray-900 mb-2">VVCE Assessment Structure:</h3>
        <ul className="list-disc list-inside space-y-1">
          <li>CIE (Continuous Internal Evaluation): <strong>50 marks</strong></li>
          <li>SEE (Semester End Examination): <strong>100 marks</strong></li>
          <li>SEE is <strong>scaled to 50</strong> (divided by 2) before adding</li>
          <li>Total: <strong>CIE (50) + SEE scaled (50) = 100 marks</strong></li>
          <li>Grade is based on this total out of 100</li>
        </ul>
      </div>
    </div>
  );
}
