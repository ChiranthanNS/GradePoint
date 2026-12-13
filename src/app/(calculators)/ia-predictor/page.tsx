'use client';

import { useState } from 'react';
import { TrendingUp, AlertCircle, Info } from 'lucide-react';

type RemainingMarksOption = '4x5' | '2x10' | '1x20' | 'custom';

export default function IAPredictorPage() {
  const [internal1, setInternal1] = useState<number>(0);
  const [internal2, setInternal2] = useState<number>(0);
  const [internal3, setInternal3] = useState<number>(0);
  const [remainingOption, setRemainingOption] = useState<RemainingMarksOption>('4x5');
  const [customRemaining, setCustomRemaining] = useState<number>(0);
  const [targetCIE, setTargetCIE] = useState<number>(40);

  // Calculate scaled internal marks (75 marks scaled to 30)
  const totalInternals = internal1 + internal2 + internal3;
  const scaledInternals = totalInternals * 0.4; // 75 * 0.4 = 30

  // Get remaining marks structure
  const getRemainingMarksInfo = () => {
    switch (remainingOption) {
      case '4x5':
        return { total: 20, structure: '4 components × 5 marks', components: 4, perComponent: 5 };
      case '2x10':
        return { total: 20, structure: '2 components × 10 marks', components: 2, perComponent: 10 };
      case '1x20':
        return { total: 20, structure: '1 component × 20 marks', components: 1, perComponent: 20 };
      case 'custom':
        return { total: customRemaining, structure: `Custom: ${customRemaining} marks`, components: 1, perComponent: customRemaining };
      default:
        return { total: 20, structure: '4 × 5 marks', components: 4, perComponent: 5 };
    }
  };

  const remainingInfo = getRemainingMarksInfo();
  const maxPossibleCIE = scaledInternals + remainingInfo.total;
  const requiredFromRemaining = Math.max(0, targetCIE - scaledInternals);
  const isFeasible = requiredFromRemaining <= remainingInfo.total;
  const requiredPerComponent = isFeasible && remainingInfo.components > 0 
    ? requiredFromRemaining / remainingInfo.components 
    : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">IA Marks Predictor</h1>
        <p className="text-gray-600 mt-2">
          Calculate required marks in remaining assessments to achieve your target CIE
        </p>
        <div className="mt-4 inline-flex items-center gap-2 bg-blue-50 border border-blue-200 text-blue-800 text-sm px-3 py-1 rounded-full">
          <Info className="h-4 w-4" />
          <span>Total internals (75) are scaled to 30 marks</span>
        </div>
      </div>

      {/* Internal Marks Input */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
        <h2 className="text-lg font-semibold text-gray-900">Internal Exam Marks</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Internal 1 (out of 15)
            </label>
            <input
              type="number"
              min="0"
              max="15"
              value={internal1 || ''}
              onChange={(e) => setInternal1(parseFloat(e.target.value) || 0)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="0"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Internal 2 (out of 30)
            </label>
            <input
              type="number"
              min="0"
              max="30"
              value={internal2 || ''}
              onChange={(e) => setInternal2(parseFloat(e.target.value) || 0)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="0"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Internal 3 (out of 30)
            </label>
            <input
              type="number"
              min="0"
              max="30"
              value={internal3 || ''}
              onChange={(e) => setInternal3(parseFloat(e.target.value) || 0)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="0"
            />
          </div>
        </div>

        <div className="bg-purple-50 rounded-lg p-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-700">Total Internal Marks:</span>
            <span className="font-semibold text-gray-900">{totalInternals} / 75</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-700">After Scaling (×0.4):</span>
            <span className="font-bold text-purple-600">{scaledInternals.toFixed(1)} / 30</span>
          </div>
        </div>
      </div>

      {/* Remaining Marks Structure */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
        <h2 className="text-lg font-semibold text-gray-900">Remaining CIE Components (20 marks)</h2>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Assessment Structure
          </label>
          <select
            value={remainingOption}
            onChange={(e) => setRemainingOption(e.target.value as RemainingMarksOption)}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="4x5">4 Components × 5 marks each (Assignment, Quiz, etc.)</option>
            <option value="2x10">2 Components × 10 marks each</option>
            <option value="1x20">1 Component × 20 marks (Project/Assignment)</option>
            <option value="custom">Custom Marks</option>
          </select>
        </div>

        {remainingOption === 'custom' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Custom Remaining Marks (0-20)
            </label>
            <input
              type="number"
              min="0"
              max="20"
              value={customRemaining || ''}
              onChange={(e) => setCustomRemaining(parseFloat(e.target.value) || 0)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="Enter marks (0-20)"
            />
          </div>
        )}

        <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-600">
          <strong>Structure:</strong> {remainingInfo.structure}
        </div>
      </div>

      {/* Target CIE */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
        <h2 className="text-lg font-semibold text-gray-900">Target CIE</h2>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Target CIE Marks (out of 50)
          </label>
          <input
            type="number"
            min="0"
            max="50"
            value={targetCIE || ''}
            onChange={(e) => setTargetCIE(parseFloat(e.target.value) || 0)}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
            placeholder="e.g., 40"
          />
        </div>
      </div>

      {/* Results */}
      <div className={`rounded-lg p-6 text-white ${isFeasible ? 'bg-gradient-to-br from-purple-500 to-purple-600' : 'bg-gradient-to-br from-red-500 to-red-600'}`}>
        <div className="flex items-center gap-3 mb-4">
          <TrendingUp className="h-6 w-6" />
          <h2 className="text-xl font-semibold">Prediction Result</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <div className="text-sm text-purple-100 mb-1">Current CIE</div>
            <div className="text-4xl font-bold">{scaledInternals.toFixed(1)}</div>
            <div className="text-purple-100">out of 50 marks</div>
          </div>

          <div>
            <div className="text-sm text-purple-100 mb-1">Required from Remaining</div>
            <div className="text-4xl font-bold">{requiredFromRemaining.toFixed(1)}</div>
            <div className="text-purple-100">out of {remainingInfo.total} marks</div>
          </div>

          <div>
            <div className="text-sm text-purple-100 mb-1">Max Possible CIE</div>
            <div className="text-4xl font-bold">{maxPossibleCIE.toFixed(1)}</div>
            <div className="text-purple-100">out of 50 marks</div>
          </div>
        </div>

        {/* Detailed Breakdown */}
        {isFeasible && requiredFromRemaining > 0 && (
          <div className="mt-4 bg-white/20 rounded-lg p-4 space-y-2 text-sm">
            <div className="font-semibold text-white mb-2">Required Per Component:</div>
            <div className="flex justify-between">
              <span>Structure:</span>
              <span className="font-mono">{remainingInfo.structure}</span>
            </div>
            <div className="flex justify-between">
              <span>Marks needed per component:</span>
              <span className="font-mono font-bold">{requiredPerComponent.toFixed(1)} / {remainingInfo.perComponent}</span>
            </div>
            <div className="flex justify-between">
              <span>Percentage needed:</span>
              <span className="font-mono font-bold">{((requiredPerComponent / remainingInfo.perComponent) * 100).toFixed(1)}%</span>
            </div>
          </div>
        )}

        {!isFeasible && (
          <div className="mt-4 flex items-start gap-2 bg-white/20 rounded-lg p-3">
            <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <strong>Not Feasible:</strong> Even with perfect scores in remaining components, 
              you can only reach {maxPossibleCIE.toFixed(1)} CIE marks. Consider a lower target.
            </div>
          </div>
        )}

        {isFeasible && requiredFromRemaining === 0 && (
          <div className="mt-4 flex items-start gap-2 bg-white/20 rounded-lg p-3">
            <TrendingUp className="h-5 w-5 flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <strong>Target Achieved!</strong> You have already secured {targetCIE} CIE marks from internals.
            </div>
          </div>
        )}
      </div>

      {/* CIE Structure Explanation */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="font-semibold text-blue-900 mb-3 flex items-center gap-2">
          <Info className="h-5 w-5" />
          VVCE CIE Assessment Structure (50 marks)
        </h3>
        <div className="space-y-3 text-sm text-blue-800">
          <div className="bg-white rounded p-3">
            <strong>Internal Exams (30 marks after scaling):</strong>
            <ul className="list-disc list-inside mt-1 ml-2 space-y-1">
              <li>Internal 1: 15 marks</li>
              <li>Internal 2: 30 marks</li>
              <li>Internal 3: 30 marks</li>
              <li className="text-blue-600 font-semibold">Total: 75 marks × 0.4 = 30 marks</li>
            </ul>
          </div>
          <div className="bg-white rounded p-3">
            <strong>Other Components (20 marks):</strong>
            <ul className="list-disc list-inside mt-1 ml-2 space-y-1">
              <li>Can be: 4 × 5 marks (Assignments, Quiz, etc.)</li>
              <li>Or: 2 × 10 marks</li>
              <li>Or: 1 × 20 marks (Major Project/Assignment)</li>
              <li>Or: Custom combination</li>
            </ul>
          </div>
          <div className="bg-blue-100 rounded p-3 font-semibold">
            Total CIE = 30 (internals scaled) + 20 (other) = <strong className="text-blue-600">50 marks</strong>
          </div>
        </div>
      </div>

      {/* Instructions */}
      <div className="bg-gray-50 rounded-lg p-6 text-sm text-gray-600">
        <h3 className="font-semibold text-gray-900 mb-2">How to use:</h3>
        <ol className="list-decimal list-inside space-y-1">
          <li>Enter your marks from Internal 1, 2, and 3 exams</li>
          <li>Select your remaining assessment structure (4×5, 2×10, etc.)</li>
          <li>Set your target CIE marks (out of 50)</li>
          <li>See how much you need in remaining assessments</li>
        </ol>
      </div>
    </div>
  );
}
