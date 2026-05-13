import React from 'react';

const TABS = [
  { id: 'home',      icon: '🏡', label: 'HOME' },
  { id: 'quests',    icon: '⚔️', label: 'QUESTS' },
  { id: 'spells',    icon: '🪄', label: 'SPELLS' },
  { id: 'inventory', icon: '🎒', label: 'BAG' },
  { id: 'journal',   icon: '📖', label: 'LOG' },
];

export default function TabBar({ tab, setTab }) {
  return (
    <div className="panel p-2">
      <div className="grid grid-cols-5 gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`tab-pill flex flex-col items-center justify-center py-2 px-1 border-2 ${
              tab === t.id
                ? 'active border-pixel'
                : 'text-amber-900/70 border-transparent bg-parchment-100 hover:bg-parchment-200'
            }`}
          >
            <span className="text-base emoji-pixel leading-none">{t.icon}</span>
            <span className="mt-1.5">{t.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
