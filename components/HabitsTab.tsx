'use client';

import { useState } from 'react';
import { Habit, uid, todayISO } from '@/lib/types';

interface HabitsTabProps {
  habits: Habit[];
  onToggle: (habitId: string) => void;
  onAdd: (name: string, icon: string) => void;
}

const ICON_OPTIONS = ['🧘', '💧', '🌿', '📚', '🏃', '🌸', '🎨', '🍎', '😴', '🧠', '💪', '🌞'];
const COLOR_OPTIONS = ['#c4622d', '#5a7a5a', '#5a8fa8', '#8b7bb5', '#d4836a', '#c4922d'];

export default function HabitsTab({ habits, onToggle, onAdd }: HabitsTabProps) {
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newIcon, setNewIcon] = useState('🌱');
  const today = todayISO();

  function handleAdd() {
    if (!newName.trim()) return;
    onAdd(newName.trim(), newIcon);
    setNewName('');
    setNewIcon('🌱');
    setShowAdd(false);
  }

  const completedToday = habits.filter(h => h.completedDates.includes(today)).length;
  const pct = habits.length > 0 ? Math.round((completedToday / habits.length) * 100) : 0;

  return (
    <div style={{ padding: '28px 32px', overflowY: 'auto', height: '100%' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <div className="font-serif" style={{ fontSize: 22, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>Daily Habits</div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            {completedToday} of {habits.length} completed today
          </div>
        </div>
        <button onClick={() => setShowAdd(!showAdd)} style={{
          background: 'var(--terra)', color: '#fff', border: 'none',
          borderRadius: 10, padding: '9px 16px', fontSize: 13, fontWeight: 500,
          cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6,
        }}>+ Add Habit</button>
      </div>

      {/* Progress */}
      {habits.length > 0 && (
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: '16px 20px', marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
            <span style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500 }}>Today's Progress</span>
            <span className="font-serif" style={{ fontSize: 18, fontWeight: 600, color: pct === 100 ? 'var(--sage)' : 'var(--terra)' }}>{pct}%</span>
          </div>
          <div style={{ height: 8, background: 'var(--bg)', borderRadius: 4, overflow: 'hidden' }}>
            <div style={{
              width: `${pct}%`, height: '100%', borderRadius: 4, transition: 'width 0.6s ease',
              background: pct === 100 ? 'var(--sage)' : 'linear-gradient(90deg, var(--terra), var(--blush))',
            }} />
          </div>
          {pct === 100 && (
            <div style={{ marginTop: 10, fontSize: 13, color: 'var(--sage)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 6 }}>
              🌟 All habits complete! Beautiful work today.
            </div>
          )}
        </div>
      )}

      {/* Add habit form */}
      {showAdd && (
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: '18px 20px', marginBottom: 20, animation: 'fadeUp 0.2s ease' }}>
          <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 14 }}>New Habit</div>
          <input
            value={newName} onChange={e => setNewName(e.target.value)}
            placeholder="What habit do you want to build?"
            style={{
              width: '100%', background: 'var(--bg)', border: '1px solid var(--border)',
              borderRadius: 8, padding: '10px 12px', fontSize: 13, color: 'var(--text-primary)',
              fontFamily: 'DM Sans, sans-serif', outline: 'none', marginBottom: 14,
            }}
            onFocus={e => (e.currentTarget.style.borderColor = 'var(--terra-border)')}
            onBlur={e => (e.currentTarget.style.borderColor = 'var(--border)')}
          />
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8, fontWeight: 500 }}>CHOOSE AN ICON</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
            {ICON_OPTIONS.map(icon => (
              <button key={icon} onClick={() => setNewIcon(icon)} style={{
                width: 36, height: 36, borderRadius: 8, border: `1.5px solid ${newIcon === icon ? 'var(--terra)' : 'var(--border)'}`,
                background: newIcon === icon ? 'var(--terra-dim)' : 'transparent',
                fontSize: 18, cursor: 'pointer', transition: 'all 0.15s',
              }}>{icon}</button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={() => setShowAdd(false)} style={{ flex: 1, padding: '9px', borderRadius: 8, border: '1px solid var(--border)', background: 'transparent', color: 'var(--text-secondary)', fontSize: 13, cursor: 'pointer' }}>Cancel</button>
            <button onClick={handleAdd} disabled={!newName.trim()} style={{ flex: 2, padding: '9px', borderRadius: 8, border: 'none', background: newName.trim() ? 'var(--terra)' : 'var(--border)', color: newName.trim() ? '#fff' : 'var(--text-muted)', fontSize: 13, fontWeight: 500, cursor: newName.trim() ? 'pointer' : 'not-allowed' }}>
              Add Habit
            </button>
          </div>
        </div>
      )}

      {/* Habits list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {habits.length === 0 && !showAdd && (
          <div style={{ textAlign: 'center', padding: '40px 20px' }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>🌱</div>
            <div className="font-serif" style={{ fontSize: 16, color: 'var(--text-secondary)', marginBottom: 6 }}>Start building your habits</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Small steps, done consistently, change everything.</div>
          </div>
        )}
        {habits.map(habit => {
          const done = habit.completedDates.includes(today);
          const last7 = Array.from({ length: 7 }, (_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - (6 - i));
            return d.toISOString().split('T')[0];
          });

          return (
            <div key={habit.id} style={{
              background: 'var(--bg-card)', border: `1px solid ${done ? 'var(--sage-border)' : 'var(--border)'}`,
              borderRadius: 14, padding: '16px 18px', transition: 'all 0.2s',
              boxShadow: done ? '0 2px 12px rgba(90,122,90,0.08)' : 'none',
              animation: 'fadeUp 0.2s ease',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                {/* Check button */}
                <button onClick={() => onToggle(habit.id)} style={{
                  width: 44, height: 44, borderRadius: 12, border: `2px solid ${done ? habit.color : 'var(--border)'}`,
                  background: done ? `${habit.color}15` : 'transparent',
                  fontSize: 20, cursor: 'pointer', transition: 'all 0.2s',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  animation: done ? 'streakPop 0.3s ease' : 'none',
                }}>{habit.icon}</button>

                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <span style={{ fontSize: 14, fontWeight: 500, color: done ? 'var(--text-muted)' : 'var(--text-primary)', textDecoration: done ? 'line-through' : 'none' }}>
                      {habit.name}
                    </span>
                    {habit.streak > 0 && (
                      <span style={{
                        fontSize: 10, padding: '2px 8px', borderRadius: 10,
                        background: 'var(--gold-dim)', color: 'var(--gold)',
                        border: '1px solid rgba(196,146,45,0.2)', fontWeight: 500,
                      }}>🔥 {habit.streak} day streak</span>
                    )}
                  </div>

                  {/* Last 7 days dots */}
                  <div style={{ display: 'flex', gap: 5 }}>
                    {last7.map(date => {
                      const completed = habit.completedDates.includes(date);
                      return (
                        <div key={date} style={{
                          width: 8, height: 8, borderRadius: '50%',
                          background: completed ? habit.color : 'var(--border)',
                          transition: 'background 0.3s',
                        }} title={date} />
                      );
                    })}
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div className="font-serif" style={{ fontSize: 20, fontWeight: 600, color: habit.color }}>{habit.completedDates.length}</div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>total</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
