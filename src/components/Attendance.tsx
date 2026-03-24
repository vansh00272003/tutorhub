import React, { useState } from 'react';
import { Student, Subject, Grade, AttendanceRecord, AttendanceStatus } from '../types';
import { motion } from 'motion/react';
import { CheckCircle, XCircle, Clock, Calendar as CalendarIcon, Users } from 'lucide-react';

interface AttendanceProps {
  students: Student[];
  subjects: Subject[];
  attendanceRecords: AttendanceRecord[];
  onMarkAttendance: (record: Omit<AttendanceRecord, 'id'>) => void;
}

const GRADES: Grade[] = ['Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'];

export function Attendance({ students, subjects, attendanceRecords, onMarkAttendance }: AttendanceProps) {
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [selectedSubject, setSelectedSubject] = useState<string>(subjects[0]?.id || '');
  
  // Initialize selectedGrade to the first allowed grade of the selected subject
  const initialAvailableGrades = subjects.find(s => s.id === (subjects[0]?.id || ''))?.allowedGrades || [];
  const [selectedGrade, setSelectedGrade] = useState<Grade>(initialAvailableGrades.length > 0 ? initialAvailableGrades[0] : 'Grade 10');

  // Filter students who are in the selected grade AND enrolled in the selected subject
  const attendingStudents = students.filter(
    s => s.grade === selectedGrade && s.enrolledSubjects.includes(selectedSubject)
  );

  const getStudentStatus = (studentId: string): AttendanceStatus | undefined => {
    const record = attendanceRecords.find(
      r => r.studentId === studentId && r.subjectId === selectedSubject && r.date === selectedDate
    );
    return record?.status;
  };

  const handleStatusChange = (studentId: string, status: AttendanceStatus) => {
    onMarkAttendance({
      studentId,
      subjectId: selectedSubject,
      date: selectedDate,
      status
    });
  };

  const markAll = (status: AttendanceStatus) => {
    attendingStudents.forEach(student => {
      handleStatusChange(student.id, status);
    });
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-6xl mx-auto space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Class Attendance</h1>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-gray-700">Date</label>
          <div className="relative">
            <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input 
              type="date" 
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-sm"
            />
          </div>
        </div>
        
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-gray-700">Subject</label>
          <select 
            value={selectedSubject}
            onChange={(e) => {
              const newSubjectId = e.target.value;
              setSelectedSubject(newSubjectId);
              const newAvailableGrades = subjects.find(s => s.id === newSubjectId)?.allowedGrades || [];
              if (!newAvailableGrades.includes(selectedGrade) && newAvailableGrades.length > 0) {
                setSelectedGrade(newAvailableGrades[0]);
              }
            }}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-sm bg-white"
          >
            {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-gray-700">Grade</label>
          <select 
            value={selectedGrade}
            onChange={(e) => setSelectedGrade(e.target.value as Grade)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-sm bg-white"
          >
            {(() => {
              const selectedSubjectObj = subjects.find(s => s.id === selectedSubject);
              const availableGrades = selectedSubjectObj?.allowedGrades || [];
              if (availableGrades.length === 0) {
                return <option value="" disabled>No grades assigned to this subject</option>;
              }
              return availableGrades.map(g => <option key={g} value={g}>{g}</option>);
            })()}
          </select>
        </div>
      </div>

      {/* Attendance List */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-gray-700 font-medium">
            <Users className="h-5 w-5 text-indigo-600" />
            Students ({attendingStudents.length})
          </div>
          
          {attendingStudents.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500 mr-2">Mark all as:</span>
              <button 
                onClick={() => markAll('Present')}
                className="px-3 py-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-md hover:bg-emerald-100 transition-colors"
              >
                Present
              </button>
              <button 
                onClick={() => markAll('Absent')}
                className="px-3 py-1.5 text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-md hover:bg-rose-100 transition-colors"
              >
                Absent
              </button>
            </div>
          )}
        </div>

        {attendingStudents.length > 0 ? (
          <div className="divide-y divide-gray-100">
            {attendingStudents.map(student => {
              const status = getStudentStatus(student.id);
              
              return (
                <div key={student.id} className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-gray-50/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center text-sm font-bold text-indigo-700">
                      {student.name.charAt(0)}
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">{student.name}</div>
                      <div className="text-xs text-gray-500">{student.parentName} • {student.contactNumber}</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 self-start sm:self-auto">
                    <button
                      onClick={() => handleStatusChange(student.id, 'Present')}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                        status === 'Present' 
                          ? 'bg-emerald-100 text-emerald-800 ring-1 ring-emerald-500' 
                          : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <CheckCircle className={`h-4 w-4 ${status === 'Present' ? 'text-emerald-600' : 'text-gray-400'}`} />
                      Present
                    </button>
                    
                    <button
                      onClick={() => handleStatusChange(student.id, 'Late')}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                        status === 'Late' 
                          ? 'bg-amber-100 text-amber-800 ring-1 ring-amber-500' 
                          : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <Clock className={`h-4 w-4 ${status === 'Late' ? 'text-amber-600' : 'text-gray-400'}`} />
                      Late
                    </button>
                    
                    <button
                      onClick={() => handleStatusChange(student.id, 'Absent')}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                        status === 'Absent' 
                          ? 'bg-rose-100 text-rose-800 ring-1 ring-rose-500' 
                          : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <XCircle className={`h-4 w-4 ${status === 'Absent' ? 'text-rose-600' : 'text-gray-400'}`} />
                      Absent
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <Users className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <h3 className="text-lg font-medium text-gray-900">No students found</h3>
            <p className="text-gray-500 mt-1">
              There are no students in {selectedGrade} enrolled in the selected subject.
            </p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
