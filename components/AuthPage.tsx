import React, { useState } from 'react';
import { loginUser, registerUser } from '../services/authService';

interface AuthPageProps {
  onLoginSuccess: () => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ onLoginSuccess }) => {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Login State
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');

  // Register State
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [generatedCreds, setGeneratedCreds] = useState<{login: string, pass: string} | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
        await loginUser(login, password);
        onLoginSuccess();
    } catch (err: any) {
        setError(err.message || "Ошибка входа");
    } finally {
        setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
        const creds = await registerUser(regName, regEmail);
        setGeneratedCreds({ login: creds.login, pass: creds.password });
        // Clear fields
        setRegName('');
        setRegEmail('');
    } catch (err: any) {
        setError(err.message || "Ошибка регистрации");
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="bg-indigo-600 p-8 text-center text-white">
          <div className="flex justify-center mb-4">
             <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
             </div>
          </div>
          <h1 className="text-2xl font-bold">Информатика</h1>
          <p className="text-indigo-200 text-sm mt-1">Методическое пособие</p>
        </div>

        {/* Modal for Generated Credentials (Simulation) */}
        {generatedCreds && (
            <div className="absolute inset-0 bg-black/60 z-50 flex items-center justify-center p-6 backdrop-blur-sm">
                <div className="bg-white rounded-xl p-6 shadow-2xl max-w-sm w-full text-center animate-fade-in-up">
                    <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                    </div>
                    <h3 className="text-xl font-bold text-slate-800 mb-2">Регистрация успешна!</h3>
                    <p className="text-slate-600 text-sm mb-4">
                        Мы отправили данные на <b>{regEmail}</b>.
                        <br/><br/>
                        <span className="text-xs text-slate-400 italic">(В демо-режиме письмо не отправляется, используйте данные ниже)</span>
                    </p>
                    
                    <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 mb-6 text-left">
                        <div className="text-xs text-slate-400 uppercase font-bold mb-1">Логин</div>
                        <div className="font-mono text-slate-800 font-bold mb-2 select-all">{generatedCreds.login}</div>
                        <div className="text-xs text-slate-400 uppercase font-bold mb-1">Пароль</div>
                        <div className="font-mono text-slate-800 font-bold select-all">{generatedCreds.pass}</div>
                    </div>

                    <button 
                        onClick={() => {
                            setGeneratedCreds(null);
                            setIsLoginMode(true);
                            setLogin(generatedCreds.login);
                            setPassword(generatedCreds.pass);
                        }}
                        className="w-full bg-indigo-600 text-white py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors"
                    >
                        Войти в систему
                    </button>
                </div>
            </div>
        )}

        {/* Main Content */}
        <div className="p-8">
            {/* Tabs */}
            <div className="flex bg-slate-100 p-1 rounded-lg mb-8">
                <button 
                    onClick={() => { setIsLoginMode(true); setError(null); }}
                    className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${isLoginMode ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                    Вход
                </button>
                <button 
                    onClick={() => { setIsLoginMode(false); setError(null); }}
                    className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${!isLoginMode ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                    Регистрация
                </button>
            </div>

            {error && (
                <div className="mb-4 bg-red-50 text-red-600 text-sm p-3 rounded-lg border border-red-100 flex items-start gap-2">
                    <svg className="shrink-0 mt-0.5" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                    {error}
                </div>
            )}

            {isLoginMode ? (
                <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Логин (Email)</label>
                        <input 
                            type="text" 
                            required
                            value={login}
                            onChange={(e) => setLogin(e.target.value)}
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                            placeholder="anuar.asem@gmail.com"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Пароль</label>
                        <input 
                            type="password" 
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                            placeholder="••••••••"
                        />
                    </div>
                    <button 
                        type="submit" 
                        disabled={isLoading}
                        className="w-full bg-indigo-600 text-white py-2.5 rounded-lg font-bold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200 disabled:opacity-70 flex justify-center"
                    >
                        {isLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Войти'}
                    </button>
                </form>
            ) : (
                <form onSubmit={handleRegister} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Ваше Имя</label>
                        <input 
                            type="text" 
                            required
                            value={regName}
                            onChange={(e) => setRegName(e.target.value)}
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                            placeholder="Иван Иванов"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Email (Корпоративный)</label>
                        <input 
                            type="email" 
                            required
                            value={regEmail}
                            onChange={(e) => setRegEmail(e.target.value)}
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                            placeholder="teacher@school.kz"
                        />
                    </div>
                     <div className="text-xs text-slate-500 bg-slate-50 p-2 rounded">
                        Пароль будет сгенерирован автоматически и отправлен на указанную почту.
                    </div>
                    <button 
                        type="submit" 
                        disabled={isLoading}
                        className="w-full bg-indigo-600 text-white py-2.5 rounded-lg font-bold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200 disabled:opacity-70 flex justify-center"
                    >
                         {isLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Зарегистрироваться'}
                    </button>
                </form>
            )}

            <div className="mt-6 text-center text-[10px] text-slate-400 font-medium uppercase tracking-widest opacity-60">
                Created by Anuar Doskaliyev
            </div>
        </div>
      </div>
    </div>
  );
};