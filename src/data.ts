import { Student, Subject, ClassSession, AttendanceRecord, FeeStructure, PaymentRecord } from './types';

export const initialSubjects: Subject[] = [
  { id: 'sub_1', name: 'Mathematics', description: 'Algebra, Geometry, Calculus', color: 'bg-blue-100 text-blue-800 border-blue-200', allowedGrades: ['Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'] },
  { id: 'sub_2', name: 'Physics', description: 'Mechanics, Thermodynamics, Electromagnetism', color: 'bg-purple-100 text-purple-800 border-purple-200', allowedGrades: ['Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'] },
  { id: 'sub_3', name: 'Chemistry', description: 'Organic, Inorganic, Physical', color: 'bg-emerald-100 text-emerald-800 border-emerald-200', allowedGrades: ['Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'] },
  { id: 'sub_4', name: 'Biology', description: 'Botany, Zoology, Human Anatomy', color: 'bg-rose-100 text-rose-800 border-rose-200', allowedGrades: ['Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'] },
  { id: 'sub_5', name: 'English Literature', description: 'Grammar, Comprehension, Poetry', color: 'bg-amber-100 text-amber-800 border-amber-200', allowedGrades: ['Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'] },
  { id: 'sub_6', name: 'Computer Science', description: 'Programming, Data Structures, Web Dev', color: 'bg-slate-100 text-slate-800 border-slate-200', allowedGrades: ['Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'] },
];

export const initialStudents: Student[] = [
  {
    id: 'stu_1',
    name: 'Aarav Patel',
    grade: 'Grade 10',
    enrolledSubjects: ['sub_1', 'sub_2', 'sub_6'],
    joinDate: '2025-06-15',
    parentName: 'Rajesh Patel',
    contactNumber: '+1 (555) 123-4567'
  },
  {
    id: 'stu_2',
    name: 'Priya Sharma',
    grade: 'Grade 12',
    enrolledSubjects: ['sub_1', 'sub_2', 'sub_3'],
    joinDate: '2025-05-20',
    parentName: 'Anita Sharma',
    contactNumber: '+1 (555) 987-6543'
  },
  {
    id: 'stu_3',
    name: 'Ethan Hunt',
    grade: 'Grade 8',
    enrolledSubjects: ['sub_1', 'sub_5'],
    joinDate: '2025-08-01',
    parentName: 'William Hunt',
    contactNumber: '+1 (555) 456-7890'
  },
  {
    id: 'stu_4',
    name: 'Sophia Chen',
    grade: 'Grade 11',
    enrolledSubjects: ['sub_3', 'sub_4', 'sub_5'],
    joinDate: '2025-07-10',
    parentName: 'Wei Chen',
    contactNumber: '+1 (555) 234-5678'
  },
  {
    id: 'stu_5',
    name: 'Marcus Johnson',
    grade: 'Grade 9',
    enrolledSubjects: ['sub_1', 'sub_2'],
    joinDate: '2025-09-05',
    parentName: 'Sarah Johnson',
    contactNumber: '+1 (555) 876-5432'
  }
];

export const initialSchedule: ClassSession[] = [
  { id: 'cls_1', subjectId: 'sub_1', grade: 'Grade 10', dayOfWeek: 'Monday', startTime: '16:00', endTime: '17:30' },
  { id: 'cls_2', subjectId: 'sub_2', grade: 'Grade 10', dayOfWeek: 'Wednesday', startTime: '16:00', endTime: '17:30' },
  { id: 'cls_3', subjectId: 'sub_1', grade: 'Grade 12', dayOfWeek: 'Tuesday', startTime: '17:30', endTime: '19:00' },
  { id: 'cls_4', subjectId: 'sub_3', grade: 'Grade 11', dayOfWeek: 'Thursday', startTime: '16:00', endTime: '17:30' },
  { id: 'cls_5', subjectId: 'sub_5', grade: 'Grade 8', dayOfWeek: 'Friday', startTime: '15:00', endTime: '16:00' },
];

const today = new Date().toISOString().split('T')[0];
export const initialAttendance: AttendanceRecord[] = [
  { id: 'att_1', studentId: 'stu_1', subjectId: 'sub_1', date: today, status: 'Present' },
  { id: 'att_2', studentId: 'stu_2', subjectId: 'sub_1', date: today, status: 'Late' },
];

export const initialFeeStructures: FeeStructure[] = [
  { id: 'fee_1', subjectId: 'sub_1', grade: 'Grade 10', amount: 150, period: 'Monthly' },
  { id: 'fee_2', subjectId: 'sub_2', grade: 'Grade 10', amount: 40, period: 'Hourly' },
  { id: 'fee_3', subjectId: 'sub_1', grade: 'Grade 12', amount: 200, period: 'Monthly' },
];

const currentMonth = new Date().toISOString().slice(0, 7);
export const initialPayments: PaymentRecord[] = [
  { id: 'pay_1', studentId: 'stu_1', subjectId: 'sub_1', month: currentMonth, amountPaid: 150, status: 'Paid' },
  { id: 'pay_2', studentId: 'stu_1', subjectId: 'sub_2', month: currentMonth, amountPaid: 0, status: 'Pending' },
];
