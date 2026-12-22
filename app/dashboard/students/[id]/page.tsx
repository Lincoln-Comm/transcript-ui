'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Header, Breadcrumb } from '@/components/layout';
import { ProtectedRoute } from '@/components/auth';
import { useAuth } from '@/contexts/AuthContext';

import {
  ArrowLeft,
  User,
  GraduationCap,
  FileText,
  Pencil,
  Trash2,
  Plus,
  Save,
  X,
  Loader2,
  Download,
  Eye,
  Calendar,
  Mail,
  MapPin,
  Globe,
  BookOpen,
  CheckCircle,
  Circle,
  Search,
  ChevronDown,
  ShieldCheck, 
  Shield
} from 'lucide-react';
import { pdf } from '@react-pdf/renderer';
import {
  getStudentById,
  updateStudent,
  getStudentGrades,
  createGrade,
  updateGrade,
  deleteGrade,
  getCoursesPaginated,
  getTranscript,
  markTranscriptCleaned,
  bulkUpdateGradeLevel,
  StudentAPIResponse,
  GradeAPI,
  CourseAPIResponse,
} from '@/lib/api';
import { transformTranscript } from '@/types';
import { approveTranscript } from '@/lib/api';
import TranscriptPDF from '@/components/transcript/TranscriptPDF';
import TranscriptPreview from '@/components/transcript/TranscriptPreview';

// Tab types
type TabType = 'overview' | 'grades' | 'transcript';

// Tab Button Component
function TabButton({
  tab,
  activeTab,
  icon: Icon,
  label,
  onClick
}: {
  tab: TabType;
  activeTab: TabType;
  icon: React.ElementType;
  label: string;
  onClick: () => void;
}) {
  const isActive = tab === activeTab;
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-6 py-3 font-medium text-sm transition-all border-b-2 ${
        isActive
          ? 'border-blue-600 text-blue-600 bg-blue-50/50'
          : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
      }`}
    >
      <Icon className="w-4 h-4" />
      {label}
    </button>
  );
}

// Info Card Component
function InfoCard({ icon: Icon, label, value, className = '' }: {
  icon: React.ElementType;
  label: string;
  value: string | null | undefined;
  className?: string;
}) {
  return (
    <div className={`flex items-start gap-3 p-4 bg-gray-50 rounded-xl ${className}`}>
      <div className="p-2 bg-white rounded-lg shadow-sm">
        <Icon className="w-4 h-4 text-gray-500" />
      </div>
      <div>
        <p className="text-xs text-gray-500 uppercase tracking-wide">{label}</p>
        <p className="text-sm font-medium text-gray-900 mt-0.5">{value || '-'}</p>
      </div>
    </div>
  );
}

// Grade Entry Interface
interface GradeEntry {
  id: string;
  course_id: string;
  course_name: string;
  course_description: string | null;
  course_level: string;
  calendar_year: number;
  grade_level: string | null;
  sem1_grade: string | null;
  sem2_grade: string | null;
  sem1_grade_id: string | null;
  sem2_grade_id: string | null;
}

// Overview Tab Component
function OverviewTab({
  student,
  onUpdate,
  canEdit
}: {
  student: StudentAPIResponse;
  onUpdate: (data: Partial<StudentAPIResponse>) => Promise<void>;
  canEdit: boolean;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    first_name: student.first_name || '',
    middle_name: student.middle_name || '',
    last_name: student.last_name || '',
    unique_id: student.unique_id || '',
    gender: student.gender || '',
    date_of_birth: student.date_of_birth || '',
    nationality: student.nationality || '',
    birth_place: student.birth_place || '',
    language: student.language || '',
    home_language: student.home_language || '',
    student_email: student.student_email || '',
    year_group: student.year_group || '',
    entry_grade: student.entry_grade || '',
    status: student.status || 'ACTIVE',
    graduation_date: student.graduation_date || '',
  });

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onUpdate(formData);
      setIsEditing(false);
    } catch (err) {
      console.error('Error saving:', err);
      alert('Failed to save changes');
    } finally {
      setIsSaving(false);
    }
  };

  const formatDate = (date: string | null) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const inputClass = "w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm";

  if (isEditing) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Edit Student Information</h3>
          <div className="flex gap-2">
            <button
              onClick={() => setIsEditing(false)}
              className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium disabled:bg-blue-400"
            >
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save Changes
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">First Name *</label>
            <input
              type="text"
              value={formData.first_name}
              onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Middle Name</label>
            <input
              type="text"
              value={formData.middle_name}
              onChange={(e) => setFormData({ ...formData, middle_name: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Last Name *</label>
            <input
              type="text"
              value={formData.last_name}
              onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Student ID</label>
            <input
              type="text"
              value={formData.unique_id}
              onChange={(e) => setFormData({ ...formData, unique_id: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
            <select
              value={formData.gender}
              onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
              className={inputClass}
            >
              <option value="">Select</option>
              <option value="M">Male</option>
              <option value="F">Female</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth</label>
            <input
              type="date"
              value={formData.date_of_birth}
              onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nationality</label>
            <input
              type="text"
              value={formData.nationality}
              onChange={(e) => setFormData({ ...formData, nationality: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Birth Place</label>
            <input
              type="text"
              value={formData.birth_place}
              onChange={(e) => setFormData({ ...formData, birth_place: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Language</label>
            <input
              type="text"
              value={formData.language}
              onChange={(e) => setFormData({ ...formData, language: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Home Language</label>
            <input
              type="text"
              value={formData.home_language}
              onChange={(e) => setFormData({ ...formData, home_language: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={formData.student_email}
              onChange={(e) => setFormData({ ...formData, student_email: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Year Group</label>
            <input
              type="text"
              value={formData.year_group}
              onChange={(e) => setFormData({ ...formData, year_group: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Entry Grade</label>
            <input
              type="text"
              value={formData.entry_grade}
              onChange={(e) => setFormData({ ...formData, entry_grade: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Graduation Date</label>
            <input
              type="date"
              value={formData.graduation_date}
              onChange={(e) => setFormData({ ...formData, graduation_date: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              className={inputClass}
            >
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Student Header Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center text-blue-600 font-bold text-2xl">
              {student.first_name[0]}{student.last_name[0]}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {student.first_name} {student.middle_name ? `${student.middle_name} ` : ''}{student.last_name}
              </h2>
              <p className="text-gray-500 mt-1">Student ID: {student.unique_id || '-'}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold ${
                  student.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                }`}>
                  {student.status || 'ACTIVE'}
                </span>
                {student.transcript_cleaned && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-100 text-blue-700 rounded-lg text-xs font-semibold">
                    <CheckCircle className="w-3 h-3" />
                    Transcript Cleaned
                  </span>
                )}
              </div>
            </div>
          </div>
          {canEdit && (
            <button
              onClick={() => setIsEditing(true)}
              className="flex items-center gap-2 px-4 py-2 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg text-sm font-medium transition-colors"
            >
              <Pencil className="w-4 h-4" />
              Edit
            </button>
          )}
        </div>
      </div>

      {/* Personal Information */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Personal Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <InfoCard icon={User} label="Gender" value={student.gender === 'M' ? 'Male' : student.gender === 'F' ? 'Female' : student.gender} />
          <InfoCard icon={Calendar} label="Date of Birth" value={formatDate(student.date_of_birth)} />
          <InfoCard icon={Globe} label="Nationality" value={student.nationality} />
          <InfoCard icon={MapPin} label="Birth Place" value={student.birth_place} />
          <InfoCard icon={Globe} label="Language" value={student.language} />
          <InfoCard icon={Globe} label="Home Language" value={student.home_language} />
        </div>
      </div>

      {/* Contact & Academic Information */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h3>
          <div className="space-y-4">
            <InfoCard icon={Mail} label="Email" value={student.student_email} />
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Academic Information</h3>
          <div className="space-y-4">
            <InfoCard icon={GraduationCap} label="Year Group" value={student.year_group} />
            <InfoCard icon={BookOpen} label="Entry Grade" value={student.entry_grade} />
            <InfoCard icon={Calendar} label="Graduation Date" value={formatDate(student.graduation_date ?? null)} />
          </div>
        </div>
        
        
      </div>
    </div>
  );
}

// Grades Tab Component
function GradesTab({
  student,
  canEdit,
  canCreate,
  canDelete
}: {
  student: StudentAPIResponse;
  canEdit: boolean;
  canCreate: boolean;
  canDelete: boolean;
}) {
  const [grades, setGrades] = useState<GradeEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [courses, setCourses] = useState<CourseAPIResponse[]>([]);
  const [showAddGrade, setShowAddGrade] = useState(false);
  const [courseSearch, setCourseSearch] = useState('');
  const [showCourseDropdown, setShowCourseDropdown] = useState(false);
  const [editingYearGradeLevel, setEditingYearGradeLevel] = useState<string | null>(null);
  const [yearGradeLevelValue, setYearGradeLevelValue] = useState('');
  const [newGrade, setNewGrade] = useState({
    course_id: '',
    calendar_year: '',
    semester: 'SEM1',
    grade: '',
    grade_level: '',
  });

  // Fetch grades
  const fetchGrades = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await getStudentGrades(student.id);

      const gradeMap = new Map<string, GradeEntry>();

      response.grades.forEach((grade: GradeAPI) => {
        const key = `${grade.course_id}-${grade.calendar_year}`;

        if (!gradeMap.has(key)) {
          gradeMap.set(key, {
            id: key,
            course_id: grade.course_id,
            course_name: grade.course?.course_name || '',
            course_description: grade.course?.course_description || null,
            course_level: grade.course?.course_level || '',
            calendar_year: grade.calendar_year,
            grade_level: (grade as any).grade_level || grade.course?.grade_level || null,
            sem1_grade: null,
            sem2_grade: null,
            sem1_grade_id: null,
            sem2_grade_id: null,
          });
        }

        const entry = gradeMap.get(key)!;
        const sem = String(grade.semester).toUpperCase();

        if (sem === 'SEM1' || sem === 'S1' || sem === '1' || sem === 'SEMESTER1') {
          entry.sem1_grade = grade.grade;
          entry.sem1_grade_id = grade.id;
        } else if (sem === 'SEM2' || sem === 'S2' || sem === '2' || sem === 'SEMESTER2') {
          entry.sem2_grade = grade.grade;
          entry.sem2_grade_id = grade.id;
        }
      });

      setGrades(Array.from(gradeMap.values()).sort((a, b) => b.calendar_year - a.calendar_year));
    } catch (err) {
      console.error('Error fetching grades:', err);
    } finally {
      setIsLoading(false);
    }
  }, [student.id]);

  // Fetch courses
  const fetchCourses = useCallback(async () => {
    try {
      const response = await getCoursesPaginated({ limit: 10000 });
      setCourses(response.courses);
    } catch (err) {
      console.error('Error fetching courses:', err);
    }
  }, []);

  useEffect(() => {
    fetchGrades();
    fetchCourses();
  }, [fetchGrades, fetchCourses]);

  // Filter courses
  const filteredCourses = courses.filter(course => {
    const search = courseSearch.toLowerCase();
    return (
      course.course_name?.toLowerCase().includes(search) ||
      course.course_description?.toLowerCase().includes(search) ||
      course.course_level?.toLowerCase().includes(search)
    );
  });

  const selectedCourse = courses.find(c => c.id === newGrade.course_id);

  // Handle add grade
  const handleAddGrade = async () => {
    if (!newGrade.course_id || !newGrade.calendar_year || !newGrade.grade) {
      alert('Please fill in all required fields');
      return;
    }

    setIsSaving(true);
    try {
      await createGrade({
        student_id: student.id,
        course_id: newGrade.course_id,
        calendar_year: parseInt(newGrade.calendar_year),
        semester: newGrade.semester,
        grade: newGrade.grade,
        grade_level: newGrade.grade_level || undefined,
      });

      setShowAddGrade(false);
      setNewGrade({ course_id: '', calendar_year: '', semester: 'SEM1', grade: '', grade_level: '' });
      setCourseSearch('');
      fetchGrades();
    } catch (err) {
      console.error('Error adding grade:', err);
      alert('Failed to add grade');
    } finally {
      setIsSaving(false);
    }
  };

  // Handle update grade
  const handleUpdateGrade = async (gradeId: string, newValue: string) => {
    if (!gradeId) return;
    try {
      await updateGrade(gradeId, { grade: newValue });
      fetchGrades();
    } catch (err) {
      console.error('Error updating grade:', err);
    }
  };

  // Handle delete grade
  const handleDeleteGrade = async (gradeId: string | null) => {
    if (!gradeId) return;
    if (!confirm('Are you sure you want to delete this grade?')) return;

    try {
      await deleteGrade(gradeId);
      fetchGrades();
    } catch (err) {
      console.error('Error deleting grade:', err);
    }
  };

// Handle save year grade level
const handleSaveYearGradeLevel = async (year: string) => {
  if (!yearGradeLevelValue) return;
  
  // Get all grade IDs for this year
  const yearGrades = grades.filter(g => g.calendar_year.toString() === year);
  const gradeIds: string[] = [];
  yearGrades.forEach(g => {
    if (g.sem1_grade_id) gradeIds.push(g.sem1_grade_id);
    if (g.sem2_grade_id) gradeIds.push(g.sem2_grade_id);
  });

  if (gradeIds.length === 0) {
    alert('No grades found for this year');
    return;
  }

  setIsSaving(true);
  try {
    await bulkUpdateGradeLevel(gradeIds, yearGradeLevelValue);
    setEditingYearGradeLevel(null);
    setYearGradeLevelValue('');
    fetchGrades();
  } catch (err) {
    console.error('Error updating grade level:', err);
    alert('Failed to update grade level');
  } finally {
    setIsSaving(false);
  }
};
  // Group grades by year
  const gradesByYear = grades.reduce((acc, grade) => {
    const yearKey = grade.calendar_year.toString();
    if (!acc[yearKey]) acc[yearKey] = [];
    acc[yearKey].push(grade);
    return acc;
  }, {} as Record<string, GradeEntry[]>);

  // Get grade level for a year
  const getYearGradeLevel = (yearGrades: GradeEntry[]) => {
    const gradeLevels = yearGrades.map(g => g.grade_level).filter(Boolean);
    if (gradeLevels.length === 0) return null;
    return gradeLevels[0];
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Student Grades</h3>
          <p className="text-sm text-gray-500">{grades.length} courses recorded</p>
        </div>
        {canCreate && (
          <button
            onClick={() => setShowAddGrade(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Grade
          </button>
        )}
      </div>

      {/* Grades by Year */}
      {Object.entries(gradesByYear)
        .sort(([a], [b]) => parseInt(b) - parseInt(a))
        .map(([year, yearGrades]) => {
          const yearGradeLevel = getYearGradeLevel(yearGrades);

          return (
            <div key={year} className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
              {/* Year Header */}
              <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <h4 className="font-semibold text-gray-900">{year}</h4>
                  {yearGradeLevel && (
                    <span className="px-2.5 py-1 bg-blue-100 text-blue-700 rounded-lg text-xs font-medium">
                      Grade {yearGradeLevel}
                    </span>
                  )}
                </div>
                {canEdit && (
                  editingYearGradeLevel === year ? (
                    <div className="flex items-center gap-2">
                      <select
                        value={yearGradeLevelValue}
                        onChange={(e) => setYearGradeLevelValue(e.target.value)}
                        className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm"
                      >
                        <option value="">Select Grade</option>
                        {[9, 10, 11, 12].map(g => (
                          <option key={g} value={g.toString()}>Grade {g}</option>
                        ))}
                      </select>
                      <button
                        onClick={() => handleSaveYearGradeLevel(year)}
                        disabled={isSaving}
                        className="px-3 py-1.5 bg-blue-600 text-white text-xs rounded-lg hover:bg-blue-700"
                      >
                        {isSaving ? '...' : 'Save'}
                      </button>
                      <button
                        onClick={() => { setEditingYearGradeLevel(null); setYearGradeLevelValue(''); }}
                        className="px-3 py-1.5 bg-gray-200 text-gray-700 text-xs rounded-lg hover:bg-gray-300"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => { setEditingYearGradeLevel(year); setYearGradeLevelValue(yearGradeLevel || ''); }}
                      className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                    >
                      {yearGradeLevel ? 'Change Grade Level' : 'Set Grade Level'}
                    </button>
                  )
                )}
              </div>

              {/* Grades Table */}
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Course</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Description</th>
                    <th className="text-center px-6 py-3 text-xs font-semibold text-gray-500 uppercase w-24">Sem 1</th>
                    <th className="text-center px-6 py-3 text-xs font-semibold text-gray-500 uppercase w-24">Sem 2</th>
                    {(canEdit || canDelete) && (
                      <th className="text-center px-6 py-3 text-xs font-semibold text-gray-500 uppercase w-20">Actions</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {yearGrades.map((grade) => (
                    <tr key={grade.id} className="hover:bg-gray-50">
                      <td className="px-6 py-3">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-gray-900">{grade.course_name}</span>
                          <span className="text-xs px-1.5 py-0.5 bg-gray-100 text-gray-600 rounded">
                            {grade.course_level}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-3 text-sm text-gray-600">{grade.course_description || '-'}</td>
                      <td className="px-6 py-3 text-center">
                        {canEdit && grade.sem1_grade_id ? (
                          <input
                            type="text"
                            value={grade.sem1_grade ?? ''}
                            onChange={(e) => handleUpdateGrade(grade.sem1_grade_id!, e.target.value)}
                            className="w-14 px-2 py-1 text-center border border-gray-300 rounded-lg text-sm"
                          />
                        ) : (
                          <span className="text-sm font-medium">{grade.sem1_grade ?? '-'}</span>
                        )}
                      </td>
                      <td className="px-6 py-3 text-center">
                        {canEdit && grade.sem2_grade_id ? (
                          <input
                            type="text"
                            value={grade.sem2_grade ?? ''}
                            onChange={(e) => handleUpdateGrade(grade.sem2_grade_id!, e.target.value)}
                            className="w-14 px-2 py-1 text-center border border-gray-300 rounded-lg text-sm"
                          />
                        ) : (
                          <span className="text-sm font-medium">{grade.sem2_grade ?? '-'}</span>
                        )}
                      </td>
                      {(canEdit || canDelete) && (
                        <td className="px-6 py-3 text-center">
                          {canDelete && (
                            <button
                              onClick={() => {
                                if (grade.sem1_grade_id) handleDeleteGrade(grade.sem1_grade_id);
                                if (grade.sem2_grade_id) handleDeleteGrade(grade.sem2_grade_id);
                              }}
                              className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        })}

      {grades.length === 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-12 text-center">
          <GraduationCap className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No grades recorded for this student</p>
          {canCreate && (
            <button
              onClick={() => setShowAddGrade(true)}
              className="mt-4 text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              Add first grade
            </button>
          )}
        </div>
      )}

      {/* Add Grade Modal */}
      {showAddGrade && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Add New Grade</h3>
              <button onClick={() => setShowAddGrade(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Course Search */}
              <div className="relative">
                <label className="block text-sm font-medium text-gray-700 mb-1">Course *</label>
                <div className="relative">
                  <input
                    type="text"
                    value={showCourseDropdown ? courseSearch : (selectedCourse ? `${selectedCourse.course_name} (${selectedCourse.course_level})` : '')}
                    onChange={(e) => { setCourseSearch(e.target.value); setShowCourseDropdown(true); }}
                    onFocus={() => { setShowCourseDropdown(true); setCourseSearch(''); }}
                    placeholder="Search for a course..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl pr-10"
                  />
                  <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                </div>

                {showCourseDropdown && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setShowCourseDropdown(false)} />
                    <div className="absolute z-20 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-48 overflow-y-auto">
                      {filteredCourses.slice(0, 50).map((course) => (
                        <button
                          key={course.id}
                          onClick={() => { setNewGrade({ ...newGrade, course_id: course.id }); setShowCourseDropdown(false); }}
                          className="w-full px-4 py-2 text-left hover:bg-blue-50 flex items-center justify-between"
                        >
                          <span className="text-sm">{course.course_name}</span>
                          <span className="text-xs bg-gray-100 px-2 py-0.5 rounded">{course.course_level}</span>
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Year *</label>
                  <input
                    type="number"
                    value={newGrade.calendar_year}
                    onChange={(e) => setNewGrade({ ...newGrade, calendar_year: e.target.value })}
                    placeholder="2024"
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Semester *</label>
                  <select
                    value={newGrade.semester}
                    onChange={(e) => setNewGrade({ ...newGrade, semester: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl"
                  >
                    <option value="SEM1">Semester 1</option>
                    <option value="SEM2">Semester 2</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Grade *</label>
                  <input
                    type="text"
                    value={newGrade.grade}
                    onChange={(e) => setNewGrade({ ...newGrade, grade: e.target.value })}
                    placeholder="e.g., 6"
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Grade Level</label>
                  <select
                    value={newGrade.grade_level}
                    onChange={(e) => setNewGrade({ ...newGrade, grade_level: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl"
                  >
                    <option value="">Select</option>
                    {[9, 10, 11, 12].map(g => (
                      <option key={g} value={g.toString()}>Grade {g}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowAddGrade(false)}
                className="flex-1 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleAddGrade}
                disabled={isSaving}
                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl flex items-center justify-center gap-2"
              >
                {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                Add Grade
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Transcript Tab Component
function TranscriptTab({ student }: { student: StudentAPIResponse }) {
  const [transcriptData, setTranscriptData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const defaultGradingScale = [
    { grade: '7', lcsDescriptor: 'Excellent', descriptor: 'A+' },
    { grade: '6', lcsDescriptor: 'Very Good', descriptor: 'A' },
    { grade: '5', lcsDescriptor: 'Good', descriptor: 'B' },
    { grade: '4', lcsDescriptor: 'Satisfactory', descriptor: 'C' },
    { grade: '3', lcsDescriptor: 'Mediocre', descriptor: 'D' },
    { grade: '2', lcsDescriptor: 'Poor', descriptor: 'E' },
    { grade: '1', lcsDescriptor: 'Very Poor', descriptor: 'F' },
  ];

  useEffect(() => {
    const fetchTranscript = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await getTranscript(student.id);
        const data = transformTranscript(response);
        setTranscriptData(data);
      } catch (err) {
        console.error('Error fetching transcript:', err);
        setError(err instanceof Error ? err.message : 'Failed to load transcript');
      } finally {
        setIsLoading(false);
      }
    };

    fetchTranscript();
  }, [student.id]);

  const handleDownload = async () => {
    if (!transcriptData) return;

    setIsDownloading(true);
    try {
      const blob = await pdf(
        <TranscriptPDF data={transcriptData} gradingScale={defaultGradingScale} />
      ).toBlob();

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Transcript_${student.first_name}_${student.last_name}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Error downloading:', err);
      alert('Failed to download transcript');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Transcript Preview</h3>
          <p className="text-sm text-gray-500">View and download official transcript</p>
        </div>
        <button
          onClick={handleDownload}
          disabled={isDownloading || !transcriptData}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-xl text-sm font-medium transition-colors"
        >
          {isDownloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
          Download PDF
        </button>
      </div>

      {/* Transcript Preview */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <TranscriptPreview
          data={transcriptData}
          isLoading={isLoading}
          error={error}
        />
      </div>
    </div>
  );
}

// Main Page Component
function StudentDetailContent() {
  const params = useParams();
  const router = useRouter();
  const studentId = params.id as string;

  const { hasPermission } = useAuth();
  const canEditStudent = hasPermission('students', 'update');
  const canEditGrades = hasPermission('grades', 'update');
  const canCreateGrades = hasPermission('grades', 'create');
  const canDeleteGrades = hasPermission('grades', 'delete');

  const [student, setStudent] = useState<StudentAPIResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('overview');

  // Fetch student
  const fetchStudent = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getStudentById(studentId);
      setStudent(data);
    } catch (err) {
      console.error('Error fetching student:', err);
      setError(err instanceof Error ? err.message : 'Failed to load student');
    } finally {
      setIsLoading(false);
    }
  }, [studentId]);

  useEffect(() => {
    fetchStudent();
  }, [fetchStudent]);

  // Handle update student
  const handleUpdateStudent = async (data: Partial<StudentAPIResponse>) => {
    await updateStudent(studentId, data);
    fetchStudent();
  };

  // Handle toggle transcript cleaned
  const handleToggleTranscriptCleaned = async () => {
    if (!student) return;
    try {
      await markTranscriptCleaned(student.id, !student.transcript_cleaned);
      fetchStudent();
    } catch (err) {
      console.error('Error updating transcript status:', err);
      alert('Failed to update transcript status');
    }
  };

  const handleToggleApproval = async () => {
    if (!student) return;
    
    // Can't approve if not cleaned
    if (!student.transcript_cleaned && !student.transcript_approved) {
        alert('Transcript must be cleaned before it can be approved');
        return;
    }
    
    try {
        await approveTranscript(student.id, !student.transcript_approved);
        fetchStudent();
    } catch (err) {
        console.error('Error updating approval status:', err);
        alert('Failed to update approval status');
    }
    };

  
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-100 via-gray-100 to-slate-200">
        <Header activeNav="students" />
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        </div>
      </div>
    );
  }

  if (error || !student) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-100 via-gray-100 to-slate-200">
        <Header activeNav="students" />
        <div className="flex flex-col items-center justify-center py-20">
          <p className="text-red-500 mb-4">{error || 'Student not found'}</p>
          <button
            onClick={() => router.push('/dashboard/students')}
            className="text-blue-600 hover:text-blue-700"
          >
            Back to Students
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-gray-100 to-slate-200">
      <Header activeNav="students" />

      <main className="px-6 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Breadcrumb & Back */}
          <div className="flex items-center gap-4 mb-6">
            <button
              onClick={() => router.push('/dashboard/students')}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Students
            </button>
          </div>

          {/* Quick Actions Bar */}
          <div className="flex items-center gap-3">
            {/* Transcript Cleaned Toggle */}
            <button
                onClick={handleToggleTranscriptCleaned}
                disabled={student.transcript_approved} // Can't un-clean if approved
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                student.transcript_cleaned
                    ? 'bg-green-100 text-green-700 hover:bg-green-200'
                    : 'bg-amber-100 text-amber-700 hover:bg-amber-200'
                } ${student.transcript_approved ? 'opacity-60 cursor-not-allowed' : ''}`}
            >
                {student.transcript_cleaned ? (
                <>
                    <CheckCircle className="w-4 h-4" />
                    Cleaned
                </>
                ) : (
                <>
                    <Circle className="w-4 h-4" />
                    Mark as Cleaned
                </>
                )}
            </button>

            {/* Transcript Approval Toggle - only show if cleaned */}
            {student.transcript_cleaned && (
                <button
                onClick={handleToggleApproval}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                    student.transcript_approved
                    ? 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                >
                {student.transcript_approved ? (
                    <>
                    <ShieldCheck className="w-4 h-4" />
                    Approved
                    </>
                ) : (
                    <>
                    <Shield className="w-4 h-4" />
                    Approve
                    </>
                )}
                </button>
            )}
            </div>

          {/* Tabs */}
          <div className="bg-white rounded-t-2xl shadow-sm border border-gray-200 border-b-0">
            <div className="flex">
              <TabButton tab="overview" activeTab={activeTab} icon={User} label="Overview" onClick={() => setActiveTab('overview')} />
              <TabButton tab="grades" activeTab={activeTab} icon={GraduationCap} label="Grades" onClick={() => setActiveTab('grades')} />
              <TabButton tab="transcript" activeTab={activeTab} icon={FileText} label="Transcript" onClick={() => setActiveTab('transcript')} />
            </div>
          </div>

          {/* Tab Content */}
          <div className="bg-gray-50 rounded-b-2xl border border-gray-200 border-t-0 p-6">
            {activeTab === 'overview' && (
              <OverviewTab
                student={student}
                onUpdate={handleUpdateStudent}
                canEdit={canEditStudent}
              />
            )}
            {activeTab === 'grades' && (
              <GradesTab
                student={student}
                canEdit={canEditGrades}
                canCreate={canCreateGrades}
                canDelete={canDeleteGrades}
              />
            )}
            {activeTab === 'transcript' && (
              <TranscriptTab student={student} />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default function StudentDetailPage() {
  return (
    <ProtectedRoute>
      <StudentDetailContent />
    </ProtectedRoute>
  );
}