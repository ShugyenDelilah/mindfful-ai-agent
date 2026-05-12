'use client';

import { useState } from 'react';
import { JournalEntry, Mood, MOOD_CONFIG, MINDFUL_SYSTEM_PROMPT, uid, todayISO, formatDate, getTodayPrompt } from '@/lib/types';

interface JournalTabProps {
  entries: JournalEntry[];
  onSave: (entry: JournalEntry) => void;
}

export default function JournalTab({ entries, onSave }: JournalTabProps) {
  const [content, setContent] = useState('');
  const [mood, setMood] = useState<Mood>('okay');
  const [loading, setLoading] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(null);
  const moods: Mood[] = ['great', 'good', 'okay', 'low', 'rough'];
  const prompt = getTodayPrompt();
  const todayEntry = entries.find(e => e.date === todayISO());

  async function handleSave() {
    if (!content.trim() || loading) return;
    setLoading(true);
    let aiReflection = '';

    try {
      const res = await fetch('/api/sage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            { role: 'system', content: MINDFUL_SYSTEM_PROMPT },
            { role: 'user', content: `I'm feeling ${MOOD_CONFIG[mood].label.toLowerCase()} today. Here's my journal entry:\n\n${content}` },
          ],
        }),
      });
      const data = await res.json();
      aiReflection = data.text ?? '';
    } catch { aiReflection = 'I hear you. Thank you for sharing this today.'; }

    const entry: JournalEntry = {
      id: uid(), date: todayISO(), content, mood, aiReflection,
      timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    };
    onSave(entry);
    setContent('');
    setSelectedEntry(entry);
    setLoading(false);
  }

  const moodConfig = MOOD_CONFIG[mood];

  return (
    <div style={{ display: 'flex', gap: 0, height: '100%', overflow: 'hidden' }}>
      {/* Writing area */}
      <div style={{ flex: 1, padding: '28px 32px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Date + prompt */}
        <div>
          <div className="font-serif" style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }} suppressHydrationWarning>
            {formatDate(todayISO())}
          </div>
          <div className="font-serif" style={{ fontSize: 22, fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.3 }}>
            {todayEntry ? "Today's Entry" : "Today's Journal"}
          </div>
        </div>

        {/* Daily prompt */}
        {!todayEntry && (
          <div style={{
            background: 'var(--terra-dim)', border: '1px solid var(--terra-border)',
            borderRadius: 12, padding: '14px 16px',
          }}>
            <div style={{ fontSize: 10, color: 'var(--terra)', fontWeight: 500, letterSpacing: 1, marginBottom: 6 }}>TODAY'S PROMPT</div>
            <div className="font-serif" style={{ fontSize: 14, color: 'var(--text-secondary)', fontStyle: 'italic', lineHeight: 1.6 }}>
              "{prompt}"
            </div>
            <button onClick={() => setContent(prompt + '\n\n')} style={{
              marginTop: 10, background: 'transparent', border: 'none',
              fontSize: 11, color: 'var(--terra)', cursor: 'pointer', padding: 0,
            }}>Use this prompt →</button>
          </div>
        )}

        {/* Mood selector */}
        {!todayEntry && (
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 10, fontWeight: 500, letterSpacing: 0.5 }}>HOW ARE YOU FEELING?</div>
            <div style={{ display: 'flex', gap: 8 }}>
              {moods.map(m => {
                const cfg = MOOD_CONFIG[m];
                const isSelected = mood === m;
                return (
                  <button key={m} onClick={() => setMood(m)} style={{
                    flex: 1, padding: '10px 6px', borderRadius: 10, border: `1.5px solid ${isSelected ? cfg.color : 'var(--border)'}`,
                    background: isSelected ? cfg.bg : 'transparent',
                    cursor: 'pointer', transition: 'all 0.2s',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                  }}>
                    <span style={{ fontSize: 20 }}>{cfg.emoji}</span>
                    <span style={{ fontSize: 10, color: isSelected ? cfg.color : 'var(--text-muted)', fontWeight: isSelected ? 500 : 400 }}>{cfg.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Text area */}
        {!todayEntry ? (
          <>
            <textarea
              value={content}
              onChange={e => setContent(e.target.value)}
              placeholder="Write freely — this is your space..."
              style={{
                flex: 1, minHeight: 200,
                background: 'var(--bg-card)', border: '1px solid var(--border)',
                borderRadius: 12, padding: '16px 18px',
                fontFamily: 'Lora, serif', fontSize: 15, lineHeight: 1.9,
                color: 'var(--text-primary)', resize: 'none', outline: 'none',
                transition: 'border-color 0.2s',
              }}
              onFocus={e => (e.currentTarget.style.borderColor = 'var(--terra-border)')}
              onBlur={e => (e.currentTarget.style.borderColor = 'var(--border)')}
            />
            <button onClick={handleSave} disabled={!content.trim() || loading} style={{
              padding: '13px', borderRadius: 12, border: 'none',
              background: !content.trim() || loading ? 'var(--border)' : 'var(--terra)',
              color: !content.trim() || loading ? 'var(--text-muted)' : '#fff',
              fontSize: 14, fontWeight: 500, cursor: !content.trim() || loading ? 'not-allowed' : 'pointer',
              fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            }}>
              {loading ? (
                <>
                  <span style={{ width: 14, height: 14, borderRadius: '50%', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} />
                  Sage is reflecting...
                </>
              ) : '🌿 Save & Get Reflection'}
              <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            </button>
          </>
        ) : (
          /* Today's entry already saved */
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: '20px 22px', animation: 'fadeUp 0.3s ease' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              <span style={{ fontSize: 20 }}>{MOOD_CONFIG[todayEntry.mood].emoji}</span>
              <span style={{ fontSize: 12, color: MOOD_CONFIG[todayEntry.mood].color, fontWeight: 500 }}>{MOOD_CONFIG[todayEntry.mood].label}</span>
              <span style={{ fontSize: 11, color: 'var(--text-muted)', marginLeft: 'auto' }} suppressHydrationWarning>{todayEntry.timestamp}</span>
            </div>
            <div className="font-serif" style={{ fontSize: 14, lineHeight: 1.9, color: 'var(--text-secondary)', marginBottom: 18, whiteSpace: 'pre-wrap' }}>
              {todayEntry.content}
            </div>
            {todayEntry.aiReflection && (
              <div style={{ background: 'var(--sage-dim)', border: '1px solid var(--sage-border)', borderRadius: 10, padding: '14px 16px' }}>
                <div style={{ fontSize: 10, color: 'var(--sage)', fontWeight: 500, letterSpacing: 1, marginBottom: 8 }}>🌿 SAGE REFLECTS</div>
                <div className="font-serif" style={{ fontSize: 13, lineHeight: 1.8, color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                  {todayEntry.aiReflection}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Sage reflection on selected past entry */}
        {selectedEntry && selectedEntry.id !== todayEntry?.id && selectedEntry.aiReflection && (
          <div style={{ background: 'var(--sage-dim)', border: '1px solid var(--sage-border)', borderRadius: 12, padding: '16px 18px', animation: 'fadeUp 0.4s ease' }}>
            <div style={{ fontSize: 10, color: 'var(--sage)', fontWeight: 500, letterSpacing: 1, marginBottom: 8 }}>🌿 SAGE REFLECTS</div>
            <div className="font-serif" style={{ fontSize: 13, lineHeight: 1.8, color: 'var(--text-secondary)', fontStyle: 'italic' }}>{selectedEntry.aiReflection}</div>
          </div>
        )}
      </div>

      {/* Past entries sidebar */}
      <div style={{ width: 260, borderLeft: '1px solid var(--border)', background: 'var(--bg-warm)', overflowY: 'auto', padding: '20px 14px' }}>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 500, letterSpacing: 1, marginBottom: 14 }}>PAST ENTRIES</div>
        {entries.length === 0 && (
          <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.7, padding: '8px 4px' }}>
            Your entries will appear here after your first write.
          </div>
        )}
        {[...entries].reverse().map(entry => {
          const cfg = MOOD_CONFIG[entry.mood];
          const isSelected = selectedEntry?.id === entry.id;
          return (
            <div key={entry.id} onClick={() => setSelectedEntry(isSelected ? null : entry)} style={{
              padding: '12px 12px', borderRadius: 10, marginBottom: 8,
              background: isSelected ? 'var(--bg-card)' : 'transparent',
              border: `1px solid ${isSelected ? 'var(--border-warm)' : 'transparent'}`,
              cursor: 'pointer', transition: 'all 0.2s',
              boxShadow: isSelected ? '0 1px 6px rgba(44,36,22,0.06)' : 'none',
            }}
              onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = 'rgba(255,255,255,0.5)'; }}
              onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = 'transparent'; }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 5 }}>
                <span style={{ fontSize: 14 }}>{cfg.emoji}</span>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{formatDate(entry.date)}</span>
              </div>
              <div className="font-serif" style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                {entry.content}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
