

export enum SubjectType {
  DIGITAL_LITERACY = 'Цифровая грамотность',
  INFORMATICS = 'Информатика'
}

export interface LessonTopic {
  id: string;
  title: string;
  grade: number;
  date?: string; // Calculated date for the lesson
}

export interface LessonStage {
  stageName: string; // "Начало урока", "Середина урока", "Конец урока"
  time: string;
  teacherAction: string;
  studentAction: string;
  assessment: string;
  resources: string;
}

export interface PresentationSlide {
  title: string;
  content: string[]; // Bullet points
  teacherNotes?: string; // Text for the teacher to say
}

// --- EXAM PREP TYPES ---
export interface ExamTask {
  question: string;
  context?: string; // Optional code snippet or context
  answer: string;
  explanation: string;
  difficulty: 'Базовый' | 'Продвинутый' | 'Сложный';
}

export interface ExamModule {
  documentation: string; // План работы / Методические указания
  theoryPoints: string[]; // Краткая теория
  tasks: ExamTask[]; // Практические задания
}

// --- QUIZ / TESTING TYPES ---
export interface TestQuestion {
  id: number;
  text: string;
  type: 'single' | 'multiple';
  options: string[];
  correctAnswers: number[]; // Indices of correct options (0-based)
  explanation: string;
  topic?: string;
}

export interface TestContent {
  title: string;
  questions: TestQuestion[];
}

export interface GeneratedLessonPlan {
  id?: string; // Topic ID for caching
  topic: string;
  grade: number;
  subject: string;
  date?: string;
  
  // Fields for Regular Lessons (KSP)
  learningObjectives?: string[]; // Цели обучения
  lessonObjectives?: string[]; // Цели урока
  assessmentCriteria?: string[]; // Критерии оценивания
  stages?: LessonStage[]; // Ход урока
  slides?: PresentationSlide[]; // Generated presentation content
  reflection?: string; // Рефлексия

  // Fields for Exam Prep
  isExamContent?: boolean;
  examModule?: ExamModule;

  // Fields for Testing
  isTestContent?: boolean;
  testContent?: TestContent;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  isError?: boolean;
}

export interface User {
  email: string;
  name: string;
  login: string;
  role: 'admin' | 'user';
  createdAt?: number;
}
