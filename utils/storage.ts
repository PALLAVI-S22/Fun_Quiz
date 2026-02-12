
import { Submission } from '../types';

const STORAGE_KEY = 'singles_quiz_submissions';

export const saveSubmission = async (name: string, answers: Record<string, string>): Promise<void> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 800));
  
  const submissions = getSubmissions();
  const newSubmission: Submission = {
    id: Math.random().toString(36).substr(2, 9),
    name,
    answers,
    timestamp: new Date().toLocaleString()
  };
  
  submissions.push(newSubmission);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(submissions));
  
  // Also simulate the POST request mentioned in requirements
  try {
    await fetch('/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newSubmission)
    });
  } catch (e) {
    console.log('Submission saved locally (Mock API endpoint /submit failed as expected in standalone environment)');
  }
};

export const getSubmissions = (): Submission[] => {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
};
