import React, { useState } from 'react';
import { Subject, Student, Grade, FeeStructure, PaymentRecord, FeePeriod, PaymentStatus } from '../types';
import { motion } from 'motion/react';
import { Plus, Edit2, Trash2, X, DollarSign, Receipt, CheckCircle, AlertCircle, Clock } from 'lucide-react';
import { ConfirmModal } from './ConfirmModal';

interface FeesProps {
  subjects: Subject[];
  students: Student[];
  feeStructures: FeeStructure[];
  payments: PaymentRecord[];
  onAddFeeStructure: (fee: Omit<FeeStructure, 'id'>) => void;
  onUpdateFeeStructure: (fee: FeeStructure) => void;
  onDeleteFeeStructure: (id: string) => void;
  onSavePayment: (payment: Omit<PaymentRecord, 'id'>) => void;
}

const PERIODS: FeePeriod[] = ['Hourly', 'Weekly', 'Monthly'];
const STATUSES: PaymentStatus[] = ['Paid', 'Pending', 'Overdue'];

export function Fees({ subjects, students, feeStructures, payments, onAddFeeStructure, onUpdateFeeStructure, onDeleteFeeStructure, onSavePayment }: FeesProps) {
  const [activeTab, setActiveTab] = useState<'structures' | 'tracking'>('structures');

  // Fee Structure State
  const [isStructureModalOpen, setIsStructureModalOpen] = useState(false);
  const [editingStructure, setEditingStructure] = useState<FeeStructure | null>(null);
  const [structureToDelete, setStructureToDelete] = useState<string | null>(null);
  const [structureFormData, setStructureFormData] = useState<Omit<FeeStructure, 'id'>>({
    subjectId: subjects[0]?.id || '',
    grade: subjects[0]?.allowedGrades?.[0] || 'Grade 10',
    amount: 0,
    period: 'Monthly'
  });

  // Payment Tracking State
  const [trackingMonth, setTrackingMonth] = useState<string>(new Date().toISOString().slice(0, 7)); // YYYY-MM
  const [trackingSubject, setTrackingSubject] = useState<string>('all');
  const [trackingGrade, setTrackingGrade] = useState<Grade | 'all'>('all');

  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentFormData, setPaymentFormData] = useState<Omit<PaymentRecord, 'id'>>({
    studentId: '',
    subjectId: '',
    month: '',
    amountPaid: 0,
    status: 'Pending'
  });
  const [paymentStudentName, setPaymentStudentName] = useState('');

  // --- Handlers for Fee Structures ---
  const handleOpenStructureModal = (structure?: FeeStructure) => {
    if (structure) {
      setEditingStructure(structure);
      setStructureFormData({
        subjectId: structure.subjectId,
        grade: structure.grade,
        amount: structure.amount,
        period: structure.period
      });
    } else {
      setEditingStructure(null);
      const defaultSubject = subjects[0];
      const defaultGrade = defaultSubject?.allowedGrades?.[0] || 'Grade 10';
      setStructureFormData({
        subjectId: defaultSubject?.id || '',
        grade: defaultGrade,
        amount: 0,
        period: 'Monthly'
      });
    }
    setIsStructureModalOpen(true);
  };

  const handleSaveStructure = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingStructure) {
      onUpdateFeeStructure({ ...structureFormData, id: editingStructure.id });
    } else {
      onAddFeeStructure(structureFormData);
    }
    setIsStructureModalOpen(false);
  };

  // --- Handlers for Payment Tracking ---
  const handleOpenPaymentModal = (student: Student, subjectId: string, existingPayment?: PaymentRecord) => {
    setPaymentStudentName(student.name);
    setPaymentFormData({
      studentId: student.id,
      subjectId: subjectId,
      month: trackingMonth,
      amountPaid: existingPayment ? existingPayment.amountPaid : 0,
      status: existingPayment ? existingPayment.status : 'Pending'
    });
    setIsPaymentModalOpen(true);
  };

  const handleSavePayment = (e: React.FormEvent) => {
    e.preventDefault();
    onSavePayment(paymentFormData);
    setIsPaymentModalOpen(false);
  };

  const quickMarkPaid = (studentId: string, subjectId: string, amount: number) => {
    onSavePayment({
      studentId,
      subjectId: subjectId,
      month: trackingMonth,
      amountPaid: amount,
      status: 'Paid'
    });
  };

  // Filtered data for tracking
  const trackingRows: { student: Student, subjectId: string, grade: Grade }[] = [];
  
  students.forEach(student => {
    if (trackingGrade !== 'all' && student.grade !== trackingGrade) return;
    
    student.enrolledSubjects.forEach(subjectId => {
      if (trackingSubject !== 'all' && subjectId !== trackingSubject) return;
      
      trackingRows.push({
        student,
        subjectId,
        grade: student.grade
      });
    });
  });

  const currentFeeStructure = trackingSubject !== 'all' && trackingGrade !== 'all'
    ? feeStructures.find(f => f.subjectId === trackingSubject && f.grade === trackingGrade)
    : null;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-6xl mx-auto space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Fee Management</h1>
        
        <div className="flex bg-gray-200 p-1 rounded-lg">
          <button
            onClick={() => setActiveTab('structures')}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
              activeTab === 'structures' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Fee Structures
          </button>
          <button
            onClick={() => setActiveTab('tracking')}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
              activeTab === 'tracking' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Payment Tracking
          </button>
        </div>
      </div>

      {/* --- FEE STRUCTURES TAB --- */}
      {activeTab === 'structures' && (
        <div className="space-y-6">
          <div className="flex justify-end">
            <button 
              onClick={() => handleOpenStructureModal()}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
            >
              <Plus className="h-4 w-4" />
              Add Fee Structure
            </button>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-gray-500 uppercase bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 font-medium">Subject</th>
                    <th className="px-6 py-4 font-medium">Grade</th>
                    <th className="px-6 py-4 font-medium">Amount</th>
                    <th className="px-6 py-4 font-medium">Period</th>
                    <th className="px-6 py-4 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {feeStructures.length > 0 ? (
                    feeStructures.map(structure => {
                      const subject = subjects.find(s => s.id === structure.subjectId);
                      return (
                        <tr key={structure.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <div className={`w-3 h-3 rounded-full ${subject?.color.split(' ')[0] || 'bg-gray-200'}`}></div>
                              <span className="font-medium text-gray-900">{subject?.name || 'Unknown Subject'}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700 text-xs font-medium border border-indigo-100">
                              {structure.grade}
                            </span>
                          </td>
                          <td className="px-6 py-4 font-semibold text-gray-900">
                            ${structure.amount.toFixed(2)}
                          </td>
                          <td className="px-6 py-4 text-gray-600">
                            {structure.period}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button 
                                onClick={() => handleOpenStructureModal(structure)}
                                className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded transition-colors"
                                title="Edit"
                              >
                                <Edit2 className="h-4 w-4" />
                              </button>
                              <button 
                                onClick={() => setStructureToDelete(structure.id)}
                                className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                                title="Delete"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                        No fee structures defined yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* --- PAYMENT TRACKING TAB --- */}
      {activeTab === 'tracking' && (
        <div className="space-y-6">
          {/* Filters */}
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Month</label>
              <input 
                type="month" 
                value={trackingMonth}
                onChange={(e) => setTrackingMonth(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-sm"
              />
            </div>
            
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Subject</label>
              <select 
                value={trackingSubject}
                onChange={(e) => {
                  const newSubjectId = e.target.value;
                  setTrackingSubject(newSubjectId);
                  if (newSubjectId === 'all') {
                    setTrackingGrade('all');
                  } else {
                    const newAvailableGrades = subjects.find(s => s.id === newSubjectId)?.allowedGrades || [];
                    if (trackingGrade !== 'all' && !newAvailableGrades.includes(trackingGrade as Grade) && newAvailableGrades.length > 0) {
                      setTrackingGrade(newAvailableGrades[0]);
                    }
                  }
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-sm bg-white"
              >
                <option value="all">All Subjects</option>
                {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Grade</label>
              <select 
                value={trackingGrade}
                onChange={(e) => setTrackingGrade(e.target.value as Grade | 'all')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-sm bg-white"
              >
                {(() => {
                  if (trackingSubject === 'all') {
                    return <option value="all">All Grades</option>;
                  }
                  const selectedSubjectObj = subjects.find(s => s.id === trackingSubject);
                  const availableGrades = selectedSubjectObj?.allowedGrades || [];
                  if (availableGrades.length === 0) {
                    return <option value="" disabled>No grades assigned to this subject</option>;
                  }
                  return [
                    <option key="all" value="all">All Grades</option>,
                    ...availableGrades.map(g => <option key={g} value={g}>{g}</option>)
                  ];
                })()}
              </select>
            </div>
          </div>

          {trackingSubject !== 'all' && trackingGrade !== 'all' && !currentFeeStructure && (
            <div className="bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-lg flex items-start gap-3">
              <AlertCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-sm">No Fee Structure Defined</p>
                <p className="text-xs mt-1">There is no fee structure defined for this subject and grade combination. You can still record payments, but no expected rate will be shown.</p>
              </div>
            </div>
          )}

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-gray-500 uppercase bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 font-medium">Student</th>
                    <th className="px-6 py-4 font-medium">Expected Rate</th>
                    <th className="px-6 py-4 font-medium">Amount Paid</th>
                    <th className="px-6 py-4 font-medium">Status</th>
                    <th className="px-6 py-4 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {trackingRows.length > 0 ? (
                    trackingRows.map(({ student, subjectId, grade }) => {
                      const paymentRecord = payments.find(
                        p => p.studentId === student.id && p.subjectId === subjectId && p.month === trackingMonth
                      );
                      const status = paymentRecord?.status || 'Pending';
                      const amountPaid = paymentRecord?.amountPaid || 0;
                      const rowFeeStructure = feeStructures.find(f => f.subjectId === subjectId && f.grade === grade);
                      const expectedAmount = rowFeeStructure?.amount || 0;
                      const subject = subjects.find(s => s.id === subjectId);

                      return (
                        <tr key={`${student.id}-${subjectId}`} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4">
                            <div className="font-medium text-gray-900">{student.name}</div>
                            <div className="text-xs text-gray-500 mt-0.5">
                              {student.parentName} • {grade} • {subject?.name || 'Unknown'}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-gray-600">
                            {rowFeeStructure ? (
                              <span>${rowFeeStructure.amount} <span className="text-xs text-gray-400">/ {rowFeeStructure.period}</span></span>
                            ) : (
                              <span className="text-gray-400 italic">Not set</span>
                            )}
                          </td>
                          <td className="px-6 py-4 font-semibold text-gray-900">
                            ${amountPaid.toFixed(2)}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border ${
                              status === 'Paid' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                              status === 'Overdue' ? 'bg-rose-50 text-rose-700 border-rose-200' :
                              'bg-amber-50 text-amber-700 border-amber-200'
                            }`}>
                              {status === 'Paid' && <CheckCircle className="h-3 w-3" />}
                              {status === 'Overdue' && <AlertCircle className="h-3 w-3" />}
                              {status === 'Pending' && <Clock className="h-3 w-3" />}
                              {status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              {status !== 'Paid' && rowFeeStructure && (
                                <button 
                                  onClick={() => quickMarkPaid(student.id, subjectId, rowFeeStructure.amount)}
                                  className="px-3 py-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-md hover:bg-emerald-100 transition-colors"
                                >
                                  Mark Paid
                                </button>
                              )}
                              <button 
                                onClick={() => handleOpenPaymentModal(student, subjectId, paymentRecord)}
                                className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded transition-colors"
                                title="Edit Payment Record"
                              >
                                <Edit2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                        No students found for the selected criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* --- STRUCTURE MODAL --- */}
      {isStructureModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden flex flex-col"
          >
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-gray-50/50">
              <h2 className="text-lg font-bold text-gray-900">
                {editingStructure ? 'Edit Fee Structure' : 'Add Fee Structure'}
              </h2>
              <button 
                onClick={() => setIsStructureModalOpen(false)}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="p-6">
              <form id="structure-form" onSubmit={handleSaveStructure} className="space-y-5">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-gray-700">Subject</label>
                  <select 
                    required
                    value={structureFormData.subjectId}
                    onChange={e => {
                      const newSubjectId = e.target.value;
                      const newSubject = subjects.find(s => s.id === newSubjectId);
                      const newAvailableGrades = newSubject?.allowedGrades || [];
                      setStructureFormData({
                        ...structureFormData, 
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
                    value={structureFormData.grade}
                    onChange={e => setStructureFormData({...structureFormData, grade: e.target.value as Grade})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm bg-white"
                  >
                    {(() => {
                      const selectedSubjectObj = subjects.find(s => s.id === structureFormData.subjectId);
                      const availableGrades = selectedSubjectObj?.allowedGrades || [];
                      if (availableGrades.length === 0) {
                        return <option value="" disabled>No grades assigned to this subject</option>;
                      }
                      return availableGrades.map(g => <option key={g} value={g}>{g}</option>);
                    })()}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-gray-700">Amount ($)</label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input 
                        type="number" 
                        min="0"
                        step="0.01"
                        required
                        value={structureFormData.amount}
                        onChange={e => setStructureFormData({...structureFormData, amount: parseFloat(e.target.value) || 0})}
                        className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-gray-700">Period</label>
                    <select 
                      required
                      value={structureFormData.period}
                      onChange={e => setStructureFormData({...structureFormData, period: e.target.value as FeePeriod})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm bg-white"
                    >
                      {PERIODS.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </div>
                </div>
              </form>
            </div>
            
            <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex justify-end gap-3">
              <button 
                type="button"
                onClick={() => setIsStructureModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button 
                type="submit"
                form="structure-form"
                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
              >
                {editingStructure ? 'Save Changes' : 'Add Structure'}
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* --- PAYMENT MODAL --- */}
      {isPaymentModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden flex flex-col"
          >
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-gray-50/50">
              <h2 className="text-lg font-bold text-gray-900">
                Record Payment
              </h2>
              <button 
                onClick={() => setIsPaymentModalOpen(false)}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="p-6">
              <div className="mb-6 bg-indigo-50 border border-indigo-100 rounded-lg p-4">
                <p className="text-sm text-indigo-900">
                  <span className="font-semibold">Student:</span> {paymentStudentName}
                </p>
                <p className="text-sm text-indigo-900 mt-1">
                  <span className="font-semibold">Month:</span> {trackingMonth}
                </p>
              </div>

              <form id="payment-form" onSubmit={handleSavePayment} className="space-y-5">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-gray-700">Amount Paid ($)</label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input 
                      type="number" 
                      min="0"
                      step="0.01"
                      required
                      value={paymentFormData.amountPaid}
                      onChange={e => setPaymentFormData({...paymentFormData, amountPaid: parseFloat(e.target.value) || 0})}
                      className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-gray-700">Status</label>
                  <select 
                    required
                    value={paymentFormData.status}
                    onChange={e => setPaymentFormData({...paymentFormData, status: e.target.value as PaymentStatus})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm bg-white"
                  >
                    {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </form>
            </div>
            
            <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex justify-end gap-3">
              <button 
                type="button"
                onClick={() => setIsPaymentModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button 
                type="submit"
                form="payment-form"
                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Save Payment
              </button>
            </div>
          </motion.div>
        </div>
      )}

      <ConfirmModal 
        isOpen={!!structureToDelete}
        title="Delete Fee Structure"
        message="Are you sure you want to delete this fee structure? This action cannot be undone."
        confirmText="Delete"
        onConfirm={() => {
          if (structureToDelete) {
            onDeleteFeeStructure(structureToDelete);
            setStructureToDelete(null);
          }
        }}
        onCancel={() => setStructureToDelete(null)}
      />
    </motion.div>
  );
}
