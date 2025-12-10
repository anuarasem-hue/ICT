

import React, { useState, useEffect } from 'react';
import { GeneratedLessonPlan, LessonTopic } from '../types';

interface LessonDetailProps {
  topic: LessonTopic;
  plan: GeneratedLessonPlan | null;
  isLoading: boolean;
  error: string | null;
  onBack: () => void;
  onRegenerate: () => void;
}

const TEACHER_NAME = "Доскалиев Ануар Алиханович";
const SCHOOL_NAME = 'КГУ "Камыстинская общеобразовательная школа №1" отдела образования Камыстинского района Управления образования акимата Костанайской области';

export const LessonDetail: React.FC<LessonDetailProps> = ({ topic, plan, isLoading, error, onBack, onRegenerate }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [revealedAnswers, setRevealedAnswers] = useState<Set<number>>(new Set());
  const [timeLeft, setTimeLeft] = useState(20);
  
  // --- TEST STATE ---
  const [testState, setTestState] = useState<'intro' | 'active' | 'finished'>('intro');
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, number[]>>({});

  // Timer Effect
  useEffect(() => {
    if (isLoading) {
      // Set initial duration based on complexity
      let duration = 20; // Default for KSP
      if (topic.grade === 14) duration = 45; // Tests take longer
      else if (topic.grade >= 12) duration = 25; // Exam prep

      setTimeLeft(duration);

      const interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) return 1;
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [isLoading, topic.grade]);

  const handleDownloadWord = () => {
    const content = document.getElementById('lesson-content');
    if (!content) return;
    
    // Create a clone to manipulate for export
    const clone = content.cloneNode(true) as HTMLElement;
    
    // Remove items we don't want in the Word doc (slide controls, buttons hidden in print, etc)
    const ignored = clone.querySelectorAll('.print\\:hidden, button');
    ignored.forEach(el => el.remove());

    // Fix tables for Word
    const tables = clone.querySelectorAll('table');
    tables.forEach(table => {
        table.setAttribute('border', '1');
        table.style.borderCollapse = 'collapse';
        table.style.width = '100%';
    });

    const html = `
        <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
        <head><meta charset='utf-8'><title>${topic.title}</title>
        <style>
            body { font-family: 'Times New Roman', serif; color: #000; font-size: 12pt; }
            h1 { font-size: 20px; font-weight: bold; margin-bottom: 10px; text-align: center; }
            h2 { font-size: 18px; font-weight: bold; margin-top: 20px; margin-bottom: 10px; }
            h3 { font-size: 14px; font-weight: bold; margin-top: 15px; margin-bottom: 5px; text-transform: uppercase; }
            p, li { font-size: 12pt; line-height: 1.2; }
            table { border-collapse: collapse; width: 100%; margin-top: 10px; margin-bottom: 10px; }
            td, th { border: 1px solid #000; padding: 5px; vertical-align: top; font-size: 11pt; }
            th { background-color: #f0f0f0; font-weight: bold; }
            ul { list-style-type: disc; margin-left: 20px; }
            .bg-slate-50, .bg-indigo-50 { background-color: #fff; padding: 5px; border: 1px solid #ddd; }
        </style>
        </head><body>${clone.innerHTML}</body></html>
    `;
    
    const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${topic.title.replace(/[^a-zа-яё0-9]/gi, '_') || 'lesson'}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadPDF = () => {
      // Trigger browser print, user selects "Save as PDF"
      // This is the most reliable way in modern web apps without backend or heavy libraries
      window.print();
  }

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] text-center p-8 animate-fade-in">
        <div className="relative mb-8">
            {/* Spinning ring */}
            <div className="w-24 h-24 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
            
            {/* Countdown text in center */}
            <div className="absolute inset-0 flex items-center justify-center flex-col">
                <span className="text-2xl font-bold text-indigo-700">{timeLeft}</span>
                <span className="text-[10px] text-indigo-400 uppercase font-bold tracking-wider">сек</span>
            </div>
        </div>
        
        <h3 className="text-xl font-bold text-slate-800 mb-2">
            {timeLeft > 1 ? 'Генерация материалов...' : 'Почти готово...'}
        </h3>
        
        <p className="text-slate-500 max-w-md mx-auto leading-relaxed">
           {topic.grade === 14 ? 'Составляем 50 уникальных вопросов по программе 1-11 классов. Это может занять чуть больше времени.' : 
            topic.grade >= 12 ? 'Подготавливаем методические рекомендации и практические задания.' : 
            'Искусственный интеллект составляет подробный план урока (КСП) согласно 130 приказу и генерирует презентацию.'}
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
        <div className="bg-red-50 p-4 rounded-full mb-4">
            <svg className="text-red-500" xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        </div>
        <h3 className="text-lg font-bold text-slate-800 mb-2">Ошибка загрузки</h3>
        <p className="text-slate-600 max-w-md mb-6">{error}</p>
        <div className="flex gap-4">
            <button onClick={onBack} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Назад</button>
            <button onClick={onRegenerate} className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">Повторить</button>
        </div>
      </div>
    );
  }

  if (!plan) return null;

  const displayDate = topic.date || plan.date || "________________________";
  const isExamMode = plan.isExamContent;
  const isTestMode = plan.isTestContent;

  // --- HANDLERS FOR PRESENTATION ---
  const nextSlide = () => {
    if (plan.slides && currentSlide < plan.slides.length - 1) {
      setCurrentSlide(prev => prev + 1);
    }
  };
  const prevSlide = () => {
    if (currentSlide > 0) setCurrentSlide(prev => prev - 1);
  };

  // --- HANDLERS FOR EXAM TASKS ---
  const toggleAnswer = (index: number) => {
    const newSet = new Set(revealedAnswers);
    if (newSet.has(index)) newSet.delete(index); else newSet.add(index);
    setRevealedAnswers(newSet);
  };

  // --- HANDLERS FOR TESTING (QUIZ) ---
  const handleTestOptionClick = (questionId: number, optionIdx: number, type: 'single' | 'multiple') => {
    setUserAnswers(prev => {
        const current = prev[questionId] || [];
        if (type === 'single') {
            return { ...prev, [questionId]: [optionIdx] };
        } else {
            // Multiple choice toggle
            if (current.includes(optionIdx)) {
                return { ...prev, [questionId]: current.filter(i => i !== optionIdx) };
            } else {
                return { ...prev, [questionId]: [...current, optionIdx] };
            }
        }
    });
  };

  const calculateScore = () => {
    if (!plan.testContent) return 0;
    let score = 0;
    plan.testContent.questions.forEach(q => {
        const userAns = userAnswers[q.id]?.sort().toString();
        const correctAns = q.correctAnswers.sort().toString();
        if (userAns === correctAns) score++;
    });
    return score;
  };

  // RENDER TEST MODE
  if (isTestMode && plan.testContent) {
    const questions = plan.testContent.questions;
    const currentQ = questions[currentQuestionIdx];

    return (
        <div className="max-w-5xl mx-auto pb-12">
            <div className="flex justify-between items-center mb-6">
                <button onClick={onBack} className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
                    Назад к меню
                </button>
                {testState === 'active' && (
                     <div className="text-sm font-bold text-slate-500">Вопрос {currentQuestionIdx + 1} из {questions.length}</div>
                )}
            </div>

            <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden min-h-[600px] flex flex-col">
                {/* 1. INTRO SCREEN */}
                {testState === 'intro' && (
                    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-gradient-to-b from-indigo-50 to-white">
                        <div className="w-20 h-20 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center mb-6 shadow-sm">
                            <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
                        </div>
                        <h1 className="text-3xl font-bold text-slate-900 mb-2">{plan.testContent.title}</h1>
                        <p className="text-slate-600 mb-8 max-w-lg">
                            Вам предстоит ответить на 50 вопросов. 
                            <br/>Первые 30 вопросов - с одним вариантом ответа.
                            <br/>Следующие 20 вопросов - с несколькими вариантами.
                        </p>
                        <button 
                            onClick={() => setTestState('active')}
                            className="px-8 py-3 bg-indigo-600 text-white text-lg font-bold rounded-xl hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all transform hover:scale-105"
                        >
                            Начать тестирование
                        </button>
                    </div>
                )}

                {/* 2. ACTIVE TEST SCREEN */}
                {testState === 'active' && (
                    <div className="flex flex-col h-full">
                        <div className="flex-1 p-8 md:p-12 overflow-y-auto">
                            <div className="mb-2">
                                <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${currentQ.type === 'single' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                                    {currentQ.type === 'single' ? 'Один ответ' : 'Несколько ответов'}
                                </span>
                                {currentQ.topic && <span className="ml-2 text-xs text-slate-400 font-medium">Тема: {currentQ.topic}</span>}
                            </div>
                            
                            <h2 className="text-2xl font-bold text-slate-900 mb-8 leading-snug">{currentQ.text}</h2>

                            <div className="space-y-3">
                                {currentQ.options.map((option, idx) => {
                                    const isSelected = userAnswers[currentQ.id]?.includes(idx);
                                    return (
                                        <div 
                                            key={idx}
                                            onClick={() => handleTestOptionClick(currentQ.id, idx, currentQ.type)}
                                            className={`
                                                flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all
                                                ${isSelected 
                                                    ? 'border-indigo-600 bg-indigo-50 shadow-md' 
                                                    : 'border-slate-100 bg-slate-50 hover:bg-slate-100 hover:border-slate-300'}
                                            `}
                                        >
                                            <div className={`
                                                w-6 h-6 flex items-center justify-center border-2 rounded-full shrink-0 transition-colors
                                                ${isSelected ? 'border-indigo-600 bg-indigo-600' : 'border-slate-300 bg-white'}
                                            `}>
                                                {isSelected && <svg className="text-white w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>}
                                            </div>
                                            <span className={`text-lg ${isSelected ? 'text-indigo-900 font-medium' : 'text-slate-700'}`}>{option}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Navigation Footer */}
                        <div className="bg-white border-t border-slate-200 p-6 flex justify-between items-center">
                            <button 
                                onClick={() => setCurrentQuestionIdx(prev => Math.max(0, prev - 1))}
                                disabled={currentQuestionIdx === 0}
                                className="px-6 py-2 text-slate-600 font-medium hover:bg-slate-100 rounded-lg disabled:opacity-50"
                            >
                                Предыдущий
                            </button>
                            
                            {/* Question Map Mini */}
                            <div className="hidden md:flex gap-1">
                                {questions.map((_, i) => (
                                    <div 
                                        key={i} 
                                        className={`w-2 h-2 rounded-full ${i === currentQuestionIdx ? 'bg-indigo-600' : userAnswers[questions[i].id] ? 'bg-indigo-200' : 'bg-slate-200'}`}
                                    />
                                ))}
                            </div>

                            {currentQuestionIdx < questions.length - 1 ? (
                                <button 
                                    onClick={() => setCurrentQuestionIdx(prev => prev + 1)}
                                    className="px-6 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700"
                                >
                                    Следующий
                                </button>
                            ) : (
                                <button 
                                    onClick={() => setTestState('finished')}
                                    className="px-6 py-2 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 shadow-lg shadow-green-200"
                                >
                                    Завершить тест
                                </button>
                            )}
                        </div>
                    </div>
                )}

                {/* 3. RESULTS SCREEN */}
                {testState === 'finished' && (
                    <div className="flex flex-col h-full bg-slate-50 overflow-y-auto">
                         <div className="bg-white p-8 border-b border-slate-200 text-center">
                             <h2 className="text-2xl font-bold text-slate-800 mb-2">Результаты тестирования</h2>
                             <div className="text-6xl font-black text-indigo-600 mb-2">{calculateScore()} <span className="text-2xl text-slate-400 font-normal">/ {questions.length}</span></div>
                             <p className="text-slate-500">Ваш результат: {Math.round((calculateScore() / questions.length) * 100)}%</p>
                             <button onClick={() => { setTestState('intro'); setUserAnswers({}); setCurrentQuestionIdx(0); }} className="mt-6 text-indigo-600 hover:underline">Пройти заново</button>
                         </div>
                         
                         <div className="p-8 max-w-4xl mx-auto w-full space-y-6">
                            {questions.map((q, idx) => {
                                const userAns = userAnswers[q.id]?.sort().toString();
                                const correctAns = q.correctAnswers.sort().toString();
                                const isCorrect = userAns === correctAns;

                                return (
                                    <div key={q.id} className={`bg-white rounded-xl border-l-4 p-6 shadow-sm ${isCorrect ? 'border-l-green-500' : 'border-l-red-500'}`}>
                                        <div className="flex justify-between items-start mb-2">
                                            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Вопрос {idx + 1}</div>
                                            {isCorrect 
                                                ? <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-bold">Верно</span>
                                                : <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs font-bold">Ошибка</span>
                                            }
                                        </div>
                                        <h3 className="font-bold text-slate-800 mb-4">{q.text}</h3>
                                        
                                        <div className="space-y-2 mb-4">
                                            {q.options.map((opt, optIdx) => {
                                                const isSelected = userAnswers[q.id]?.includes(optIdx);
                                                const isRealCorrect = q.correctAnswers.includes(optIdx);
                                                
                                                let rowClass = "bg-slate-50 border-slate-100 text-slate-500";
                                                if (isRealCorrect) rowClass = "bg-green-50 border-green-200 text-green-800 font-medium";
                                                else if (isSelected && !isRealCorrect) rowClass = "bg-red-50 border-red-200 text-red-800 line-through decoration-red-400";

                                                return (
                                                    <div key={optIdx} className={`px-4 py-2 rounded border text-sm flex items-center justify-between ${rowClass}`}>
                                                        <span>{opt}</span>
                                                        {isRealCorrect && <svg className="w-4 h-4 text-green-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                        <div className="text-sm bg-slate-50 p-3 rounded text-slate-600">
                                            <span className="font-bold text-slate-700">Пояснение:</span> {q.explanation}
                                        </div>
                                    </div>
                                )
                            })}
                         </div>
                    </div>
                )}
            </div>
        </div>
    );
  }

  // REGULAR & EXAM RENDER
  return (
    <div className="max-w-6xl mx-auto pb-12 print:max-w-none print:pb-0">
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 print:hidden gap-4">
        <button 
            onClick={onBack}
            className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 transition-colors self-start md:self-auto"
        >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
            К списку тем
        </button>
        <div className="flex gap-2 flex-wrap justify-end">
            <button 
                onClick={handleDownloadWord}
                className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors"
                title="Скачать как документ Word"
            >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
                Скачать Word
            </button>
            <button 
                onClick={handleDownloadPDF}
                className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors"
                title="Сохранить как PDF"
            >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><line x1="9" y1="15" x2="15" y2="15"/></svg>
                Скачать PDF
            </button>
            <button 
                onClick={() => window.print()}
                className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
            >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2-2v5a2 2 0 0 1-2 2h-2"/><rect width="12" height="8" x="6" y="14"/></svg>
                Печать
            </button>
            <button 
                onClick={onRegenerate}
                className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100 transition-colors"
                title="Обновить материалы"
            >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 21h5v-5"/></svg>
                Обновить
            </button>
        </div>
      </div>

      <div id="lesson-content" className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden print:shadow-none print:border-none print:rounded-none">
        
        {/* HEADER */}
        <div className="p-8 border-b border-slate-200 bg-gradient-to-r from-indigo-50 to-white print:bg-none print:p-0 print:border-b-2 print:mb-4">
            <div className="flex justify-between items-start mb-6 print:mb-2">
                 <div>
                    <h1 className="text-2xl font-bold text-slate-900 uppercase">
                        {isExamMode ? 'Материалы для подготовки' : 'Краткосрочный план (КСП)'}
                    </h1>
                    <p className="text-slate-600 mt-1 font-medium">{plan.subject}, {plan.grade > 11 ? 'Спецкурс' : `${plan.grade} класс`}</p>
                 </div>
                 <div className="text-right text-xs text-slate-400 print:hidden">
                    ID: {plan.id}
                 </div>
            </div>

            <div className="grid md:grid-cols-2 gap-x-12 gap-y-4 text-sm bg-white p-4 rounded-lg border border-indigo-100 shadow-sm print:shadow-none print:border-none print:p-0 print:grid-cols-1 print:gap-y-2">
                 <div className="flex flex-col gap-2">
                    <div className="grid grid-cols-[120px_1fr] border-b border-slate-100 pb-2 print:border-b print:border-slate-300">
                        <span className="font-semibold text-slate-500 print:text-black">Тема:</span>
                        <span className="text-slate-900 font-bold print:text-black">{plan.topic}</span>
                    </div>
                    <div className="grid grid-cols-[120px_1fr] border-b border-slate-100 pb-2 print:border-b print:border-slate-300">
                        <span className="font-semibold text-slate-500 print:text-black">Школа:</span>
                        <span className="text-slate-900 leading-snug print:text-black">{SCHOOL_NAME}</span>
                    </div>
                 </div>
                 <div className="flex flex-col gap-2">
                    <div className="grid grid-cols-[120px_1fr] border-b border-slate-100 pb-2 print:border-b print:border-slate-300">
                        <span className="font-semibold text-slate-500 print:text-black">ФИО педагога:</span>
                        <span className="text-slate-900 font-bold print:text-black">{TEACHER_NAME}</span>
                    </div>
                    {!isExamMode && (
                        <div className="grid grid-cols-[120px_1fr] border-b border-slate-100 pb-2 print:border-b print:border-slate-300">
                            <span className="font-semibold text-slate-500 print:text-black">Дата:</span>
                            <span className="text-slate-900 font-medium print:text-black">{displayDate}</span>
                        </div>
                    )}
                 </div>
            </div>
        </div>

        <div className="p-8 print:p-0 print:mt-4">
            
            {/* ==================== EXAM PREP VIEW ==================== */}
            {isExamMode && plan.examModule ? (
                <div className="space-y-10 print:space-y-6">
                    
                    {/* Documentation & Plan */}
                    <section className="print:break-inside-avoid">
                         <h3 className="flex items-center gap-2 text-lg font-bold text-indigo-800 uppercase tracking-wide mb-4 pb-2 border-b border-indigo-100 print:text-black print:border-black">
                            <svg className="print:hidden" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>
                            Методические рекомендации и план работы
                        </h3>
                        <div className="prose prose-slate max-w-none text-slate-700 bg-slate-50 p-6 rounded-xl border border-slate-200 print:bg-white print:border-none print:p-0 print:text-black">
                             <div className="whitespace-pre-wrap leading-relaxed">{plan.examModule.documentation}</div>
                        </div>
                    </section>

                    {/* Theory */}
                    <section className="print:break-inside-avoid">
                         <h3 className="flex items-center gap-2 text-lg font-bold text-indigo-800 uppercase tracking-wide mb-4 pb-2 border-b border-indigo-100 print:text-black print:border-black">
                            <svg className="print:hidden" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
                            Теоретический минимум
                        </h3>
                        <ul className="grid gap-3 print:block print:space-y-2">
                            {plan.examModule.theoryPoints.map((point, i) => (
                                <li key={i} className="flex gap-4 bg-white p-4 rounded-lg border border-slate-100 shadow-sm print:border-none print:shadow-none print:p-0 print:gap-2">
                                    <span className="flex items-center justify-center w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 font-bold text-sm shrink-0 print:bg-transparent print:text-black print:w-auto print:h-auto print:inline">
                                        {i + 1}.
                                    </span>
                                    <span className="text-slate-700 print:text-black">{point}</span>
                                </li>
                            ))}
                        </ul>
                    </section>

                    {/* Practice Tasks */}
                    <section className="print:break-inside-avoid">
                        <h3 className="flex items-center gap-2 text-lg font-bold text-indigo-800 uppercase tracking-wide mb-4 pb-2 border-b border-indigo-100 print:text-black print:border-black">
                            <svg className="print:hidden" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 11-6 6v3h9l3-3"/><path d="m11.6 16.8a3 3 0 1 1-5.8-1.6"/><path d="M18 7c0 1.1-.9 2-2 2h-1c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2h1c1.1 0 2 .9 2 2v1z"/><path d="M22 7c0 1.1-.9 2-2 2h-1c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2h1c1.1 0 2 .9 2 2v1z"/></svg>
                            Задания для разбора
                        </h3>
                        <div className="space-y-6 print:space-y-8">
                            {plan.examModule.tasks.map((task, i) => (
                                <div key={i} className="border border-slate-200 rounded-xl overflow-hidden shadow-sm bg-white print:border-none print:shadow-none print:bg-transparent">
                                    <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-start gap-4 print:p-0 print:bg-transparent print:border-none print:mb-2">
                                        <div>
                                            <span className={`inline-block px-2 py-1 rounded text-xs font-bold uppercase mb-2 print:border print:border-black print:bg-white print:text-black ${
                                                task.difficulty === 'Сложный' ? 'bg-red-100 text-red-700' :
                                                task.difficulty === 'Продвинутый' ? 'bg-yellow-100 text-yellow-700' :
                                                'bg-green-100 text-green-700'
                                            }`}>
                                                {task.difficulty}
                                            </span>
                                            <h4 className="font-bold text-slate-800 print:text-black">Задание №{i+1}</h4>
                                        </div>
                                    </div>
                                    
                                    <div className="p-6 print:p-0">
                                        <p className="text-slate-800 font-medium mb-4 text-lg print:text-black">{task.question}</p>
                                        
                                        {task.context && (
                                            <div className="bg-slate-900 text-slate-50 p-4 rounded-lg font-mono text-sm mb-4 overflow-x-auto print:bg-white print:text-black print:border print:border-black">
                                                <pre>{task.context}</pre>
                                            </div>
                                        )}

                                        <button 
                                            onClick={() => toggleAnswer(i)}
                                            className="text-indigo-600 font-medium text-sm hover:underline flex items-center gap-1 mt-2 focus:outline-none print:hidden"
                                        >
                                            {revealedAnswers.has(i) ? 'Скрыть решение' : 'Показать решение и ответ'}
                                            <svg className={`w-4 h-4 transition-transform ${revealedAnswers.has(i) ? 'rotate-180' : ''}`} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                                        </button>

                                        {/* Auto-reveal answers in print mode */}
                                        <div className={`mt-4 pt-4 border-t border-slate-100 animate-fade-in print:block print:border-t print:border-black print:mt-2 ${!revealedAnswers.has(i) ? 'hidden' : ''}`}>
                                            <div className="mb-3">
                                                <span className="font-bold text-slate-700 print:text-black">Ответ: </span>
                                                <span className="font-mono bg-slate-100 px-2 py-0.5 rounded text-slate-900 print:bg-white print:border print:border-black print:text-black">{task.answer}</span>
                                            </div>
                                            <div className="bg-blue-50 p-4 rounded-lg text-sm text-slate-700 print:bg-white print:p-0 print:text-black print:italic">
                                                <span className="font-bold text-blue-700 block mb-1 print:text-black">Разбор:</span>
                                                {task.explanation}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>
            ) : (
                /* ==================== REGULAR KSP VIEW ==================== */
                <>
                    {/* PRESENTATION SECTION */}
                    {plan.slides && plan.slides.length > 0 && (
                        <div className="mb-10 break-inside-avoid">
                            <h3 className="flex items-center gap-2 text-md font-bold text-indigo-800 uppercase tracking-wide mb-5 print:text-black">
                                <svg className="print:hidden" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><line x1="9" y1="3" x2="9" y2="21"/></svg>
                                Презентация к уроку
                            </h3>

                            <div className="relative bg-slate-900 rounded-xl overflow-hidden shadow-2xl mx-auto max-w-4xl aspect-video flex flex-col print:hidden">
                                
                                {/* Slide Content */}
                                <div className="flex-1 p-8 md:p-12 flex flex-col justify-center bg-gradient-to-br from-slate-50 to-indigo-50 text-slate-800">
                                    <div className="w-full h-full border-2 border-indigo-100 rounded-lg p-6 flex flex-col relative bg-white shadow-sm">
                                        {/* Slide Number */}
                                        <div className="absolute top-4 right-4 text-xs font-bold text-slate-300">
                                            SLIDE {currentSlide + 1} / {plan.slides.length}
                                        </div>
                                        
                                        <h2 className="text-2xl md:text-3xl font-bold text-indigo-900 mb-6 border-b-2 border-indigo-500 pb-2 inline-block self-start">
                                            {plan.slides[currentSlide].title}
                                        </h2>

                                        <div className="flex-1">
                                            <ul className="space-y-4">
                                                {plan.slides[currentSlide].content.map((point, idx) => (
                                                    <li key={idx} className="flex items-start gap-3 text-lg md:text-xl text-slate-700">
                                                        <span className="mt-2 w-2 h-2 bg-indigo-500 rounded-full shrink-0"></span>
                                                        <span>{point}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>

                                        {/* Teacher Notes */}
                                        {plan.slides[currentSlide].teacherNotes && (
                                            <div className="mt-4 pt-4 border-t border-slate-100 text-sm text-slate-500 italic print:hidden">
                                                <span className="font-bold text-indigo-400 not-italic mr-2">Заметка учителю:</span> 
                                                {plan.slides[currentSlide].teacherNotes}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Controls */}
                                <div className="bg-slate-800 p-3 flex justify-between items-center text-white print:hidden">
                                    <button 
                                        onClick={prevSlide}
                                        disabled={currentSlide === 0}
                                        className="p-2 hover:bg-slate-700 rounded-full disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
                                    </button>

                                    <div className="text-sm font-medium tracking-widest text-slate-400">
                                        {currentSlide + 1} из {plan.slides.length}
                                    </div>

                                    <button 
                                        onClick={nextSlide}
                                        disabled={currentSlide === plan.slides.length - 1}
                                        className="p-2 hover:bg-slate-700 rounded-full disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
                                    </button>
                                </div>
                            </div>
                            
                            {/* Print view for slides - hidden normally, visible in print */}
                            <div className="hidden print:block mt-4 space-y-4">
                                {plan.slides.map((slide, idx) => (
                                    <div key={idx} className="border border-slate-200 p-4 rounded-lg break-inside-avoid bg-white print:border-black print:mb-4">
                                        <h4 className="font-bold text-slate-900 mb-2 print:text-black">Слайд {idx + 1}: {slide.title}</h4>
                                        <ul className="list-disc list-inside text-sm text-slate-700 pl-2 mb-2 print:text-black">
                                            {slide.content.map((p, i) => <li key={i}>{p}</li>)}
                                        </ul>
                                        {slide.teacherNotes && <p className="text-xs text-slate-500 italic print:text-black">Заметка: {slide.teacherNotes}</p>}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Core Objectives */}
                    <div className="grid md:grid-cols-2 gap-6 mb-8 break-inside-avoid print:block print:space-y-4">
                        <div className="bg-slate-50 p-6 rounded-xl border border-slate-100 print:border print:border-black print:bg-white print:p-4">
                            <h3 className="text-sm font-bold text-indigo-900 uppercase tracking-wide mb-4 border-b border-indigo-100 pb-2 print:text-black print:border-black">Цели обучения</h3>
                            <ul className="space-y-3 print:space-y-1">
                                {plan.learningObjectives?.map((lo, i) => (
                                    <li key={i} className="flex gap-3 text-slate-800 font-medium text-sm print:text-black print:block">
                                        <span className="text-indigo-500 font-bold print:hidden">•</span>
                                        <span className="leading-relaxed">- {lo}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div className="bg-slate-50 p-6 rounded-xl border border-slate-100 print:border print:border-black print:bg-white print:p-4">
                            <h3 className="text-sm font-bold text-indigo-900 uppercase tracking-wide mb-4 border-b border-indigo-100 pb-2 print:text-black print:border-black">Критерии оценивания</h3>
                            <ul className="space-y-3 print:space-y-1">
                                {plan.assessmentCriteria?.map((crit, i) => (
                                    <li key={i} className="flex gap-3 text-slate-700 text-sm print:text-black print:block">
                                        <div className="mt-0.5 w-4 h-4 rounded-full bg-green-100 flex items-center justify-center shrink-0 print:hidden">
                                            <svg className="w-2.5 h-2.5 text-green-600" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                                        </div>
                                        <span className="leading-relaxed">- {crit}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    <div className="mb-8 break-inside-avoid">
                        <h3 className="text-sm font-bold text-indigo-900 uppercase tracking-wide mb-2 print:text-black">Цели урока</h3>
                        <div className="bg-white border border-slate-200 p-6 rounded-xl text-sm text-slate-700 print:border print:border-black print:text-black print:p-4">
                            <ul className="list-disc list-inside space-y-2 marker:text-indigo-400 print:marker:text-black">
                                {plan.lessonObjectives?.map((obj, i) => <li key={i} className="leading-relaxed">{obj}</li>)}
                            </ul>
                        </div>
                    </div>

                    {/* Lesson Flow Table */}
                    <div className="mt-8">
                        <h3 className="text-lg font-bold text-slate-900 uppercase tracking-wide mb-4 text-center bg-slate-100 py-3 rounded-t-lg border-b-0 border border-slate-200 print:bg-white print:text-black print:border print:border-black print:mb-0">Ход урока</h3>
                        <div className="overflow-hidden rounded-b-lg border border-t-0 border-slate-200 shadow-sm print:shadow-none print:overflow-visible print:border-none">
                            <table className="w-full text-sm text-left border-collapse print:border print:border-black">
                                <thead className="text-xs text-slate-700 uppercase bg-slate-50 print:bg-gray-100 print:text-black">
                                    <tr>
                                        <th className="px-4 py-3 border-b border-r border-slate-200 w-32 bg-slate-100 font-bold print:border print:border-black">Этап / Время</th>
                                        <th className="px-4 py-3 border-b border-r border-slate-200 w-1/4 font-bold print:border print:border-black">Действия педагога</th>
                                        <th className="px-4 py-3 border-b border-r border-slate-200 w-1/4 font-bold print:border print:border-black">Действия ученика</th>
                                        <th className="px-4 py-3 border-b border-r border-slate-200 w-48 font-bold print:border print:border-black">Оценивание</th>
                                        <th className="px-4 py-3 border-b border-slate-200 font-bold print:border print:border-black">Ресурсы</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200 print:divide-black">
                                    {plan.stages?.map((stage, i) => (
                                        <tr key={i} className="hover:bg-slate-50/50 transition-colors break-inside-avoid print:hover:bg-transparent">
                                            <td className="px-4 py-5 border-r border-slate-200 font-medium align-top bg-slate-50/30 print:bg-white print:border print:border-black print:text-black">
                                                <div className="font-bold text-indigo-700 mb-1 print:text-black">{stage.stageName}</div>
                                                <div className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-white border border-slate-200 text-slate-600 shadow-sm print:border-black print:text-black">{stage.time}</div>
                                            </td>
                                            <td className="px-4 py-5 border-r border-slate-200 align-top whitespace-pre-wrap leading-relaxed text-slate-800 print:border print:border-black print:text-black">{stage.teacherAction}</td>
                                            <td className="px-4 py-5 border-r border-slate-200 align-top whitespace-pre-wrap leading-relaxed text-slate-700 print:border print:border-black print:text-black">{stage.studentAction}</td>
                                            <td className="px-4 py-5 border-r border-slate-200 align-top print:border print:border-black">
                                                <div className="bg-green-50 text-green-800 p-2.5 rounded border border-green-100 text-xs italic leading-snug print:bg-white print:text-black print:border-none print:p-0">
                                                    {stage.assessment}
                                                </div>
                                            </td>
                                            <td className="px-4 py-5 align-top text-blue-600 text-xs font-medium print:text-black print:border print:border-black">
                                                {stage.resources}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Reflection */}
                    {plan.reflection && (
                        <div className="mt-8 p-6 bg-yellow-50/50 border border-yellow-100 rounded-xl break-inside-avoid print:bg-white print:border print:border-black print:text-black">
                            <h3 className="text-sm font-bold text-yellow-800 uppercase tracking-wide mb-3 flex items-center gap-2 print:text-black">
                                <svg className="print:hidden" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                                Рефлексия
                            </h3>
                            <p className="text-slate-700 italic leading-relaxed print:text-black">{plan.reflection}</p>
                        </div>
                    )}
                </>
            )}

        </div>
      </div>
    </div>
  );
};