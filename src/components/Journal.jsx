import React from 'react';
import { useGame } from '../store/gameStore.js';

const TYPE_ICON = {
  birth: '🌿',
  care: '🤲',
  spell: '✨',
  quest: '⚔️',
  level: '⭐',
  evolution: '🐲',
  rest: '💤',
  item: '🎒',
  wake: '☀️',
};

function relTime(ts) {
  const diff = Math.max(0, (Date.now() - ts) / 1000);
  if (diff < 60) return `${Math.floor(diff)}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export default function Journal() {
  const journal = useGame((s) => s.journal);

  return (
    <div>
      <h2 className="text-xl font-semibold text-ink mb-3">Grove Log</h2>
      <div className="panel p-4 max-h-[60vh] overflow-y-auto no-scrollbar">
        {journal.length === 0 && (
          <div className="text-[13px] text-ink/55 italic">No entries yet. The grove is quiet.</div>
        )}
        <ol className="space-y-3">
          {journal.map((e) => (
            <li key={e.id} className="flex gap-3 items-start">
              <div className="text-lg emoji-pixel mt-0.5">{TYPE_ICON[e.type] || '🍂'}</div>
              <div className="flex-1 min-w-0">
                <div className="text-[13.5px] text-ink leading-snug">{e.text}</div>
                <div className="text-[10px] text-ink/45 font-medium mt-1">{relTime(e.ts)}</div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
