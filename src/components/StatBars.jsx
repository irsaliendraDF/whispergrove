import React from 'react';

const STAT_CONFIG = [
  { key: 'vitality', label: 'Vitality', icon: '🌱', from: '#FFB07A', to: '#FF6B35' },
  { key: 'rest',     label: 'Rest',     icon: '💤', from: '#A9C9E8', to: '#7E9CD9' },
  { key: 'aura',     label: 'Aura',     icon: '💫', from: '#FFD79A', to: '#FFB07A' },
  { key: 'magic',    label: 'Magic',    icon: '🔮', from: '#B6A6E6', to: '#7E6BBF' },
  { key: 'harmony',  label: 'Harmony',  icon: '🌿', from: '#A9C99A', to: '#6E9966' },
  { key: 'bond',     label: 'Bond',     icon: '🤝', from: '#FFB3A8', to: '#FF7E73' },
];

export default function StatBars({ stats }) {
  return (
    <div className="flex flex-col gap-3">
      {STAT_CONFIG.map((s) => {
        const v = Math.round(stats[s.key] ?? 0);
        const low = v < 20;
        return (
          <div key={s.key} className={`${low ? 'warn-glow rounded-lg px-1' : ''}`}>
            <div className="flex items-baseline justify-between mb-1.5">
              <span className="text-[12px] font-medium text-ink/85 flex items-center gap-1.5">
                <span className="text-[13px]">{s.icon}</span>
                {s.label}
              </span>
              <span className="text-[11px] tabular-nums text-ink/55 font-medium">{v}</span>
            </div>
            <div className={`statbar ${low ? 'shake' : ''}`}>
              <div
                className="fill"
                style={{
                  width: `${v}%`,
                  background: `linear-gradient(90deg, ${s.from}, ${s.to})`,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
