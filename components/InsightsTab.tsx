'use client';

import { useState } from 'react';
import { JournalEntry, Habit, MOOD_CONFIG, MINDFUL_SYSTEM_PROMPT, todayISO } from '@/lib/types';

interface InsightsTabProps {
  entries: JournalEntry[];
  habits: Habit[];
}

const INSIGHT_PROMPTS = [
  { label: '🔍 What patterns do you see in my mood?', query: 'mood_patterns' },
  { label: '🌱 How are my habits impacting my wellbeing?', query: 'habit_impact' },
  { label: '💬 What themes keep coming up in my journal?', query: 'journal_themes' },
  { label: '🎯 What should I focus on this week?', query: 'weekly_focus' },
];

export default function InsightsTab({ entries, habits }: InsightsTabProps) {
  const [insight, setInsight] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeQuery, setActiveQuery] = useState('');

  function buildContext() {
    const moodSummary = entries.slice(-7).map(e => `${e.date}: ${MOOD_CONFIG[e.mood].label} — "${e.content.slice(0, 80)}..."`).join('\n');
    const habitSummary = habits.map(h => `${h.name}: ${h.completedDates.filter(d => d >= new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0]).length}/7 days this week, ${h.streak} day streak`).join('\n');
    return `User's last 7 journal entries:\n${moodSummary || 'No entries yet.'}\n\nHabit tracking this week:\n${habitSummary || 'No habits tracked.'}`;
  }

  async function getInsight(queryType: string, label: string) {
    if (entries.length === 0 && habits.length === 0) {
      setInsight("Start by writing a journal entry or tracking some habits — then I'll have something meaningful to reflect on with you. 🌿");
      return;
    }

    setLoading(true);
    setActiveQuery(queryType);
    setInsight('');

    const queryMap: Record<string, string> = {
      mood_patterns: 'Looking at my recent journal entries and mood data, what patterns do you notice? Be specific and honest.',
      habit_impact: 'Based on my habit tracking and journal entries, how are my habits affecting my overall wellbeing? What do you notice?',
      journal_themes: 'What recurring themes, emotions, or topics do you notice in my journal entries? What might this mean?',
      weekly_focus: 'Based on everything you know about my mood, habits, and journal entries, what should I focus on most this week to support my wellbeing?',
    };

    try {
      const res = await fetch('/api/sage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            { role: 'system', content: MINDFUL_SYSTEM_PROMPT },
            { role: 'user', content: `${buildContext()}\n\nMy question: ${queryMap[queryType]}` },
          ],
        }),
      });
      const data = await res.json();
      setInsight(data.text ?? 'Unable to generate insight right now.');
    } catch {
      setInsight('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  const today = todayISO();
  const thisWeekHabits = habits.map(h => ({
    ...h,
    weekCount: h.completedDates.filter(d => d >= new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0]).length,
  }));

  return (
    <div style={{ padding: '28px 32px', overflowY: 'auto', height: '100%' }}>
      <div className="font-serif" style={{ fontSize: 22, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>
        AI Insights
      </div>
      <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 28 }}>
        Sage reflects on your patterns and progress
      </div>

      {/* Quick stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12, marginBottom: 28 }}>
        <div style={{ background: 'var(--terra-dim)', border: '1px solid var(--terra-border)', borderRadius: 12, padding: '16px 18px' }}>
          <div style={{ fontSize: 11, color: 'var(--terra)', fontWeight: 500, marginBottom: 6 }}>JOURNALING STREAK</div>
          <div className="font-serif" style={{ fontSize: 28, fontWeight: 600, color: 'var(--terra)' }}>
            {(() => {
              let streak = 0;
              const d = new Date();
              while (entries.find(e => e.date === d.toISOString().split('T')[0])) {
                streak++;
                d.setDate(d.getDate() - 1);
              }
              return streak;
            })()}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>consecutive days</div>
        </div>
        <div style={{ background: 'var(--sage-dim)', border: '1px solid var(--sage-border)', borderRadius: 12, padding: '16px 18px' }}>
          <div style={{ fontSize: 11, color: 'var(--sage)', fontWeight: 500, marginBottom: 6 }}>HABITS THIS WEEK</div>
          <div className="font-serif" style={{ fontSize: 28, fontWeight: 600, color: 'var(--sage)' }}>
            {thisWeekHabits.reduce((acc, h) => acc + h.weekCount, 0)}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>check-ins logged</div>
        </div>
      </div>

      {/* Insight prompts */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 12 }}>ASK SAGE</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {INSIGHT_PROMPTS.map(p => (
            <button key={p.query} onClick={() => getInsight(p.query, p.label)} disabled={loading} style={{
              padding: '12px 16px', borderRadius: 10, textAlign: 'left',
              border: `1px solid ${activeQuery === p.query && insight ? 'var(--terra-border)' : 'var(--border)'}`,
              background: activeQuery === p.query && insight ? 'var(--terra-dim)' : 'var(--bg-card)',
              color: 'var(--text-secondary)', fontSize: 13, cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s', opacity: loading && activeQuery !== p.query ? 0.5 : 1,
            }}
              onMouseEnter={e => { if (!loading) e.currentTarget.style.borderColor = 'var(--terra-border)'; }}
              onMouseLeave={e => { if (!(activeQuery === p.query && insight)) e.currentTarget.style.borderColor = 'var(--border)'; }}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: '20px', display: 'flex', alignItems: 'center', gap: 12, animation: 'fadeUp 0.2s ease' }}>
          <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--sage-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, animation: 'breathe 2s ease-in-out infinite' }}>🌿</div>
          <div>
            <div style={{ fontSize: 13, color: 'var(--text-primary)', fontWeight: 500 }}>Sage is reflecting...</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>Reading your entries and patterns</div>
          </div>
        </div>
      )}

      {/* Insight response */}
      {insight && !loading && (
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: '20px 22px', animation: 'fadeUp 0.3s ease' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--sage-dim)', border: '1px solid var(--sage-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>🌿</div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>Sage</div>
              <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>AI Reflection</div>
            </div>
          </div>
          <div className="font-serif" style={{ fontSize: 14, lineHeight: 1.9, color: 'var(--text-secondary)', fontStyle: 'italic' }}>
            {insight}
          </div>
        </div>
      )}
    </div>
  );
}
