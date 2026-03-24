import React from 'react';
import { Student, Subject } from '../types';
import { Users, BookOpen, TrendingUp, Award } from 'lucide-react';
import { motion } from 'motion/react';

interface DashboardProps {
  students: Student[];
  subjects: Subject[];
}

export function Dashboard({ students, subjects }: DashboardProps) {
  // Calculate some stats
  const totalStudents = students.length;
  const totalSubjects = subjects.length;
  
  // Calculate students per grade
  const gradeDistribution = students.reduce((acc, student) => {
    acc[student.grade] = (acc[student.grade] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Calculate popular subjects
  const subjectPopularity = subjects.map(subject => {
    const enrolledCount = students.filter(s => s.enrolledSubjects.includes(subject.id)).length;
    return { ...subject, enrolledCount };
  }).sort((a, b) => b.enrolledCount - a.enrolledCount).slice(0, 4);

  const stats = [
    { label: 'Total Students', value: totalStudents.toString(), icon: Users, color: 'bg-blue-500' },
    { label: 'Active Subjects', value: totalSubjects.toString(), icon: BookOpen, color: 'bg-indigo-500' },
    { label: 'Avg Subjects/Student', value: (students.reduce((acc, s) => acc + s.enrolledSubjects.length, 0) / (totalStudents || 1)).toFixed(1), icon: TrendingUp, color: 'bg-emerald-500' },
    { label: 'Grades Handled', value: Object.keys(gradeDistribution).length.toString(), icon: Award, color: 'bg-amber-500' },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-6xl mx-auto space-y-6"
    >
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
        <div className="text-sm text-gray-500">
          Last updated: {new Date().toLocaleDateString()}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4">
              <div className={`${stat.color} p-3 rounded-lg text-white`}>
                <Icon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Popular Subjects */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Popular Subjects</h2>
          <div className="space-y-4">
            {subjectPopularity.map(subject => (
              <div key={subject.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${subject.color.split(' ')[0]}`}></div>
                  <span className="font-medium text-gray-700">{subject.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-gray-900">{subject.enrolledCount}</span>
                  <span className="text-xs text-gray-500">students</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Grade Distribution */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Students by Grade</h2>
          <div className="space-y-3">
            {Object.entries(gradeDistribution)
              .sort((a, b) => {
                const gradeA = parseInt(a[0].replace('Grade ', ''));
                const gradeB = parseInt(b[0].replace('Grade ', ''));
                return gradeA - gradeB;
              })
              .map(([grade, count]) => (
              <div key={grade} className="flex items-center gap-4">
                <span className="w-20 text-sm font-medium text-gray-600">{grade}</span>
                <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-indigo-500 rounded-full" 
                    style={{ width: `${(count / totalStudents) * 100}%` }}
                  ></div>
                </div>
                <span className="w-8 text-right text-sm font-semibold text-gray-900">{count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      {/* Recent Students */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Recently Joined Students</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-gray-500 uppercase bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Grade</th>
                <th className="px-4 py-3 font-medium">Join Date</th>
                <th className="px-4 py-3 font-medium">Subjects</th>
              </tr>
            </thead>
            <tbody>
              {students.slice().sort((a, b) => new Date(b.joinDate).getTime() - new Date(a.joinDate).getTime()).slice(0, 5).map(student => (
                <tr key={student.id} className="border-b border-gray-100 last:border-0">
                  <td className="px-4 py-3 font-medium text-gray-900">{student.name}</td>
                  <td className="px-4 py-3 text-gray-600">
                    <span className="inline-flex items-center px-2 py-1 rounded-md bg-gray-100 text-xs font-medium text-gray-600">
                      {student.grade}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{new Date(student.joinDate).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-gray-600">{student.enrolledSubjects.length} subjects</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
