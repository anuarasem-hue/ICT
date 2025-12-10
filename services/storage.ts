import { GeneratedLessonPlan } from "../types";

const STORAGE_KEY_PREFIX = 'informator_plan_';

export const savePlanToStorage = (topicId: string, plan: GeneratedLessonPlan) => {
  try {
    const data = JSON.stringify({ ...plan, id: topicId, timestamp: Date.now() });
    localStorage.setItem(`${STORAGE_KEY_PREFIX}${topicId}`, data);
  } catch (e) {
    console.error("Failed to save plan to storage", e);
  }
};

export const getPlanFromStorage = (topicId: string): GeneratedLessonPlan | null => {
  try {
    const data = localStorage.getItem(`${STORAGE_KEY_PREFIX}${topicId}`);
    if (!data) return null;
    return JSON.parse(data) as GeneratedLessonPlan;
  } catch (e) {
    console.error("Failed to load plan from storage", e);
    return null;
  }
};

export const clearPlanFromStorage = (topicId: string) => {
    localStorage.removeItem(`${STORAGE_KEY_PREFIX}${topicId}`);
};