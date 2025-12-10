import React, { useState } from 'react';
import { getSubjectForGrade } from '../constants';

interface LayoutProps {
  currentGrade: number | null;
  onSelectGrade: (grade: number) => void;
  children: React.ReactNode;
  onOpenAssistant: () => void;
  onGoHome: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ currentGrade, onSelectGrade, children, onOpenAssistant, onGoHome }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  // Group grades for sidebar
  const primaryGrades = [1, 2, 3, 4];
  const middleGrades = [5, 6, 7, 8, 9];
  const highGrades = [10, 11];
  const examGrades = [12, 13]; // 12: Итоговая, 13: ЕНТ

  const getHeaderTitle = () => {
    if (!currentGrade) return 'Добро пожаловать в Информатику';
    
    if (currentGrade === 12) return 'Итоговая аттестация';
    if (currentGrade === 13) return 'Подготовка к ЕНТ';
    
    return `${currentGrade} Класс - ${getSubjectForGrade(currentGrade)}`;
  };

  const getHeaderSubtitle = () => {
      if (!currentGrade) return 'Выберите класс в меню слева, чтобы начать работу.';
      if (currentGrade === 12 || currentGrade === 13) return 'Материалы для подготовки к экзаменам';
      return 'Выберите тему урока для просмотра плана.';
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 print:h-auto print:overflow-visible">
      {/* Sidebar */}
      <aside 
        className={`${
          isSidebarOpen ? 'w-64' : 'w-20'
        } bg-white border-r border-slate-200 flex flex-col transition-all duration-300 shadow-sm z-20 print:hidden`}
      >
        <div className="p-4 flex items-center justify-between border-b border-slate-100 h-16 shrink-0">
          <a 
            href="#"
            onClick={(e) => { e.preventDefault(); onGoHome(); }} 
            className="cursor-pointer flex items-center gap-2 text-indigo-600 font-bold text-xl hover:opacity-80 transition-opacity"
            title="На главную"
          >
            {isSidebarOpen ? (
                 <>
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
                    <span>Информатика</span>
                 </>
              ) : (
                 <div className="w-full flex justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
                 </div>
              )}
          </a>
          <button onClick={toggleSidebar} className="text-slate-400 hover:text-slate-600">
            {isSidebarOpen ? (
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
            ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
            )}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4 scrollbar-thin scrollbar-thumb-slate-200">
          <GradeGroup 
            title="Начальное образование" 
            subtitle="Цифровая грамотность"
            grades={primaryGrades} 
            currentGrade={currentGrade} 
            isOpen={isSidebarOpen} 
            onSelect={onSelectGrade}
            icon={<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>}
          />
          <GradeGroup 
            title="Основное среднее образование" 
            subtitle="Информатика"
            grades={middleGrades} 
            currentGrade={currentGrade} 
            isOpen={isSidebarOpen} 
            onSelect={onSelectGrade}
            icon={<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>}
          />
          <GradeGroup 
            title="Общее среднее образование" 
            subtitle="Информатика"
            grades={highGrades} 
            currentGrade={currentGrade} 
            isOpen={isSidebarOpen} 
            onSelect={onSelectGrade}
            icon={<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>}
          />
           <GradeGroup 
            title="Подготовка к экзаменам" 
            subtitle="Итоговая и ЕНТ"
            grades={examGrades} 
            currentGrade={currentGrade} 
            isOpen={isSidebarOpen} 
            onSelect={onSelectGrade}
            icon={<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 10v6M2 10v6"/><path d="M12 2a7 7 0 0 1 7 7v9a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V9a7 7 0 0 1 7-7z"/></svg>}
          />
        </div>

        <div className="p-4 border-t border-slate-100 shrink-0">
            <button 
                onClick={onOpenAssistant}
                className={`flex items-center gap-3 w-full p-2 rounded-md bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition-colors ${!isSidebarOpen && 'justify-center'}`}
            >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
                {isSidebarOpen && <span className="font-medium text-sm">Методист (AI)</span>}
            </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto relative print:overflow-visible print:h-auto print:block">
        <header className="bg-white border-b border-slate-200 px-8 py-4 sticky top-0 z-10 print:hidden">
           <h1 className="text-2xl font-bold text-slate-800">
             {getHeaderTitle()}
           </h1>
           <p className="text-slate-500 text-sm mt-1">
             {getHeaderSubtitle()}
           </p>
        </header>
        <div className="p-8 print:p-0">
            {children}
        </div>
      </main>
    </div>
  );
};

interface GradeGroupProps {
  title: string;
  subtitle: string;
  grades: number[];
  currentGrade: number | null;
  isOpen: boolean;
  onSelect: (g: number) => void;
  icon: React.ReactNode;
}

const GradeGroup: React.FC<GradeGroupProps> = ({ title, subtitle, grades, currentGrade, isOpen, onSelect, icon }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  
  // Force content visible if sidebar is closed (minimized mode), otherwise respect collapse state
  const showContent = !isOpen || !isCollapsed;
  const isActiveGroup = currentGrade !== null && grades.includes(currentGrade);

  const getLabel = (grade: number) => {
      if (grade === 12) return "Итоговая аттестация";
      if (grade === 13) return "Подготовка к ЕНТ";
      return `${grade} Класс`;
  }

  return (
    <div className="mb-2">
      {isOpen && (
        <button 
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="w-full px-4 py-2 mb-1 flex items-center justify-between hover:bg-slate-100/50 transition-colors cursor-pointer select-none group"
        >
            <div className="text-left overflow-hidden">
                <h3 className={`text-xs font-bold uppercase tracking-wider truncate transition-colors ${isActiveGroup ? 'text-indigo-600' : 'text-slate-500 group-hover:text-slate-700'}`}>{title}</h3>
                <p className="text-[10px] text-slate-400 truncate">{subtitle}</p>
            </div>
            <div className={`text-slate-400 transition-transform duration-200 ${isCollapsed ? '-rotate-90' : 'rotate-0'}`}>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
            </div>
        </button>
      )}
      
      <div className={`
        flex flex-col gap-1 px-2 transition-all duration-300 ease-in-out overflow-hidden
        ${showContent ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}
      `}>
        {grades.map(grade => (
          <button
            key={grade}
            onClick={() => onSelect(grade)}
            className={`
              flex items-center gap-3 p-2 rounded-lg text-sm transition-all
              ${currentGrade === grade 
                ? 'bg-indigo-600 text-white shadow-md' 
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}
              ${!isOpen && 'justify-center'}
            `}
            title={getLabel(grade)}
          >
            <span className={`${currentGrade === grade ? 'text-indigo-200' : 'text-slate-400'}`}>
                {icon}
            </span>
            {isOpen && <span className="font-medium truncate">{getLabel(grade)}</span>}
          </button>
        ))}
      </div>
      {isOpen && <div className="h-2"></div>}
    </div>
  );
};