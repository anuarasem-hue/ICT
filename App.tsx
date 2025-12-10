
import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { LessonList } from './components/LessonList';
import { LessonDetail } from './components/LessonDetail';
import { AssistantModal } from './components/AssistantModal';
import { AuthPage } from './components/AuthPage';
import { CURRICULUM_DATA, getSubjectForGrade } from './constants';
import { LessonTopic, GeneratedLessonPlan } from './types';
import { generateLessonContent } from './services/geminiService';
import { getPlanFromStorage, savePlanToStorage, clearPlanFromStorage } from './services/storage';
import { getCurrentUser, logoutUser } from './services/authService';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentGrade, setCurrentGrade] = useState<number | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<LessonTopic | null>(null);
  const [generatedPlan, setGeneratedPlan] = useState<GeneratedLessonPlan | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);

  // Check auth on mount
  useEffect(() => {
    const user = getCurrentUser();
    if (user) {
        setIsAuthenticated(true);
    }
  }, []);

  // Filter topics based on grade
  const displayedTopics = currentGrade 
    ? CURRICULUM_DATA.filter(t => t.grade === currentGrade)
    : [];

  const handleSelectGrade = (grade: number) => {
    setCurrentGrade(grade);
    setSelectedTopic(null);
    setGeneratedPlan(null);
    setError(null);
  };

  const handleGoHome = () => {
      setCurrentGrade(null);
      setSelectedTopic(null);
      setGeneratedPlan(null);
      setError(null);
  }

  const handleLogout = () => {
      logoutUser();
      setIsAuthenticated(false);
      handleGoHome();
  }

  const loadLessonPlan = async (topic: LessonTopic, forceRefresh = false) => {
    setIsGenerating(true);
    setGeneratedPlan(null);
    setError(null);

    // 1. Check storage first if not forcing refresh
    if (!forceRefresh) {
        const cachedPlan = getPlanFromStorage(topic.id);
        if (cachedPlan) {
            setGeneratedPlan(cachedPlan);
            setIsGenerating(false);
            return;
        }
    }

    // 2. Generate if not found or forced
    const subjectName = getSubjectForGrade(topic.grade);
    
    try {
      // Pass the pre-calculated date if available
      const plan = await generateLessonContent(topic.id, topic.grade, subjectName, topic.title, topic.date);
      setGeneratedPlan(plan);
      savePlanToStorage(topic.id, plan); // Save to storage
    } catch (err: any) {
      if (err.message && err.message.includes('API Key')) {
          setError('Ошибка конфигурации: Отсутствует API ключ.');
      } else {
          setError('Не удалось создать план. Пожалуйста, попробуйте еще раз.');
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSelectTopic = (topic: LessonTopic) => {
    setSelectedTopic(topic);
    loadLessonPlan(topic);
  };

  const handleBack = () => {
    setSelectedTopic(null);
    setGeneratedPlan(null);
  };

  const handleRegenerate = () => {
    if (selectedTopic) {
        clearPlanFromStorage(selectedTopic.id); // Clear old
        loadLessonPlan(selectedTopic, true); // Force new
    }
  };

  // --- AUTH SCREEN ---
  if (!isAuthenticated) {
      return <AuthPage onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  // --- MAIN APP ---
  return (
    <Layout 
        currentGrade={currentGrade} 
        onSelectGrade={handleSelectGrade}
        onOpenAssistant={() => setIsAssistantOpen(true)}
        onGoHome={handleGoHome}
    >
        {/* User Info Bar */}
        <div className="absolute top-4 right-8 z-20 print:hidden flex items-center gap-4">
            <div className="text-right hidden sm:block">
                <div className="text-xs text-slate-400">Пользователь</div>
                <div className="text-sm font-bold text-slate-700">{getCurrentUser()?.name || 'Учитель'}</div>
            </div>
            <button 
                onClick={handleLogout}
                className="bg-white border border-slate-200 text-slate-500 hover:text-red-600 hover:bg-red-50 p-2 rounded-lg transition-colors"
                title="Выйти"
            >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            </button>
        </div>

      {!currentGrade && (
        <div className="flex flex-col items-center justify-center h-[60vh] text-center max-w-2xl mx-auto">
            <div className="bg-indigo-50 p-6 rounded-full mb-6">
                <svg className="text-indigo-600" xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
            </div>
            <h2 className="text-3xl font-bold text-slate-800 mb-4">
                Методическое пособие (Казахстан)
            </h2>
            <p className="text-lg text-slate-600 mb-8 leading-relaxed">
                Электронное пособие с поддержкой формата <strong>КСП (Приказ №130)</strong>.
                Планы создаются один раз и сохраняются на вашем устройстве.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full text-left">
                <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
                    <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center mb-3">
                        <span className="font-bold text-lg">KZ</span>
                    </div>
                    <h3 className="font-bold text-slate-800">Стандарты РК</h3>
                    <p className="text-sm text-slate-500 mt-1">Формат Краткосрочного плана (КСП) с целями обучения.</p>
                </div>
                <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
                    <div className="w-10 h-10 bg-green-100 text-green-600 rounded-lg flex items-center justify-center mb-3">
                         <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
                    </div>
                    <h3 className="font-bold text-slate-800">Готовые планы</h3>
                    <p className="text-sm text-slate-500 mt-1">Планы сохраняются в памяти и открываются мгновенно.</p>
                </div>
                <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
                     <div className="w-10 h-10 bg-purple-100 text-purple-600 rounded-lg flex items-center justify-center mb-3">
                         <span className="font-bold text-lg">AI</span>
                    </div>
                    <h3 className="font-bold text-slate-800">Умный помощник</h3>
                    <p className="text-sm text-slate-500 mt-1">Генерация контента и методическая поддержка в чате.</p>
                </div>
            </div>
        </div>
      )}

      {currentGrade && !selectedTopic && (
        <LessonList topics={displayedTopics} onSelectTopic={handleSelectTopic} />
      )}

      {selectedTopic && (
        <LessonDetail 
            topic={selectedTopic} 
            plan={generatedPlan} 
            isLoading={isGenerating} 
            error={error}
            onBack={handleBack}
            onRegenerate={handleRegenerate}
        />
      )}

      <AssistantModal 
        isOpen={isAssistantOpen} 
        onClose={() => setIsAssistantOpen(false)} 
      />
    </Layout>
  );
};

export default App;
