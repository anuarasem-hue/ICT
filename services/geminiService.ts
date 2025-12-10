
import { GoogleGenAI, Type } from "@google/genai";
import { GeneratedLessonPlan } from "../types";

const createClient = () => {
  if (!process.env.API_KEY) {
    console.error("API_KEY is missing");
    throw new Error("API Key is missing. Please check your environment variables.");
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

// Unified generation: Structure + Presentation Slides OR Exam Content OR Test Content
export const generateLessonContent = async (
  topicId: string,
  grade: number,
  subject: string,
  topicTitle: string,
  date?: string
): Promise<GeneratedLessonPlan> => {
  const ai = createClient();
  
  // Grade 14 is the Testing Module
  const isTest = grade === 14;
  const isExam = grade >= 12 && grade < 14;

  // --- CONFIGURATION FOR REGULAR LESSONS (KSP) ---
  const lessonSystemInstruction = `Вы — методист образования в РК. Составь КСП (130 приказ).
  Предмет: ${subject}. Класс: ${grade}. Тема: "${topicTitle}".
  ${date ? `Дата: ${date}` : ''}
  Требования:
  1. Подробные действия учителя и ученика.
  2. Генерация содержания презентации (5-7 слайдов).
  3. Ответ строго в JSON.`;

  const lessonSchema = {
    type: Type.OBJECT,
    properties: {
      topic: { type: Type.STRING },
      grade: { type: Type.INTEGER },
      subject: { type: Type.STRING },
      date: { type: Type.STRING },
      learningObjectives: { type: Type.ARRAY, items: { type: Type.STRING } },
      lessonObjectives: { type: Type.ARRAY, items: { type: Type.STRING } },
      assessmentCriteria: { type: Type.ARRAY, items: { type: Type.STRING } },
      stages: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            stageName: { type: Type.STRING },
            time: { type: Type.STRING },
            teacherAction: { type: Type.STRING },
            studentAction: { type: Type.STRING },
            assessment: { type: Type.STRING },
            resources: { type: Type.STRING }
          }
        }
      },
      slides: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            content: { type: Type.ARRAY, items: { type: Type.STRING } },
            teacherNotes: { type: Type.STRING }
          }
        }
      },
      reflection: { type: Type.STRING }
    },
    required: ["topic", "grade", "stages", "slides"]
  };

  // --- CONFIGURATION FOR EXAM PREP (12-13) ---
  const examSystemInstruction = `Вы — эксперт по подготовке к экзаменам (Итоговая аттестация и ЕНТ) в Казахстане.
  Задача: Подготовить методический материал и задания.
  Тема: "${topicTitle}".
  
  Требования:
  1. "documentation": Напиши подробный план подготовки к этой теме, на что обратить внимание, типичные ошибки учеников.
  2. "theoryPoints": 5-7 ключевых теоретических фактов или формул.
  3. "tasks": Составь 5 практических задач (с кодом или логикой), похожих на реальные вопросы ЕНТ/Экзамена. Дай полный разбор.
  4. Ответ строго в JSON.`;

  const examSchema = {
    type: Type.OBJECT,
    properties: {
      topic: { type: Type.STRING },
      grade: { type: Type.INTEGER },
      subject: { type: Type.STRING },
      isExamContent: { type: Type.BOOLEAN },
      examModule: {
        type: Type.OBJECT,
        properties: {
          documentation: { type: Type.STRING, description: "Методический план работы и рекомендации" },
          theoryPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
          tasks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                context: { type: Type.STRING, description: "Код или условие задачи" },
                answer: { type: Type.STRING, description: "Правильный ответ" },
                explanation: { type: Type.STRING, description: "Разбор решения" },
                difficulty: { type: Type.STRING, enum: ["Базовый", "Продвинутый", "Сложный"] }
              }
            }
          }
        }
      }
    },
    required: ["topic", "examModule"]
  };

  // --- CONFIGURATION FOR TESTING (14) ---
  const testSystemInstruction = `Вы — генератор тестов по информатике.
  Задача: Создать полноценный пробный вариант теста для проверки знаний за 1-11 классы.
  Общее количество вопросов: 50.
  Состав вопросов:
  - 30 вопросов с ОДНИМ правильным ответом (type: 'single'). Вопросы №1-30.
  - 20 вопросов с НЕСКОЛЬКИМИ правильными ответами (type: 'multiple'). Вопросы №31-50.
  
  Темы: Охватить программу с 1 по 11 класс (Устройство ПК, ОС, Сети, Алгоритмы, Python, Базы данных, Логика, Моделирование).
  
  Требования к JSON:
  - options: массив из 4-6 вариантов ответов.
  - correctAnswers: массив индексов (числа) правильных ответов (0, 1, 2...).
  - explanation: Краткое объяснение правильного ответа.
  `;

  const testSchema = {
    type: Type.OBJECT,
    properties: {
      topic: { type: Type.STRING },
      grade: { type: Type.INTEGER },
      subject: { type: Type.STRING },
      isTestContent: { type: Type.BOOLEAN },
      testContent: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          questions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.INTEGER },
                text: { type: Type.STRING, description: "Текст вопроса" },
                type: { type: Type.STRING, enum: ["single", "multiple"] },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                correctAnswers: { type: Type.ARRAY, items: { type: Type.INTEGER } },
                explanation: { type: Type.STRING },
                topic: { type: Type.STRING }
              }
            }
          }
        }
      }
    },
    required: ["topic", "testContent"]
  };

  let prompt = "";
  let config: any = { responseMimeType: "application/json" };

  if (isTest) {
    prompt = `Сгенерируй тест из 50 вопросов по теме "${topicTitle}". 30 вопросов - один ответ, 20 вопросов - несколько ответов.`;
    config.systemInstruction = testSystemInstruction;
    config.responseSchema = testSchema;
  } else if (isExam) {
    prompt = `Создай модуль подготовки к экзамену по теме "${topicTitle}".`;
    config.systemInstruction = examSystemInstruction;
    config.responseSchema = examSchema;
  } else {
    prompt = `Разработай подробный план урока на тему "${topicTitle}" и создай для него презентацию.`;
    config.systemInstruction = lessonSystemInstruction;
    config.responseSchema = lessonSchema;
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: config
    });
  
    if (response.text) {
      const parsed = JSON.parse(response.text) as Partial<GeneratedLessonPlan>;
      
      // Ensure flags are set correctly for the UI
      if (isTest) {
        parsed.isTestContent = true;
      } else if (isExam) {
        parsed.isExamContent = true;
      }
      
      parsed.grade = grade;
      parsed.subject = subject;

      return {
        ...parsed,
        id: topicId,
        date: date || parsed.date // Prefer passed calculated date
      } as GeneratedLessonPlan;
    }
    throw new Error("Failed to generate content");

  } catch (error) {
    console.error("Error generating content:", error);
    throw error;
  }
};

export const chatWithMethodologist = async (history: {role: string, parts: {text: string}[]}[], newMessage: string) => {
    const ai = createClient();
    const chat = ai.chats.create({
        model: "gemini-2.5-flash",
        history: history,
        config: {
            systemInstruction: "Вы — виртуальный методист-наставник для учителей Казахстана. Помогайте с СОР, СОЧ, ЕНТ и поурочным планированием (КСП) согласно 130 приказу."
        }
    });

    const result = await chat.sendMessage({ message: newMessage });
    return result.text;
}
