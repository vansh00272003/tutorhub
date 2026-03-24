import React, { useState } from 'react';
import { Subject, Student, Grade } from '../types';
import { motion } from 'motion/react';
import { Plus, Edit2, Trash2, X, Users, GraduationCap } from 'lucide-react';
import { ConfirmModal } from './ConfirmModal';

interface SubjectsProps {
  subjects: Subject[];
  students: Student[];
  onAddSubject: (subject: Omit<Subject, 'id'>) => void;
  onUpdateSubject: (subject: Subject) => void;
  onDeleteSubject: (id: string) => void;
}

const GRADES: Grade[] = ['Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'];

export function Subjects({ subjects, students, onAddSubject, onUpdateSubject, onDeleteSubject }: SubjectsProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [subjectToDelete, setSubjectToDelete] = useState<string | null>(null);
  const [alertMessage, setAlertMessage] = useState<string | null>(null);

  const [isGradeInputOpen, setIsGradeInputOpen] = useState(false);
  const [gradeInputSubject, setGradeInputSubject] = useState<Subject | null>(null);
  const [selectedGrades, setSelectedGrades] = useState<Grade[]>([]);

  const [formData, setFormData] = useState<Omit<Subject, 'id'>>({
    name: '',
    description: '',
    color: 'bg-blue-100 text-blue-800 border-blue-200',
    allowedGrades: []
  });

  const colorOptions = [
    { label: 'Blue', value: 'bg-blue-100 text-blue-800 border-blue-200', bg: 'bg-blue-500' },
    { label: 'Purple', value: 'bg-purple-100 text-purple-800 border-purple-200', bg: 'bg-purple-500' },
    { label: 'Emerald', value: 'bg-emerald-100 text-emerald-800 border-emerald-200', bg: 'bg-emerald-500' },
    { label: 'Rose', value: 'bg-rose-100 text-rose-800 border-rose-200', bg: 'bg-rose-500' },
    { label: 'Amber', value: 'bg-amber-100 text-amber-800 border-amber-200', bg: 'bg-amber-500' },
    { label: 'Slate', value: 'bg-slate-100 text-slate-800 border-slate-200', bg: 'bg-slate-500' },
    { label: 'Cyan', value: 'bg-cyan-100 text-cyan-800 border-cyan-200', bg: 'bg-cyan-500' },
    { label: 'Fuchsia', value: 'bg-fuchsia-100 text-fuchsia-800 border-fuchsia-200', bg: 'bg-fuchsia-500' },
  ];

  const handleOpenModal = (subject?: Subject) => {
    if (subject) {
      setEditingSubject(subject);
      setFormData({
        name: subject.name,
        description: subject.description,
        color: subject.color,
        allowedGrades: subject.allowedGrades || []
      });
    } else {
      setEditingSubject(null);
      setFormData({
        name: '',
        description: '',
        color: colorOptions[0].value,
        allowedGrades: []
      });
    }
    setIsModalOpen(true);
  };

  const handleOpenGradeInput = (subject: Subject) => {
    setGradeInputSubject(subject);
    setSelectedGrades(subject.allowedGrades || []);
    setIsGradeInputOpen(true);
  };

  const handleSaveGradeInput = (e: React.FormEvent) => {
    e.preventDefault();
    if (gradeInputSubject) {
      onUpdateSubject({ ...gradeInputSubject, allowedGrades: selectedGrades });
    }
    setIsGradeInputOpen(false);
  };

  const toggleGrade = (grade: Grade) => {
    if (selectedGrades.includes(grade)) {
      setSelectedGrades(selectedGrades.filter(g => g !== grade));
    } else {
      setSelectedGrades([...selectedGrades, grade]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingSubject) {
      onUpdateSubject({ ...formData, id: editingSubject.id });
    } else {
      onAddSubject(formData);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    // Check if any students are enrolled
    const enrolledCount = students.filter(s => s.enrolledSubjects.includes(id)).length;
    if (enrolledCount > 0) {
      setAlertMessage(`Cannot delete this subject because ${enrolledCount} student(s) are currently enrolled in it. Please remove them from the subject first.`);
      return;
    }

    setSubjectToDelete(id);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-6xl mx-auto space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Subjects Management</h1>
        <button 
          onClick={() => handleOpenModal()}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
        >
          <Plus className="h-4 w-4" />
          Add Subject
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {subjects.map(subject => {
          const enrolledStudents = students.filter(s => s.enrolledSubjects.includes(subject.id));
          
          return (
            <div key={subject.id} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
              <div className="p-5 flex-1">
                <div className="flex justify-between items-start mb-4">
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium border ${subject.color}`}>
                    {subject.name}
                  </span>
                  <div className="flex items-center gap-1">
                    <button 
                      onClick={() => handleOpenModal(subject)}
                      className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded transition-colors"
                      title="Edit"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button 
                      onClick={() => handleDelete(subject.id)}
                      className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                
                <h3 className="text-lg font-bold text-gray-900 mb-2">{subject.name}</h3>
                <p className="text-sm text-gray-600 line-clamp-2 mb-4">{subject.description}</p>
                
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-gray-500">Allowed Grades</span>
                    <button 
                      onClick={() => handleOpenGradeInput(subject)}
                      className="text-xs text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1 bg-indigo-50 px-2 py-1 rounded-md transition-colors"
                    >
                      <GraduationCap className="h-3 w-3" /> Grade Input
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {subject.allowedGrades && subject.allowedGrades.length > 0 ? (
                      subject.allowedGrades.map(g => (
                        <span key={g} className="text-[10px] px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full">{g}</span>
                      ))
                    ) : (
                      <span className="text-xs text-gray-400 italic">No grades assigned</span>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="px-5 py-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Users className="h-4 w-4" />
                  <span className="font-medium">{enrolledStudents.length}</span> students
                </div>
                
                {enrolledStudents.length > 0 && (
                  <div className="flex -space-x-2 overflow-hidden">
                    {enrolledStudents.slice(0, 3).map((student, i) => (
                      <div key={student.id} className="inline-block h-6 w-6 rounded-full ring-2 ring-white bg-indigo-100 flex items-center justify-center text-[10px] font-bold text-indigo-700" title={student.name}>
                        {student.name.charAt(0)}
                      </div>
                    ))}
                    {enrolledStudents.length > 3 && (
                      <div className="inline-block h-6 w-6 rounded-full ring-2 ring-white bg-gray-100 flex items-center justify-center text-[10px] font-bold text-gray-600">
                        +{enrolledStudents.length - 3}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden flex flex-col"
          >
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-gray-50/50">
              <h2 className="text-lg font-bold text-gray-900">
                {editingSubject ? 'Edit Subject' : 'Add New Subject'}
              </h2>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="p-6">
              <form id="subject-form" onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-gray-700">Subject Name</label>
                  <input 
                    type="text" 
                    required
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm"
                    placeholder="e.g. Advanced Mathematics"
                  />
                </div>
                
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-gray-700">Description</label>
                  <textarea 
                    required
                    rows={3}
                    value={formData.description}
                    onChange={e => setFormData({...formData, description: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm resize-none"
                    placeholder="Brief description of the subject..."
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Theme Color</label>
                  <div className="flex flex-wrap gap-3">
                    {colorOptions.map(color => (
                      <button
                        key={color.value}
                        type="button"
                        onClick={() => setFormData({...formData, color: color.value})}
                        className={`w-8 h-8 rounded-full ${color.bg} flex items-center justify-center transition-transform ${
                          formData.color === color.value ? 'ring-2 ring-offset-2 ring-gray-900 scale-110' : 'hover:scale-110'
                        }`}
                        title={color.label}
                      >
                        {formData.color === color.value && <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                      </button>
                    ))}
                  </div>
                </div>
              </form>
            </div>
            
            <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex justify-end gap-3">
              <button 
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button 
                type="submit"
                form="subject-form"
                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
              >
                {editingSubject ? 'Save Changes' : 'Add Subject'}
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Grade Input Modal */}
      {isGradeInputOpen && gradeInputSubject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col"
          >
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-gray-50/50">
              <h2 className="text-lg font-bold text-gray-900">
                Grade Input for {gradeInputSubject.name}
              </h2>
              <button 
                onClick={() => setIsGradeInputOpen(false)}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="p-6">
              <p className="text-sm text-gray-600 mb-4">
                Select the grades that are allowed to enroll in this subject. Only these grades will be available when scheduling classes or enrolling students.
              </p>
              <form id="grade-input-form" onSubmit={handleSaveGradeInput}>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {GRADES.map(grade => {
                    const isSelected = selectedGrades.includes(grade);
                    return (
                      <div 
                        key={grade}
                        onClick={() => toggleGrade(grade)}
                        className={`cursor-pointer border rounded-lg p-3 flex items-center gap-3 transition-all ${
                          isSelected 
                            ? 'border-indigo-500 bg-indigo-50 ring-1 ring-indigo-500' 
                            : 'border-gray-200 hover:border-indigo-300 hover:bg-gray-50'
                        }`}
                      >
                        <div className={`flex-shrink-0 w-4 h-4 rounded border flex items-center justify-center ${
                          isSelected ? 'bg-indigo-600 border-indigo-600' : 'border-gray-300 bg-white'
                        }`}>
                          {isSelected && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>}
                        </div>
                        <span className="text-sm font-medium text-gray-900">{grade}</span>
                      </div>
                    );
                  })}
                </div>
              </form>
            </div>
            
            <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex justify-end gap-3">
              <button 
                type="button"
                onClick={() => setIsGradeInputOpen(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button 
                type="submit"
                form="grade-input-form"
                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Save Grades
              </button>
            </div>
          </motion.div>
        </div>
      )}

      <ConfirmModal 
        isOpen={!!subjectToDelete}
        title="Delete Subject"
        message="Are you sure you want to delete this subject? This action cannot be undone."
        confirmText="Delete"
        onConfirm={() => {
          if (subjectToDelete) {
            onDeleteSubject(subjectToDelete);
            setSubjectToDelete(null);
          }
        }}
        onCancel={() => setSubjectToDelete(null)}
      />

      <ConfirmModal 
        isOpen={!!alertMessage}
        title="Cannot Delete Subject"
        message={alertMessage || ''}
        confirmText="OK"
        isAlert={true}
        onConfirm={() => setAlertMessage(null)}
        onCancel={() => setAlertMessage(null)}
      />
    </motion.div>
  );
}
