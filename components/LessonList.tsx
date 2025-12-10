
import React from 'react';
import { LessonTopic } from '../types';

interface LessonListProps {
  topics: LessonTopic[];
  onSelectTopic: (topic: LessonTopic) => void;
}

export const LessonList: React.FC<LessonListProps> = ({ topics, onSelectTopic }) => {
  if (topics.length === 0) {
    return (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>
            <p className="mt-4">Темы для этого класса скоро будут добавлены.</p>
        </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {topics.map((topic, index) => (
        <div 
          key={topic.id}
          onClick={() => onSelectTopic(topic)}
          className="group bg-white rounded-xl border border-slate-200 p-6 hover:border-indigo-300 hover:shadow-lg transition-all cursor-pointer flex flex-col justify-between relative overflow-hidden"
        >
          {topic.date && (
            <div className="absolute top-0 right-0 bg-indigo-50 text-indigo-700 text-xs font-bold px-3 py-1 rounded-bl-lg border-b border-l border-indigo-100">
                {topic.date}
            </div>
          )}
          <div>
            <div className="flex items-center justify-between mb-4">
               <span className="bg-slate-100 text-slate-600 text-xs font-bold px-2 py-1 rounded">
                 Урок {index + 1}
               </span>
               {!topic.date && (
                <svg className="text-slate-300 group-hover:text-indigo-500 transition-colors" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6"/></svg>
               )}
            </div>
            <h3 className="text-lg font-semibold text-slate-800 mb-2 group-hover:text-indigo-700">
              {topic.title}
            </h3>
          </div>
          <div className="mt-4 text-xs text-slate-500 flex items-center gap-1">
             <span className="w-2 h-2 rounded-full bg-green-400"></span>
             Нажмите для просмотра плана
          </div>
        </div>
      ))}
    </div>
  );
};