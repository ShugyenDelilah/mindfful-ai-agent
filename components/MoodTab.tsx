'use client';

import { JournalEntry, MOOD_CONFIG, Mood, formatShortDate } from '@/lib/types';

interface MoodTabProps {
  entries: JournalEntry[];
}

const MOOD_VALUE: Record<Mood, number> = { great: 5, good: 4, okay: 3, low: 2, rough: 1 };

export default function MoodTab({ entries }: MoodTabProps) {
  const last14 = entries.slice(-14);
  const maxVal = 5;

  const avgMood = entries.length > 0
    ? entries.reduce((acc, e) => acc + MOOD_VALUE[e.mood], 0) / entries.length
    : 0;

  const moodCounts = (Object.keys(MOOD_CONFIG) as Mood[]).map(m => ({
    mood: m,
    count: entries.filter(e => e.mood === m).length,
    ...MOOD_CONFIG[m],
  }));

  return (
    <div style={{ padding: '28px 32px', overflowY: 'auto', height: '100%' }}>
      <div className="font-serif" style={{ fontSize: 22, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>
        Mood Timeline
      </div>
      <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 28 }}>
        Your emotional journey, visualized
      </div>

      {entries.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🌙</div>
          <div className="font-serif" style={{ fontSize: 16, color: 'var(--text-secondary)', marginBottom: 6 }}>No mood data yet</div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Write your first journal entry to start tracking.</div>
        </div>
      ) : (
        <>
          {/* Summary cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 28 }}>
            {[
              { label: 'Entries logged', value: entries.length, emoji: '📖' },
              { label: 'Average mood', value: avgMood.toFixed(1) + '/5', emoji: '📊' },
              { label: 'Most frequent', value: moodCounts.sort((a, b) => b.count - a.count)[0]?.emoji + ' ' + moodCounts.sort((a, b) => b.count - a.count)[0]?.label, emoji: '' },
            ].map(card => (
              <div key={card.label} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: '16px 18px' }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8 }}>{card.label}</div>
                <div className="font-serif" style={{ fontSize: 20, fontWeight: 600, color: 'var(--terra)' }}>{card.value}</div>
              </div>
            ))}
          </div>

          {/* Bar chart */}
          {last14.length > 0 && (
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: '20px 24px', marginBottom: 24 }}>
              <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 20 }}>
                Last {last14.length} entries
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 120 }}>
                {last14.map((entry, i) => {
                  const val = MOOD_VALUE[entry.mood];
                  const pct = (val / maxVal) * 100;
                  const cfg = MOOD_CONFIG[entry.mood];
                  return (
                    <div key={entry.id} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, height: '100%', justifyContent: 'flex-end' }}>
                      <span style={{ fontSize: 14 }}>{cfg.emoji}</span>
                      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', height: 80 }}>
                        <div style={{
                          width: '100%', height: `${pct}%`, minHeight: 6,
                          background: cfg.color, borderRadius: '4px 4px 2px 2px',
                          opacity: 0.75, transition: 'height 0.5s ease',
                          animation: 'fadeUp 0.3s ease',
                        }} title={`${cfg.label} — ${formatShortDate(entry.date)}`} />
                      </div>
                      <div style={{ fontSize: 8, color: 'var(--text-muted)', textAlign: 'center', lineHeight: 1.3 }}>
                        {formatShortDate(entry.date)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Mood distribution */}
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: '20px 24px' }}>
            <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 16 }}>Mood Distribution</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {(Object.keys(MOOD_CONFIG) as Mood[]).map(m => {
                const cfg = MOOD_CONFIG[m];
                const count = entries.filter(e => e.mood === m).length;
                const pct = entries.length > 0 ? (count / entries.length) * 100 : 0;
                return (
                  <div key={m} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ fontSize: 16, width: 24 }}>{cfg.emoji}</span>
                    <span style={{ fontSize: 12, color: 'var(--text-secondary)', width: 50 }}>{cfg.label}</span>
                    <div style={{ flex: 1, height: 6, background: 'var(--bg)', borderRadius: 3, overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: cfg.color, borderRadius: 3, transition: 'width 0.5s ease', opacity: 0.75 }} />
                    </div>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)', width: 20, textAlign: 'right' }}>{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
