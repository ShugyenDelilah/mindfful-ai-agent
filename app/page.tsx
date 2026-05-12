'use client';

import { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import JournalTab from '@/components/JournalTab';
import HabitsTab from '@/components/HabitsTab';
import MoodTab from '@/components/MoodTab';
import InsightsTab from '@/components/InsightsTab';
import { useLocalStorage } from '@/lib/useLocalStorage';
import { JournalEntry, Habit, DEFAULT_HABITS, uid, todayISO } from '@/lib/types';

type Tab = 'journal' | 'habits' | 'mood' | 'insights';

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>('journal');
  const [entries, setEntries] = useLocalStorage<JournalEntry[]>('mindful_entries', []);
  const [habits, setHabits] = useLocalStorage<Habit[]>('mindful_habits', DEFAULT_HABITS);

  function handleSaveEntry(entry: JournalEntry) {
    setEntries(prev => {
      const filtered = prev.filter(e => e.date !== entry.date);
      return [...filtered, entry];
    });
  }

  function handleToggleHabit(habitId: string) {
    const today = todayISO();
    setHabits(prev => prev.map(h => {
      if (h.id !== habitId) return h;
      const alreadyDone = h.completedDates.includes(today);
      const completedDates = alreadyDone
        ? h.completedDates.filter(d => d !== today)
        : [...h.completedDates, today];

      // Calculate streak
      let streak = 0;
      if (!alreadyDone) {
        const d = new Date(today);
        while (completedDates.includes(d.toISOString().split('T')[0])) {
          streak++;
          d.setDate(d.getDate() - 1);
        }
      }

      return { ...h, completedDates, streak: alreadyDone ? Math.max(0, h.streak - 1) : streak };
    }));
  }

  function handleAddHabit(name: string, icon: string) {
    const colors = ['#c4622d', '#5a7a5a', '#5a8fa8', '#8b7bb5', '#d4836a'];
    const color = colors[habits.length % colors.length];
    const newHabit: Habit = {
      id: uid(), name, icon, color, streak: 0,
      completedDates: [], createdAt: todayISO(),
    };
    setHabits(prev => [...prev, newHabit]);
  }

  // Calculate overall streak (days with at least one journal entry)
  const journalStreak = (() => {
    let streak = 0;
    const d = new Date();
    while (entries.find(e => e.date === d.toISOString().split('T')[0])) {
      streak++;
      d.setDate(d.getDate() - 1);
    }
    return streak;
  })();

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: 'var(--bg)' }}>
      <Sidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        entryCount={entries.length}
        habitCount={habits.length}
        streak={journalStreak}
      />

      <main style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        {activeTab === 'journal'  && <JournalTab  entries={entries}  onSave={handleSaveEntry} />}
        {activeTab === 'habits'   && <HabitsTab   habits={habits}    onToggle={handleToggleHabit} onAdd={handleAddHabit} />}
        {activeTab === 'mood'     && <MoodTab     entries={entries} />}
        {activeTab === 'insights' && <InsightsTab entries={entries}  habits={habits} />}
      </main>
    </div>
  );
}
