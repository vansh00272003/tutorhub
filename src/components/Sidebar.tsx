import React from 'react';
import { LayoutDashboard, Users, BookOpen, GraduationCap, Calendar, ClipboardCheck, CreditCard } from 'lucide-react';
import { ViewState } from '../types';

interface SidebarProps {
  currentView: ViewState;
  onChangeView: (view: ViewState) => void;
}

export function Sidebar({ currentView, onChangeView }: SidebarProps) {
  const navItems = [
    { id: 'dashboard' as ViewState, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'schedule' as ViewState, label: 'Schedule', icon: Calendar },
    { id: 'attendance' as ViewState, label: 'Attendance', icon: ClipboardCheck },
    { id: 'fees' as ViewState, label: 'Fees', icon: CreditCard },
    { id: 'students' as ViewState, label: 'Students', icon: Users },
    { id: 'subjects' as ViewState, label: 'Subjects', icon: BookOpen },
  ];

  return (
    <aside className="w-64 bg-white border-r border-gray-200 h-screen flex flex-col">
      <div className="h-16 flex items-center px-6 border-b border-gray-200">
        <div className="flex items-center gap-2 text-indigo-600">
          <GraduationCap className="h-8 w-8" />
          <span className="text-xl font-bold tracking-tight">TutorHub</span>
        </div>
      </div>
      
      <nav className="flex-1 px-4 py-6 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => onChangeView(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive 
                  ? 'bg-indigo-50 text-indigo-700' 
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <Icon className={`h-5 w-5 ${isActive ? 'text-indigo-700' : 'text-gray-400'}`} />
              {item.label}
            </button>
          );
        })}
      </nav>
      
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold">
            A
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-medium text-gray-900">Admin User</span>
            <span className="text-xs text-gray-500">admin@tutorhub.com</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
