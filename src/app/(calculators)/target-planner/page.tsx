'use client';

import { useState } from 'react';
import { Target, TrendingUp } from 'lucide-react';

export default function TargetPlannerPage() {
  const [currentCGPA, setCurrentCGPA] = useState<number>(0);
  const [completedCredits, setCompletedCredits] = useState<number>(0);
  const [remainingSemesters, setRemainingSemesters] = useState<number>(4);
  const [creditsPerSemester, setCreditsPerSemester] = useState<number>(24);
  const [targetCGPA, setTargetCGPA] = useState<number>(8.0);

  const totalRemainingCredits = remainingSemesters * creditsPerSemester;
  const totalCredits = completedCredits + totalRemainingCredits;

  const calculateRequiredSGPA = () => {
    if (totalCredits === 0 || remainingSemesters === 0) return 0;
    
    const currentTotalPoints = currentCGPA * completedCredits;
    const targetTotalPoints = targetCGPA * totalCredits;
    const requiredPoints = targetTotalPoints - currentTotalPoints;
    const requiredSGPA = requiredPoints / totalRemainingCredits;

    return Math.max(0, requiredSGPA);
  };

  const requiredSGPA = calculateRequiredSGPA();
  const isFeasible = requiredSGPA <= 10;
  const maxAchievableCGPA = completedCredits > 0 
    ? ((currentCGPA * completedCredits) + (10 * totalRemainingCredits)) / totalCredits 
    : 10;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Target CGPA Planner</h1>
        <p className="text-gray-600 mt-2">
          Plan your academic performance to achieve your target CGPA
        </p>
        <div className="mt-4 inline-flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-800 text-sm px-3 py-1 rounded-full">
          <span className="font-semibold">⚠ UNOFFICIAL</span>
          <span>Results are unverified - for estimation only</span>
        </div>
      </div>

      {/* Input Form */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-6">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Current Status</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Current CGPA
              </label>
              <input
                type="number"
                min="0"
                max="10"
                step="0.01"
                value={currentCGPA || ''}
                onChange={(e) => setCurrentCGPA(parseFloat(e.target.value) || 0)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="e.g., 7.5"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Credits Completed
              </label>
              <input
                type="number"
                min="0"
                value={completedCredits || ''}
                onChange={(e) => setCompletedCredits(parseInt(e.target.value) || 0)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="e.g., 96"
              />
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Future Plan</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Remaining Semesters
              </label>
              <input
                type="number"
                min="1"
                max="8"
                value={remainingSemesters || ''}
                onChange={(e) => setRemainingSemesters(parseInt(e.target.value) || 1)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="e.g., 4"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Credits per Semester
              </label>
              <input
                type="number"
                min="1"
                max="40"
                value={creditsPerSemester || ''}
                onChange={(e) => setCreditsPerSemester(parseInt(e.target.value) || 24)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="e.g., 24"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Target CGPA
          </label>
          <input
            type="number"
            min="0"
            max="10"
            step="0.01"
            value={targetCGPA || ''}
            onChange={(e) => setTargetCGPA(parseFloat(e.target.value) || 0)}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="e.g., 8.0"
          />
        </div>
      </div>

      {/* Results */}
      <div className={`rounded-lg p-6 text-white ${isFeasible ? 'bg-gradient-to-br from-indigo-500 to-indigo-600' : 'bg-gradient-to-br from-red-500 to-red-600'}`}>
        <div className="flex items-center gap-3 mb-4">
          <Target className="h-6 w-6" />
          <h2 className="text-xl font-semibold">Required Performance</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <div className="text-sm text-indigo-100 mb-1">Required SGPA</div>
            <div className="text-5xl font-bold">{requiredSGPA.toFixed(2)}</div>
            <div className="text-indigo-100">per semester</div>
          </div>

          <div>
            <div className="text-sm text-indigo-100 mb-1">Max Achievable</div>
            <div className="text-4xl font-bold">{maxAchievableCGPA.toFixed(2)}</div>
            <div className="text-indigo-100">CGPA</div>
          </div>

          <div>
            <div className="text-sm text-indigo-100 mb-1">Feasibility</div>
            <div className="text-3xl font-bold">
              {isFeasible ? '✓ Achievable' : '✗ Not Possible'}
            </div>
          </div>
        </div>

        {!isFeasible && (
          <div className="mt-4 bg-white/20 rounded-lg p-3 text-sm">
            <strong>Not Achievable:</strong> Even with perfect 10 SGPA in all remaining semesters, 
            you can only reach {maxAchievableCGPA.toFixed(2)} CGPA. Consider a lower target.
          </div>
        )}

        {isFeasible && requiredSGPA > 9 && (
          <div className="mt-4 bg-white/20 rounded-lg p-3 text-sm">
            <strong>Challenging:</strong> You need to maintain {requiredSGPA.toFixed(2)} SGPA 
            consistently. This requires excellent performance in all remaining semesters.
          </div>
        )}
      </div>

      {/* Breakdown */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <TrendingUp className="h-5 w-5" />
          Semester Breakdown
        </h3>
        <div className="space-y-3">
          {Array.from({ length: remainingSemesters }, (_, i) => (
            <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="font-medium text-gray-700">
                Semester {Math.ceil(completedCredits / 24) + i + 1}
              </span>
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-600">{creditsPerSemester} credits</span>
                <span className="font-bold text-indigo-600">
                  {requiredSGPA.toFixed(2)} SGPA needed
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Instructions */}
      <div className="bg-gray-50 rounded-lg p-6 text-sm text-gray-600">
        <h3 className="font-semibold text-gray-900 mb-2">How to use:</h3>
        <ol className="list-decimal list-inside space-y-1">
          <li>Enter your current CGPA and completed credits</li>
          <li>Specify how many semesters remain</li>
          <li>Set your target CGPA</li>
          <li>The planner will show the SGPA you need to maintain</li>
        </ol>
      </div>
    </div>
  );
}
