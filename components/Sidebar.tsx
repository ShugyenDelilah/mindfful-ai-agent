'use client';

type Tab = 'journal' | 'habits' | 'mood' | 'insights';

interface SidebarProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
  entryCount: number;
  habitCount: number;
  streak: number;
}

const NAV = [
  { id: 'journal'  as Tab, icon: '📖', label: 'Journal'   },
  { id: 'habits'   as Tab, icon: '🌱', label: 'Habits'    },
  { id: 'mood'     as Tab, icon: '🌙', label: 'Mood'      },
  { id: 'insights' as Tab, icon: '✨', label: 'Insights'  },
];

export default function Sidebar({ activeTab, onTabChange, entryCount, habitCount, streak }: SidebarProps) {
  return (
    <aside style={{
      width: 220,
      background: 'var(--bg-warm)',
      borderRight: '1px solid var(--border)',
      display: 'flex',
      flexDirection: 'column',
      flexShrink: 0,
      padding: '24px 0',
    }}>
      {/* Logo */}
      <div style={{ padding: '0 20px 28px' }}>
        <div className="font-serif" style={{ fontSize: 22, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2 }}>
          Mindful<span style={{ color: 'var(--terra)' }}>AI</span>
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Your quiet space to reflect</div>
      </div>

      {/* Breathing orb */}
      <div style={{ padding: '0 20px 28px', display: 'flex', justifyContent: 'center' }}>
        <div style={{
          width: 64, height: 64, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(196,98,45,0.15), rgba(90,122,90,0.1))',
          border: '1px solid var(--border-warm)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 26, animation: 'breathe 4s ease-in-out infinite',
        }}>🌿</div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '0 12px', display: 'flex', flexDirection: 'column', gap: 4 }}>
        {NAV.map(item => {
          const isActive = activeTab === item.id;
          return (
            <button key={item.id} onClick={() => onTabChange(item.id)} style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '10px 12px', borderRadius: 10, border: 'none',
              background: isActive ? 'var(--bg-card)' : 'transparent',
              boxShadow: isActive ? '0 1px 4px rgba(44,36,22,0.08)' : 'none',
              color: isActive ? 'var(--terra)' : 'var(--text-secondary)',
              fontSize: 13, fontWeight: isActive ? 500 : 400,
              cursor: 'pointer', textAlign: 'left',
              transition: 'all 0.2s', width: '100%',
            }}
              onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = 'rgba(255,255,255,0.5)'; }}
              onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}
            >
              <span style={{ fontSize: 16 }}>{item.icon}</span>
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Stats */}
      <div style={{ padding: '20px 16px 0', borderTop: '1px solid var(--border)', margin: '0 12px' }}>
        {[
          { label: 'Entries written', value: entryCount },
          { label: 'Habits tracked', value: habitCount },
          { label: 'Day streak', value: streak },
        ].map(stat => (
          <div key={stat.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0' }}>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{stat.label}</span>
            <span className="font-serif" style={{ fontSize: 14, fontWeight: 600, color: 'var(--terra)' }}>{stat.value}</span>
          </div>
        ))}
      </div>
    </aside>
  );
}
