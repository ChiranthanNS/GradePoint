'use client';

import { useState, useEffect } from 'react';
import { Plus, Trash2, Calculator } from 'lucide-react';
import { getCurriculum } from '@/lib/curriculum/registry';

interface SubjectGrade {
  id: string;
  subjectCode: string;
  subjectName: string;
  credits: number;
  grade: string;
  gradePoint: number;
  isElective?: boolean;
  electiveType?: 'open' | 'professional';
}

const gradeOptions = [
  { grade: 'O', gradePoint: 10, label: 'O (90-100)' },
  { grade: 'A+', gradePoint: 9, label: 'A+ (80-89)' },
  { grade: 'A', gradePoint: 8, label: 'A (70-79)' },
  { grade: 'B+', gradePoint: 7, label: 'B+ (60-69)' },
  { grade: 'B', gradePoint: 6, label: 'B (55-59)' },
  { grade: 'C', gradePoint: 5, label: 'C (50-54)' },
  { grade: 'P', gradePoint: 4, label: 'P (40-49)' },
  { grade: 'F', gradePoint: 0, label: 'F (0-39)' },
];

export default function SGPACalculatorPage() {
  const [mode, setMode] = useState<'curriculum' | 'general'>('curriculum');
  const [batch, setBatch] = useState('2022');
  const [branch, setBranch] = useState('CSE');
  const [semester, setSemester] = useState('4');
  const [curriculumSubjects, setCurriculumSubjects] = useState<readonly { subjectCode: string; subjectName: string; credits: number; isElective: boolean }[]>([]);
  const [subjects, setSubjects] = useState<SubjectGrade[]>([]);
  const [useCustomSubjects, setUseCustomSubjects] = useState(false);
  
  // Elective states
  const [includeOpenElective, setIncludeOpenElective] = useState(false);
  const [openElectiveName, setOpenElectiveName] = useState('');
  const [openElectiveGrade, setOpenElectiveGrade] = useState('');
  
  const [includeProfessionalElective, setIncludeProfessionalElective] = useState(false);
  const [professionalElectiveName, setProfessionalElectiveName] = useState('');
  const [professionalElectiveGrade, setProfessionalElectiveGrade] = useState('');

  // Load curriculum data when batch/branch/semester changes
  useEffect(() => {
    if (mode === 'general') {
      setSubjects([{ id: '1', subjectCode: '', subjectName: '', credits: 3, grade: '', gradePoint: 0 }]);
      return;
    }
    
    const result = getCurriculum({ batch, branch, semester: parseInt(semester) });
    if (result.ok) {
      const curriculum = result.value;
      setCurriculumSubjects(curriculum.subjects || []);
      
      // Initialize subjects from curriculum (non-elective only by default)
      const initialSubjects = curriculum.subjects
        .filter((s: { isElective: boolean; credits: number }) => !s.isElective && s.credits > 0)
        .map((s: { subjectCode: string; subjectName: string; credits: number }, idx: number) => ({
          id: `${idx}`,
          subjectCode: s.subjectCode,
          subjectName: s.subjectName,
          credits: s.credits,
          grade: '',
          gradePoint: 0,
        }));
      
      setSubjects(initialSubjects);
    } else {
      // Fallback to empty if curriculum not found
      setCurriculumSubjects([]);
      setSubjects([{ id: '1', subjectCode: '', subjectName: '', credits: 3, grade: '', gradePoint: 0 }]);
    }
  }, [batch, branch, semester, mode]);

  const addSubject = () => {
    setSubjects([
      ...subjects,
      { id: Date.now().toString(), subjectCode: '', subjectName: '', credits: 3, grade: '', gradePoint: 0 },
    ]);
  };

  const removeSubject = (id: string) => {
    if (subjects.length > 1) {
      setSubjects(subjects.filter((s) => s.id !== id));
    }
  };

  const updateSubject = (id: string, field: keyof SubjectGrade, value: string | number) => {
    setSubjects(
      subjects.map((s) => {
        if (s.id === id) {
          if (field === 'grade') {
            const gradeOption = gradeOptions.find((g) => g.grade === value);
            return {
              ...s,
              grade: String(value),
              gradePoint: gradeOption ? gradeOption.gradePoint : 0,
            };
          }
          return { ...s, [field]: value };
        }
        return s;
      })
    );
  };

  const calculateSGPA = () => {
    const allSubjects = [...subjects];
    
    // Add Open Elective if included (only in curriculum mode)
    if (mode === 'curriculum' && includeOpenElective && openElectiveGrade) {
      const gradeOption = gradeOptions.find((g) => g.grade === openElectiveGrade);
      allSubjects.push({
        id: 'open-elective',
        subjectCode: 'OE',
        subjectName: openElectiveName || 'Open Elective',
        credits: 3,
        grade: openElectiveGrade,
        gradePoint: gradeOption ? gradeOption.gradePoint : 0,
        isElective: true,
        electiveType: 'open',
      });
    }
    
    // Add Professional Elective if included (only in curriculum mode)
    if (mode === 'curriculum' && includeProfessionalElective && professionalElectiveGrade) {
      const gradeOption = gradeOptions.find((g) => g.grade === professionalElectiveGrade);
      allSubjects.push({
        id: 'professional-elective',
        subjectCode: 'PE',
        subjectName: professionalElectiveName || 'Professional Elective',
        credits: 3,
        grade: professionalElectiveGrade,
        gradePoint: gradeOption ? gradeOption.gradePoint : 0,
        isElective: true,
        electiveType: 'professional',
      });
    }
    
    const validSubjects = allSubjects.filter((s) => s.grade && s.credits > 0);
    if (validSubjects.length === 0) return '0.00';

    const totalCredits = validSubjects.reduce((sum, s) => sum + s.credits, 0);
    const totalPoints = validSubjects.reduce((sum, s) => sum + s.credits * s.gradePoint, 0);

    return totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : '0.00';
  };

  const sgpa = calculateSGPA();
  
  // Calculate total credits including electives
  const getTotalCredits = () => {
    let total = subjects.reduce((sum, s) => sum + (s.grade ? s.credits : 0), 0);
    if (mode === 'curriculum' && includeOpenElective && openElectiveGrade) total += 3;
    if (mode === 'curriculum' && includeProfessionalElective && professionalElectiveGrade) total += 3;
    return total;
  };
  
  const totalCredits = getTotalCredits();
  
  const getSubjectCount = () => {
    let count = subjects.filter((s) => s.grade).length;
    if (mode === 'curriculum' && includeOpenElective && openElectiveGrade) count += 1;
    if (mode === 'curriculum' && includeProfessionalElective && professionalElectiveGrade) count += 1;
    return count;
  };

  const availableBatches = ['2022', '2024', '2025'];
  const availableBranches = ['CSE', 'AIML', 'CV', 'ME', 'ECE', 'EEE'];
  const availableSemesters = ['3', '4', '5', '6', '7', '8'];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">SGPA Calculator</h1>
        <p className="text-gray-600 mt-2">
          Calculate your Semester Grade Point Average
        </p>
        
        {/* Mode Selection */}
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            onClick={() => setMode('curriculum')}
            className={`px-5 py-2.5 text-sm font-medium rounded-lg transition-all ${
              mode === 'curriculum'
                ? 'bg-blue-600 text-white shadow-md'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            📚 VVCE Curriculum
          </button>
          <button
            onClick={() => setMode('general')}
            className={`px-5 py-2.5 text-sm font-medium rounded-lg transition-all ${
              mode === 'general'
                ? 'bg-green-600 text-white shadow-md'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            ✏️ General
          </button>
          
          {mode === 'curriculum' && (
            <div className="inline-flex items-center gap-2 bg-green-50 border border-green-200 text-green-800 text-sm px-3 py-1 rounded-full">
              <span className="font-semibold">✓ VERIFIED</span>
              <span>Using official VVCE curriculum data</span>
            </div>
          )}
          
          {mode === 'general' && (
            <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-200 text-blue-800 text-sm px-3 py-1 rounded-full">
              <span className="font-semibold">ℹ CUSTOM</span>
              <span>For any degree - add your own subjects</span>
            </div>
          )}
        </div>
      </div>

      {/* Curriculum Selector - Only show in curriculum mode */}
      {mode === 'curriculum' && (
        <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">Select Your Curriculum</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Admission Batch
              </label>
              <select
                value={batch}
                onChange={(e) => setBatch(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {availableBatches.map((b) => (
                  <option key={b} value={b}>{b} Scheme</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Branch
              </label>
              <select
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {availableBranches.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Semester
              </label>
              <select
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {availableSemesters.map((s) => (
                  <option key={s} value={s}>Semester {s}</option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <button
                onClick={() => setUseCustomSubjects(!useCustomSubjects)}
                className="w-full px-4 py-2 bg-gray-100 text-gray-700 text-sm font-medium rounded-md hover:bg-gray-200 transition-colors"
              >
                {useCustomSubjects ? 'Use Curriculum' : 'Custom Subjects'}
              </button>
            </div>
          </div>

          {curriculumSubjects.length > 0 && (
            <div className="text-sm text-gray-600">
              <strong>Loaded:</strong> {curriculumSubjects.length} subjects from {batch} {branch} Semester {semester}
            </div>
          )}
        </div>
      )}

      {/* Electives Section - Only show in curriculum mode */}
      {mode === 'curriculum' && (
        <div className="bg-gradient-to-br from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">Electives (Optional)</h2>
          <p className="text-sm text-gray-600">Add electives if you have taken them this semester (3 credits each)</p>

          {/* Open Elective */}
          <div className="bg-white rounded-lg p-4 space-y-3">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={includeOpenElective}
                onChange={(e) => setIncludeOpenElective(e.target.checked)}
                className="w-5 h-5 text-purple-600 rounded focus:ring-2 focus:ring-purple-500"
              />
              <span className="font-semibold text-gray-900">Open Elective (OE) - 3 Credits</span>
            </label>
            
            {includeOpenElective && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-8">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Subject Name
                  </label>
                  <input
                    type="text"
                    value={openElectiveName}
                    onChange={(e) => setOpenElectiveName(e.target.value)}
                    placeholder="e.g., Data Analytics"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Grade
                  </label>
                  <select
                    value={openElectiveGrade}
                    onChange={(e) => setOpenElectiveGrade(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="">Select Grade</option>
                    {gradeOptions.map((g) => (
                      <option key={g.grade} value={g.grade}>
                        {g.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* Professional Elective */}
          <div className="bg-white rounded-lg p-4 space-y-3">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={includeProfessionalElective}
                onChange={(e) => setIncludeProfessionalElective(e.target.checked)}
                className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
              />
              <span className="font-semibold text-gray-900">Professional Elective (PE) - 3 Credits</span>
            </label>
            
            {includeProfessionalElective && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-8">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Subject Name
                  </label>
                  <input
                    type="text"
                    value={professionalElectiveName}
                    onChange={(e) => setProfessionalElectiveName(e.target.value)}
                    placeholder="e.g., Machine Learning"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Grade
                  </label>
                  <select
                    value={professionalElectiveGrade}
                    onChange={(e) => setProfessionalElectiveGrade(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select Grade</option>
                    {gradeOptions.map((g) => (
                      <option key={g.grade} value={g.grade}>
                        {g.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Subjects Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              {mode === 'general' ? 'Your Subjects' : 'Core Subject Grades'}
            </h2>
            {(mode === 'general' || useCustomSubjects) && (
              <button
                onClick={addSubject}
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus className="h-4 w-4" />
                Add Subject
              </button>
            )}
          </div>

          {/* Table Header */}
          <div className="grid grid-cols-12 gap-4 pb-2 border-b text-sm font-medium text-gray-700">
            <div className="col-span-2">Code</div>
            <div className="col-span-4">Subject Name</div>
            <div className="col-span-2">Credits</div>
            <div className="col-span-3">Grade</div>
            {(mode === 'general' || useCustomSubjects) && <div className="col-span-1"></div>}
          </div>

          {/* Subject Rows */}
          {subjects.map((subject) => (
            <div key={subject.id} className="grid grid-cols-12 gap-4 items-center">
              <div className="col-span-2">
                <input
                  type="text"
                  value={subject.subjectCode}
                  disabled={mode === 'curriculum' && !useCustomSubjects}
                  onChange={(e) => updateSubject(subject.id, 'subjectCode', e.target.value)}
                  placeholder={mode === 'general' ? 'e.g., CS101' : ''}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50"
                />
              </div>
              <div className="col-span-4">
                <input
                  type="text"
                  value={subject.subjectName}
                  disabled={mode === 'curriculum' && !useCustomSubjects}
                  onChange={(e) => updateSubject(subject.id, 'subjectName', e.target.value)}
                  placeholder={mode === 'general' ? 'e.g., Data Structures' : ''}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50"
                />
              </div>
              <div className="col-span-2">
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={subject.credits}
                  disabled={mode === 'curriculum' && !useCustomSubjects}
                  onChange={(e) =>
                    updateSubject(subject.id, 'credits', parseInt(e.target.value) || 0)
                  }
                  placeholder={mode === 'general' ? '3' : ''}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50"
                />
              </div>
              <div className="col-span-3">
                <select
                  value={subject.grade}
                  onChange={(e) => updateSubject(subject.id, 'grade', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select Grade</option>
                  {gradeOptions.map((g) => (
                    <option key={g.grade} value={g.grade}>
                      {g.label}
                    </option>
                  ))}
                </select>
              </div>
              {(mode === 'general' || useCustomSubjects) && (
                <div className="col-span-1 flex justify-center">
                  <button
                    onClick={() => removeSubject(subject.id)}
                    disabled={subjects.length === 1}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-md disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Results */}
      <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg p-6 text-white">
        <div className="flex items-center gap-3 mb-4">
          <Calculator className="h-6 w-6" />
          <h2 className="text-xl font-semibold">Your SGPA</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <div className="text-5xl font-bold">{sgpa}</div>
            <div className="text-blue-100 mt-1">Out of 10.00</div>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-blue-100">Total Credits:</span>
              <span className="font-semibold">{totalCredits}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-blue-100">Subjects Counted:</span>
              <span className="font-semibold">{getSubjectCount()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-blue-100">Mode:</span>
              <span className="font-semibold">{mode === 'general' ? 'General' : 'VVCE Official'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Instructions */}
      <div className="bg-gray-50 rounded-lg p-6 text-sm text-gray-600">
        <h3 className="font-semibold text-gray-900 mb-2">How to use:</h3>
        {mode === 'curriculum' ? (
          <ol className="list-decimal list-inside space-y-1">
            <li>Select your admission batch, branch, and semester</li>
            <li>Your curriculum subjects will load automatically with correct credits</li>
            <li><strong>Optional:</strong> Check boxes to add Open Elective and/or Professional Elective (3 credits each)</li>
            <li>Select the grade you received for each subject</li>
            <li>Your SGPA will be calculated automatically including electives</li>
            <li>Use &quot;Custom Subjects&quot; button if your subjects differ from the standard curriculum</li>
          </ol>
        ) : (
          <ol className="list-decimal list-inside space-y-1">
            <li>Click &quot;Add Subject&quot; to add more subjects</li>
            <li>Enter subject code, name, and credits for each subject</li>
            <li>Select the grade you received</li>
            <li>Your SGPA will be calculated automatically</li>
            <li>This mode works for any degree - not just engineering!</li>
          </ol>
        )}
      </div>
    </div>
  );
}
