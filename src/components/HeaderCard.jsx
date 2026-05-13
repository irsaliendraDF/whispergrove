import React from 'react';
import { useGame } from '../store/gameStore.js';
import { STAGES } from '../data/stages.js';

const xpForLevel = (n) => 50 * n;

export default function HeaderCard() {
  const name = useGame((s) => s.name);
  const stage = useGame((s) => s.stage);
  const level = useGame((s) => s.level);
  const xp = useGame((s) => s.xp);
  const stageDef = STAGES[stage];
  const need = xpForLevel(level);
  const pct = Math.min(100, Math.round((xp / need) * 100));

  return (
    <div className="panel p-4">
      <div className="flex items-center gap-3">
        <div className="icon-soft text-xl">
          {stage === 'embercub' ? '🥚' : stage === 'flamewing' ? '🔥' : '👑'}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-base font-semibold text-ink leading-tight truncate">{name}</div>
          <div className="text-[11px] text-ink/55 mt-0.5">{stageDef.name}</div>
        </div>
        <div className="text-right">
          <div className="text-[10px] uppercase tracking-wider text-ink/45 font-semibold">Level</div>
          <div className="text-base font-semibold text-accent leading-none">{level}</div>
        </div>
      </div>
      <div className="mt-3">
        <div className="statbar">
          <div className="fill" style={{
            width: `${pct}%`,
            background: 'linear-gradient(90deg,#FFD79A,#FF8A4C)',
          }} />
        </div>
        <div className="flex justify-between mt-1 text-[10px] text-ink/45 font-medium">
          <span>XP</span>
          <span className="tabular-nums">{xp}/{need}</span>
        </div>
      </div>
    </div>
  );
}
