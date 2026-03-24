import React, { useState } from 'react';
import { ClassSession, DayOfWeek, Grade, Student, Subject } from '../types';
import { motion } from 'motion/react';
import { Plus, Edit2, Trash2, X, Clock, Users } from 'lucide-react';
import { ConfirmModal } from './ConfirmModal';

interface ScheduleProps {
  schedule: ClassSession[];
  subjects: Subject[];
  students: Student[];
  onAddClass: (session: Omit<ClassSession, 'id'>) => void;
  onUpdateClass: (session: ClassSession) => void;
  onDeleteClass: (id: string) => void;
}

const DAYS_OF_WEEK: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const GRADES: Grade[] = ['Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'];

export function Schedule({ schedule, subjects, students, onAddClass, onUpdateClass, onDeleteClass }: ScheduleProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<ClassSession | null>(null);
  const [classToDelete, setClassToDelete] = useState<string | null>(null);

  const [formData, setFormData] = useState<Omit<ClassSession, 'id'>>({
    subjectId: subjects[0]?.id || '',
    grade: 'Grade 10',
    dayOfWeek: 'Monday',
    startTime: '16:00',
    endTime: '17:30'
  });

  const handleOpenModal = (session?: ClassSession) => {
    if (session) {
      setEditingClass(session);
      setFormData({
        subjectId: session.subjectId,
        grade: session.grade,
        dayOfWeek: session.dayOfWeek,
        startTime: session.startTime,
        endTime: session.endTime
      });
    } else {
      setEditingClass(null);
      const defaultSubject = subjects[0];
      const defaultGrade = defaultSubject?.allowedGrades?.[0] || 'Grade 10';
      setFormData({
        subjectId: defaultSubject?.id || '',
        grade: defaultGrade,
        dayOfWeek: 'Monday',
        startTime: '16:00',
        endTime: '17:30'
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingClass) {
      onUpdateClass({ ...formData, id: editingClass.id });
    } else {
      onAddClass(formData);
    }
    setIsModalOpen(false);
  };

  // Group schedule by day
  const scheduleByDay = DAYS_OF_WEEK.reduce((acc, day) => {
    acc[day] = schedule
      .filter(s => s.dayOfWeek === day)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
    return acc;
  }, {} as Record<DayOfWeek, ClassSession[]>);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-6xl mx-auto space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Class Schedule</h1>
        <button 
          onClick={() => handleOpenModal()}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
        >
          <Plus className="h-4 w-4" />
          Add Class
        </button>
      </div>

      <div className="space-y-8">
        {DAYS_OF_WEEK.map(day => {
          const dayClasses = scheduleByDay[day];
          if (dayClasses.length === 0) return null;

          return (
            <div key={day} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="bg-gray-50 px-6 py-3 border-b border-gray-200">
                <h2 className="text-lg font-bold text-gray-900">{day}</h2>
              </div>
              <div className="divide-y divide-gray-100">
                {dayClasses.map(session => {
                  const subject = subjects.find(s => s.id === session.subjectId);
                  // Find students who are in this grade AND enrolled in this subject
                  const attendingStudents = students.filter(
                    s => s.grade === session.grade && s.enrolledSubjects.includes(session.subjectId)
                  );

                  return (
                    <div key={session.id} className="p-6 flex flex-col lg:flex-row gap-6 hover:bg-gray-50/50 transition-colors">
                      {/* Time & Subject Info */}
                      <div className="w-full lg:w-64 flex-shrink-0 space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 text-gray-900 font-semibold">
                            <Clock className="h-4 w-4 text-gray-400" />
                            {session.startTime} - {session.endTime}
                          </div>
                          <div className="flex items-center gap-1 lg:hidden">
                            <button onClick={() => handleOpenModal(session)} className="p-1.5 text-gray-400 hover:text-indigo-600 rounded"><Edit2 className="h-4 w-4" /></button>
                            <button onClick={() => setClassToDelete(session.id)} className="p-1.5 text-gray-400 hover:text-red-600 rounded"><Trash2 className="h-4 w-4" /></button>
                          </div>
                        </div>
                        
                        <div>
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium border ${subject?.color || 'bg-gray-100 text-gray-800 border-gray-200'}`}>
                            {subject?.name || 'Unknown Subject'}
                          </span>
                          <span className="ml-2 inline-flex items-center px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700 text-xs font-medium border border-indigo-100">
                            {session.grade}
                          </span>
                        </div>
                      </div>

                      {/* Students List */}
                      <div className="flex-1 border-t lg:border-t-0 lg:border-l border-gray-100 pt-4 lg:pt-0 lg:pl-6">
                        <div className="flex items-center gap-2 mb-3 text-sm font-medium text-gray-700">
                          <Users className="h-4 w-4 text-gray-400" />
                          Attending Students ({attendingStudents.length})
                        </div>
                        
                        {attendingStudents.length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {attendingStudents.map(student => (
                              <div key={student.id} className="flex items-center gap-2 bg-white border border-gray-200 rounded-full px-3 py-1 shadow-sm">
                                <div className="h-5 w-5 rounded-full bg-indigo-100 flex items-center justify-center text-[10px] font-bold text-indigo-700">
                                  {student.name.charAt(0)}
                                </div>
                                <span className="text-xs font-medium text-gray-700">{student.name}</span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-gray-500 italic">No students currently enrolled for this subject and grade.</p>
                        )}
                      </div>

                      {/* Actions (Desktop) */}
                      <div className="hidden lg:flex flex-col gap-2 border-l border-gray-100 pl-6">
                        <button 
                          onClick={() => handleOpenModal(session)}
                          className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                          title="Edit Class"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => setClassToDelete(session.id)}
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete Class"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}

        {schedule.length === 0 && (
          <div className="text-center py-12 bg-white rounded-xl border border-gray-200 border-dashed">
            <Clock className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <h3 className="text-lg font-medium text-gray-900">No classes scheduled</h3>
            <p className="text-gray-500 mt-1">Get started by adding a new class session.</p>
            <button 
              onClick={() => handleOpenModal()}
              className="mt-4 inline-flex items-center justify-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 rounded-lg hover:bg-indigo-100 transition-colors text-sm font-medium"
            >
              <Plus className="h-4 w-4" />
              Add First Class
            </button>
          </div>
        )}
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
                {editingClass ? 'Edit Class' : 'Schedule New Class'}
              </h2>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="p-6">
              <form id="class-form" onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-gray-700">Subject</label>
                  <select 
                    required
                    value={formData.subjectId}
                    onChange={e => {
                      const newSubjectId = e.target.value;
                      const newSubject = subjects.find(s => s.id === newSubjectId);
                      const newAvailableGrades = newSubject?.allowedGrades || [];
                      setFormData({
                        ...formData, 
                        subjectId: newSubjectId,
                        grade: newAvailableGrades.length > 0 ? newAvailableGrades[0] : ('' as Grade)
                      });
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm bg-white"
                  >
                    {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-gray-700">Grade</label>
                  <select 
                    required
                    value={formData.grade}
                    onChange={e => setFormData({...formData, grade: e.target.value as Grade})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm bg-white"
                  >
                    {(() => {
                      const selectedSubjectObj = subjects.find(s => s.id === formData.subjectId);
                      const availableGrades = selectedSubjectObj?.allowedGrades || [];
                      if (availableGrades.length === 0) {
                        return <option value="" disabled>No grades assigned to this subject</option>;
                      }
                      return availableGrades.map(g => <option key={g} value={g}>{g}</option>);
                    })()}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-gray-700">Day of Week</label>
                  <select 
                    required
                    value={formData.dayOfWeek}
                    onChange={e => setFormData({...formData, dayOfWeek: e.target.value as DayOfWeek})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm bg-white"
                  >
                    {DAYS_OF_WEEK.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-gray-700">Start Time</label>
                    <input 
                      type="time" 
                      required
                      value={formData.startTime}
                      onChange={e => setFormData({...formData, startTime: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-gray-700">End Time</label>
                    <input 
                      type="time" 
                      required
                      value={formData.endTime}
                      onChange={e => setFormData({...formData, endTime: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm"
                    />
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
                form="class-form"
                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
              >
                {editingClass ? 'Save Changes' : 'Schedule Class'}
              </button>
            </div>
          </motion.div>
        </div>
      )}

      <ConfirmModal 
        isOpen={!!classToDelete}
        title="Delete Class"
        message="Are you sure you want to delete this class session? This action cannot be undone."
        confirmText="Delete"
        onConfirm={() => {
          if (classToDelete) {
            onDeleteClass(classToDelete);
            setClassToDelete(null);
          }
        }}
        onCancel={() => setClassToDelete(null)}
      />
    </motion.div>
  );
}
