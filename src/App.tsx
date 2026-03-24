import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { Students } from './components/Students';
import { Subjects } from './components/Subjects';
import { Schedule } from './components/Schedule';
import { Attendance } from './components/Attendance';
import { Fees } from './components/Fees';
import { initialStudents, initialSubjects, initialSchedule, initialAttendance, initialFeeStructures, initialPayments } from './data';
import { Student, Subject, ClassSession, AttendanceRecord, ViewState, FeeStructure, PaymentRecord } from './types';

export default function App() {
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  const [students, setStudents] = useState<Student[]>(initialStudents);
  const [subjects, setSubjects] = useState<Subject[]>(initialSubjects);
  const [schedule, setSchedule] = useState<ClassSession[]>(initialSchedule);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(initialAttendance);
  const [feeStructures, setFeeStructures] = useState<FeeStructure[]>(initialFeeStructures);
  const [payments, setPayments] = useState<PaymentRecord[]>(initialPayments);

  // Student Handlers
  const handleAddStudent = (studentData: Omit<Student, 'id'>) => {
    const newStudent: Student = {
      ...studentData,
      id: `stu_${Date.now()}`
    };
    setStudents([...students, newStudent]);
  };

  const handleUpdateStudent = (updatedStudent: Student) => {
    setStudents(students.map(s => s.id === updatedStudent.id ? updatedStudent : s));
  };

  const handleDeleteStudent = (id: string) => {
    setStudents(students.filter(s => s.id !== id));
  };

  // Subject Handlers
  const handleAddSubject = (subjectData: Omit<Subject, 'id'>) => {
    const newSubject: Subject = {
      ...subjectData,
      id: `sub_${Date.now()}`
    };
    setSubjects([...subjects, newSubject]);
  };

  const handleUpdateSubject = (updatedSubject: Subject) => {
    setSubjects(subjects.map(s => s.id === updatedSubject.id ? updatedSubject : s));
  };

  const handleDeleteSubject = (id: string) => {
    setSubjects(subjects.filter(s => s.id !== id));
    // Also remove this subject from any enrolled students
    setStudents(students.map(s => ({
      ...s,
      enrolledSubjects: s.enrolledSubjects.filter(subId => subId !== id)
    })));
    // Also remove any classes scheduled for this subject
    setSchedule(schedule.filter(s => s.subjectId !== id));
  };

  // Schedule Handlers
  const handleAddClass = (classData: Omit<ClassSession, 'id'>) => {
    const newClass: ClassSession = {
      ...classData,
      id: `cls_${Date.now()}`
    };
    setSchedule([...schedule, newClass]);
  };

  const handleUpdateClass = (updatedClass: ClassSession) => {
    setSchedule(schedule.map(s => s.id === updatedClass.id ? updatedClass : s));
  };

  const handleDeleteClass = (id: string) => {
    setSchedule(schedule.filter(s => s.id !== id));
  };

  // Attendance Handlers
  const handleMarkAttendance = (record: Omit<AttendanceRecord, 'id'>) => {
    setAttendance(prev => {
      const existingIndex = prev.findIndex(
        a => a.studentId === record.studentId && 
             a.subjectId === record.subjectId && 
             a.date === record.date
      );

      if (existingIndex >= 0) {
        const newAttendance = [...prev];
        newAttendance[existingIndex] = { ...newAttendance[existingIndex], status: record.status };
        return newAttendance;
      } else {
        return [...prev, { 
          ...record, 
          id: `att_${Date.now()}_${Math.random().toString(36).substr(2, 9)}` 
        }];
      }
    });
  };

  // Fees Handlers
  const handleAddFeeStructure = (feeData: Omit<FeeStructure, 'id'>) => {
    const newFee: FeeStructure = {
      ...feeData,
      id: `fee_${Date.now()}`
    };
    setFeeStructures([...feeStructures, newFee]);
  };

  const handleUpdateFeeStructure = (updatedFee: FeeStructure) => {
    setFeeStructures(feeStructures.map(f => f.id === updatedFee.id ? updatedFee : f));
  };

  const handleDeleteFeeStructure = (id: string) => {
    setFeeStructures(feeStructures.filter(f => f.id !== id));
  };

  const handleSavePayment = (record: Omit<PaymentRecord, 'id'>) => {
    setPayments(prev => {
      const existingIndex = prev.findIndex(
        p => p.studentId === record.studentId && 
             p.subjectId === record.subjectId && 
             p.month === record.month
      );

      if (existingIndex >= 0) {
        const newPayments = [...prev];
        newPayments[existingIndex] = { ...newPayments[existingIndex], ...record };
        return newPayments;
      } else {
        return [...prev, { 
          ...record, 
          id: `pay_${Date.now()}_${Math.random().toString(36).substr(2, 9)}` 
        }];
      }
    });
  };

  return (
    <div className="flex h-screen bg-gray-50 font-sans">
      <Sidebar currentView={currentView} onChangeView={setCurrentView} />
      
      <main className="flex-1 overflow-y-auto p-8">
        {currentView === 'dashboard' && (
          <Dashboard students={students} subjects={subjects} />
        )}
        {currentView === 'schedule' && (
          <Schedule 
            schedule={schedule}
            subjects={subjects}
            students={students}
            onAddClass={handleAddClass}
            onUpdateClass={handleUpdateClass}
            onDeleteClass={handleDeleteClass}
          />
        )}
        {currentView === 'attendance' && (
          <Attendance 
            students={students}
            subjects={subjects}
            attendanceRecords={attendance}
            onMarkAttendance={handleMarkAttendance}
          />
        )}
        {currentView === 'fees' && (
          <Fees 
            subjects={subjects}
            students={students}
            feeStructures={feeStructures}
            payments={payments}
            onAddFeeStructure={handleAddFeeStructure}
            onUpdateFeeStructure={handleUpdateFeeStructure}
            onDeleteFeeStructure={handleDeleteFeeStructure}
            onSavePayment={handleSavePayment}
          />
        )}
        {currentView === 'students' && (
          <Students 
            students={students} 
            subjects={subjects} 
            onAddStudent={handleAddStudent}
            onUpdateStudent={handleUpdateStudent}
            onDeleteStudent={handleDeleteStudent}
          />
        )}
        {currentView === 'subjects' && (
          <Subjects 
            subjects={subjects} 
            students={students}
            onAddSubject={handleAddSubject}
            onUpdateSubject={handleUpdateSubject}
            onDeleteSubject={handleDeleteSubject}
          />
        )}
      </main>
    </div>
  );
}
