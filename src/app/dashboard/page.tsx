'use client';

import { BarChart3, Calculator, TrendingUp, Award } from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  // Mock data - in production this would come from localStorage or a backend
  const stats = {
    currentCGPA: 8.45,
    lastSemesterSGPA: 8.72,
    totalCredits: 96,
    semesters: 4,
  };

  const semesterData = [
    { semester: 1, sgpa: 8.1, credits: 24 },
    { semester: 2, sgpa: 8.3, credits: 24 },
    { semester: 3, sgpa: 8.6, credits: 24 },
    { semester: 4, sgpa: 8.72, credits: 24 },
  ];

  const quickActions = [
    { name: 'Calculate SGPA', href: '/sgpa', icon: Calculator, color: 'bg-blue-500' },
    { name: 'Calculate CGPA', href: '/cgpa', icon: Award, color: 'bg-green-500' },
    { name: 'Target Planner', href: '/target-planner', icon: TrendingUp, color: 'bg-indigo-500' },
    { name: 'IA Predictor', href: '/ia-predictor', icon: BarChart3, color: 'bg-purple-500' },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Academic Dashboard</h1>
        <p className="text-gray-600 mt-2">
          Your performance overview and quick access to calculators
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600">Current CGPA</span>
            <Award className="h-5 w-5 text-green-600" />
          </div>
          <div className="text-3xl font-bold text-gray-900">{stats.currentCGPA}</div>
          <div className="text-xs text-gray-500 mt-1">Out of 10.00</div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600">Last Semester</span>
            <TrendingUp className="h-5 w-5 text-blue-600" />
          </div>
          <div className="text-3xl font-bold text-gray-900">{stats.lastSemesterSGPA}</div>
          <div className="text-xs text-green-600 mt-1">↑ Improved</div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600">Total Credits</span>
            <BarChart3 className="h-5 w-5 text-purple-600" />
          </div>
          <div className="text-3xl font-bold text-gray-900">{stats.totalCredits}</div>
          <div className="text-xs text-gray-500 mt-1">{stats.semesters} semesters</div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600">Classification</span>
            <Award className="h-5 w-5 text-orange-600" />
          </div>
          <div className="text-lg font-bold text-gray-900">First Class</div>
          <div className="text-xs text-gray-500 mt-1">with Distinction</div>
        </div>
      </div>

      {/* CGPA Trend Chart */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">SGPA Trend</h2>
        <div className="space-y-4">
          {semesterData.map((sem) => (
            <div key={sem.semester} className="flex items-center gap-4">
              <div className="w-24 text-sm font-medium text-gray-700">
                Sem {sem.semester}
              </div>
              <div className="flex-1 bg-gray-100 rounded-full h-8 relative overflow-hidden">
                <div
                  className="bg-gradient-to-r from-blue-500 to-blue-600 h-full rounded-full flex items-center justify-end px-3 transition-all"
                  style={{ width: `${(sem.sgpa / 10) * 100}%` }}
                >
                  <span className="text-white text-sm font-semibold">{sem.sgpa}</span>
                </div>
              </div>
              <div className="w-20 text-sm text-gray-600">{sem.credits} cr</div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {quickActions.map((action) => (
            <Link
              key={action.name}
              href={action.href}
              className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow group"
            >
              <div className={`${action.color} rounded-lg p-3 inline-block mb-3`}>
                <action.icon className="h-6 w-6 text-white" />
              </div>
              <div className="text-sm font-medium text-gray-900 group-hover:text-blue-600">
                {action.name}
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Info Notice */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex gap-3">
          <div className="text-blue-600 mt-0.5">
            <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-blue-900 mb-1">Demo Data</h3>
            <p className="text-sm text-blue-800">
              This dashboard shows example data. Use the calculators to compute your actual grades and save them for tracking.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
