'use client';

import { useState } from 'react';
import { AlertTriangle, Plus, Trash2 } from 'lucide-react';

interface Backlog {
  id: string;
  subjectName: string;
  credits: number;
  currentGrade: string;
  improvedGrade: string;
}

const gradePoints: { [key: string]: number } = {
  'O': 10, 'A+': 9, 'A': 8, 'B+': 7, 'B': 6, 'C': 5, 'P': 4, 'F': 0
};

export default function BacklogTrackerPage() {
  const [currentCGPA, setCurrentCGPA] = useState<number>(0);
  const [totalCredits, setTotalCredits] = useState<number>(0);
  const [backlogs, setBacklogs] = useState<Backlog[]>([
    { id: '1', subjectName: '', credits: 3, currentGrade: 'F', improvedGrade: 'C' },
  ]);

  const addBacklog = () => {
    setBacklogs([
      ...backlogs,
      { id: Date.now().toString(), subjectName: '', credits: 3, currentGrade: 'F', improvedGrade: 'C' },
    ]);
  };

  const removeBacklog = (id: string) => {
    if (backlogs.length > 1) {
      setBacklogs(backlogs.filter((b) => b.id !== id));
    }
  };

  const updateBacklog = (id: string, field: keyof Backlog, value: string | number) => {
    setBacklogs(backlogs.map((b) => (b.id === id ? { ...b, [field]: value } : b)));
  };

  const calculateImprovedCGPA = () => {
    if (totalCredits === 0) return currentCGPA;

    const currentTotalPoints = currentCGPA * totalCredits;
    
    const pointsToRemove = backlogs.reduce((sum, b) => {
      return sum + (b.credits * gradePoints[b.currentGrade]);
    }, 0);

    const pointsToAdd = backlogs.reduce((sum, b) => {
      return sum + (b.credits * gradePoints[b.improvedGrade]);
    }, 0);

    const newTotalPoints = currentTotalPoints - pointsToRemove + pointsToAdd;
    const improvedCGPA = newTotalPoints / totalCredits;

    return Math.max(0, Math.min(10, improvedCGPA));
  };

  const improvedCGPA = calculateImprovedCGPA();
  const improvement = improvedCGPA - currentCGPA;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Backlog Tracker</h1>
        <p className="text-gray-600 mt-2">
          Simulate CGPA improvement after clearing backlogs
        </p>
        <div className="mt-4 inline-flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-800 text-sm px-3 py-1 rounded-full">
          <span className="font-semibold">⚠ UNOFFICIAL</span>
          <span>Results are unverified - for estimation only</span>
        </div>
      </div>

      {/* Current Status */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
        <h2 className="text-lg font-semibold text-gray-900">Current Academic Status</h2>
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
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
              placeholder="e.g., 6.5"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Total Credits (including backlogs)
            </label>
            <input
              type="number"
              min="0"
              value={totalCredits || ''}
              onChange={(e) => setTotalCredits(parseInt(e.target.value) || 0)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
              placeholder="e.g., 120"
            />
          </div>
        </div>
      </div>

      {/* Backlogs Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Backlog Subjects</h2>
            <button
              onClick={addBacklog}
              className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors"
            >
              <Plus className="h-4 w-4" />
              Add Backlog
            </button>
          </div>

          {/* Table Header */}
          <div className="grid grid-cols-12 gap-4 pb-2 border-b text-sm font-medium text-gray-700">
            <div className="col-span-4">Subject</div>
            <div className="col-span-2">Credits</div>
            <div className="col-span-2">Current</div>
            <div className="col-span-3">After Clearing</div>
            <div className="col-span-1"></div>
          </div>

          {/* Backlog Rows */}
          {backlogs.map((backlog) => (
            <div key={backlog.id} className="grid grid-cols-12 gap-4 items-center">
              <div className="col-span-4">
                <input
                  type="text"
                  placeholder="Subject name"
                  value={backlog.subjectName}
                  onChange={(e) => updateBacklog(backlog.id, 'subjectName', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>
              <div className="col-span-2">
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={backlog.credits}
                  onChange={(e) => updateBacklog(backlog.id, 'credits', parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>
              <div className="col-span-2">
                <select
                  value={backlog.currentGrade}
                  onChange={(e) => updateBacklog(backlog.id, 'currentGrade', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  {Object.keys(gradePoints).map((grade) => (
                    <option key={grade} value={grade}>{grade}</option>
                  ))}
                </select>
              </div>
              <div className="col-span-3">
                <select
                  value={backlog.improvedGrade}
                  onChange={(e) => updateBacklog(backlog.id, 'improvedGrade', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  {Object.keys(gradePoints).map((grade) => (
                    <option key={grade} value={grade}>{grade}</option>
                  ))}
                </select>
              </div>
              <div className="col-span-1 flex justify-center">
                <button
                  onClick={() => removeBacklog(backlog.id)}
                  disabled={backlogs.length === 1}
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
      <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-lg p-6 text-white">
        <div className="flex items-center gap-3 mb-4">
          <AlertTriangle className="h-6 w-6" />
          <h2 className="text-xl font-semibold">CGPA Improvement Simulation</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <div className="text-sm text-red-100 mb-1">Current CGPA</div>
            <div className="text-4xl font-bold">{currentCGPA.toFixed(2)}</div>
          </div>

          <div>
            <div className="text-sm text-red-100 mb-1">After Clearing</div>
            <div className="text-4xl font-bold">{improvedCGPA.toFixed(2)}</div>
          </div>

          <div>
            <div className="text-sm text-red-100 mb-1">Improvement</div>
            <div className={`text-4xl font-bold ${improvement >= 0 ? 'text-green-300' : 'text-orange-300'}`}>
              {improvement >= 0 ? '+' : ''}{improvement.toFixed(2)}
            </div>
          </div>
        </div>

        {improvement > 0 && (
          <div className="mt-4 bg-white/20 rounded-lg p-3 text-sm">
            <strong>Great!</strong> Clearing these backlogs will improve your CGPA by {improvement.toFixed(2)} points.
          </div>
        )}
      </div>

      {/* Instructions */}
      <div className="bg-gray-50 rounded-lg p-6 text-sm text-gray-600">
        <h3 className="font-semibold text-gray-900 mb-2">How to use:</h3>
        <ol className="list-decimal list-inside space-y-1">
          <li>Enter your current CGPA and total credits</li>
          <li>Add all backlog subjects with their current grades</li>
          <li>Select the grade you expect to get after clearing each backlog</li>
          <li>See your projected CGPA improvement</li>
        </ol>
        <p className="mt-3">
          <strong>Note:</strong> This is a simulation tool. Actual grade improvement rules may vary 
          based on your institution&apos;s policies.
        </p>
      </div>
    </div>
  );
}
