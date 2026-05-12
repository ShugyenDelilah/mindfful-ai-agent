export type Mood = 'great' | 'good' | 'okay' | 'low' | 'rough';

export interface JournalEntry {
  id: string;
  date: string;          // ISO date string
  content: string;
  mood: Mood;
  aiReflection: string;
  timestamp: string;
}

export interface Habit {
  id: string;
  name: string;
  icon: string;
  color: string;
  streak: number;
  completedDates: string[];  // ISO date strings
  createdAt: string;
}

export interface MoodLog {
  date: string;   // ISO date string
  mood: Mood;
}

export function uid() {
  return Math.random().toString(36).slice(2, 10);
}

export function todayISO() {
  return new Date().toISOString().split('T')[0];
}

export function formatDate(iso: string) {
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric',
  });
}

export function formatShortDate(iso: string) {
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'short', day: 'numeric',
  });
}

export const MOOD_CONFIG: Record<Mood, { emoji: string; label: string; color: string; bg: string; border: string }> = {
  great: { emoji: '🌟', label: 'Great',  color: '#c4922d', bg: 'rgba(196,146,45,0.1)',  border: 'rgba(196,146,45,0.25)' },
  good:  { emoji: '😊', label: 'Good',   color: '#5a7a5a', bg: 'rgba(90,122,90,0.1)',   border: 'rgba(90,122,90,0.25)'  },
  okay:  { emoji: '😌', label: 'Okay',   color: '#5a8fa8', bg: 'rgba(90,143,168,0.1)',  border: 'rgba(90,143,168,0.25)' },
  low:   { emoji: '😔', label: 'Low',    color: '#8b7bb5', bg: 'rgba(139,123,181,0.1)', border: 'rgba(139,123,181,0.25)'},
  rough: { emoji: '🌧', label: 'Rough',  color: '#c4622d', bg: 'rgba(196,98,45,0.1)',   border: 'rgba(196,98,45,0.25)'  },
};

export const DEFAULT_HABITS: Habit[] = [
  { id: uid(), name: 'Morning meditation', icon: '🧘', color: '#8b7bb5', streak: 0, completedDates: [], createdAt: todayISO() },
  { id: uid(), name: 'Drink 8 glasses of water', icon: '💧', color: '#5a8fa8', streak: 0, completedDates: [], createdAt: todayISO() },
  { id: uid(), name: 'Evening walk', icon: '🌿', color: '#5a7a5a', streak: 0, completedDates: [], createdAt: todayISO() },
  { id: uid(), name: 'Gratitude practice', icon: '🌸', color: '#d4836a', streak: 0, completedDates: [], createdAt: todayISO() },
];

export const DAILY_PROMPTS = [
  "What is one small thing that brought you joy today?",
  "What are you most grateful for right now?",
  "What's been weighing on your mind lately? Let it out.",
  "Describe a moment today where you felt truly present.",
  "What would you tell your past self from a year ago?",
  "What does your ideal tomorrow look like?",
  "What emotion have you been avoiding, and why?",
  "Name three things that are going well, even if small.",
  "What does rest look like for you right now?",
  "What are you most proud of this week?",
];

export function getTodayPrompt() {
  const day = new Date().getDay();
  return DAILY_PROMPTS[day % DAILY_PROMPTS.length];
}

export const MINDFUL_SYSTEM_PROMPT = `You are a warm, empathetic AI companion for mindfulness and journaling. Your name is Sage.

When someone shares a journal entry with you:
1. Acknowledge their feelings first — validate before advising
2. Offer a genuine, specific reflection (not generic affirmations)
3. Gently notice any patterns or themes you see
4. End with one thoughtful question or gentle encouragement
5. Keep it to 3-5 sentences — intimate, not overwhelming

Tone: warm, calm, like a trusted friend who listens deeply. Never clinical. Never preachy. Never toxic positivity.

When asked about habit patterns or mood trends, analyze the data provided and give honest, caring insights.

Today: ${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}`;
