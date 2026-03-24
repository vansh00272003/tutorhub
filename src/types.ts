export type Grade = 
  | 'Grade 1' | 'Grade 2' | 'Grade 3' | 'Grade 4' 
  | 'Grade 5' | 'Grade 6' | 'Grade 7' | 'Grade 8' 
  | 'Grade 9' | 'Grade 10' | 'Grade 11' | 'Grade 12';

export interface Subject {
  id: string;
  name: string;
  description: string;
  color: string;
  allowedGrades?: Grade[];
}

export interface Student {
  id: string;
  name: string;
  grade: Grade;
  enrolledSubjects: string[]; // Subject IDs
  joinDate: string;
  parentName: string;
  contactNumber: string;
}

export type DayOfWeek = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';

export interface ClassSession {
  id: string;
  subjectId: string;
  grade: Grade;
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
}

export type AttendanceStatus = 'Present' | 'Absent' | 'Late';

export interface AttendanceRecord {
  id: string;
  studentId: string;
  subjectId: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
}

export type ViewState = 'dashboard' | 'schedule' | 'attendance' | 'fees' | 'students' | 'subjects';

export type FeePeriod = 'Hourly' | 'Weekly' | 'Monthly';

export interface FeeStructure {
  id: string;
  subjectId: string;
  grade: Grade;
  amount: number;
  period: FeePeriod;
}

export type PaymentStatus = 'Paid' | 'Pending' | 'Overdue';

export interface PaymentRecord {
  id: string;
  studentId: string;
  subjectId: string;
  month: string; // YYYY-MM
  amountPaid: number;
  status: PaymentStatus;
}
