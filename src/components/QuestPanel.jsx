import React, { useEffect, useState } from 'react';
import { useGame } from '../store/gameStore.js';
import { QUESTS } from '../data/quests.js';

function fmtTime(sec) {
  sec = Math.max(0, Math.ceil(sec));
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}m ${s.toString().padStart(2, '0')}s`;
}

function difficultyChip(d) {
  if (d === 'Easy')   return { color: '#3F7D3A', bg: 'rgba(110,153,102,0.18)' };
  if (d === 'Medium') return { color: '#B45620', bg: 'rgba(255,138,76,0.18)' };
  return { color: '#A33A40', bg: 'rgba(255,126,115,0.20)' };
}

function ActiveQuest({ q, endsAt, onAbandon }) {
  const [, setTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTick((x) => x + 1), 500);
    return () => clearInterval(t);
  }, []);
  const now = Date.now();
  const total = q.duration;
  const remaining = Math.max(0, (endsAt - now) / 1000);
  const pct = ((total - remaining) / total) * 100;
  return (
    <div className="panel p-4 mb-3 shimmer-once">
      <div className="flex items-center justify-between mb-1">
        <div className="text-base font-semibold text-ink">{q.name}</div>
        <span className="chip">{q.difficulty}</span>
      </div>
      <p className="text-[13px] text-ink/75 mb-3">{q.narrative}</p>
      <div className="statbar">
        <div className="fill" style={{
          width: `${pct}%`,
          background: 'linear-gradient(90deg,#A9C99A,#6E9966)',
        }} />
      </div>
      <div className="flex items-center justify-between mt-2">
        <span className="text-[13px] text-ink/75">Returning in {fmtTime(remaining)}…</span>
        <button
          onClick={onAbandon}
          className="text-[11px] text-ink/55 hover:text-ink underline"
        >
          Call her back
        </button>
      </div>
    </div>
  );
}

export default function QuestPanel() {
  const stats = useGame((s) => s.stats);
  const activeQuest = useGame((s) => s.activeQuest);
  const startQuest = useGame((s) => s.startQuest);
  const abandonQuest = useGame((s) => s.abandonQuest);
  const currentQuests = useGame((s) => s.currentQuests);
  const questCycle = useGame((s) => s.questCycle);
  const slumber = useGame((s) => s.slumber);
  const quests = currentQuests();
  const activeFull = activeQuest && QUESTS.find((q) => q.id === activeQuest.questId);
  const refreshIn = Math.max(0, 30 * 60 - (Date.now() - questCycle.refreshedAt) / 1000);

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-xl font-semibold text-ink">Quests</h2>
        <span className="chip">Refresh in {fmtTime(refreshIn)}</span>
      </div>

      {activeFull && (
        <ActiveQuest q={activeFull} endsAt={activeQuest.endsAt} onAbandon={abandonQuest} />
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {quests.map((q) => {
          const meets = stats[q.requirement.stat] >= q.requirement.min;
          const disabled = !!activeQuest || !meets || slumber;
          const ds = difficultyChip(q.difficulty);
          const reqLabel = q.requirement.stat[0].toUpperCase() + q.requirement.stat.slice(1);
          return (
            <div key={q.id} className="panel p-4 flex flex-col">
              <div className="flex items-center justify-between mb-1">
                <div className="text-sm font-semibold text-ink">{q.name}</div>
                <span
                  className="chip"
                  style={{ color: ds.color, background: ds.bg }}
                >
                  {q.difficulty}
                </span>
              </div>
              <p className="text-[13px] text-ink/75 leading-snug mb-3 flex-1">{q.narrative}</p>
              <div className="flex flex-wrap gap-1.5 mb-3">
                <span className="chip">⏳ {fmtTime(q.duration)}</span>
                <span className="chip" style={meets ? {} : { color: '#A33A40', background: 'rgba(255,126,115,0.18)' }}>
                  Needs {reqLabel} {q.requirement.min}
                </span>
                <span className="chip">🎁 {q.reward.xp} XP {q.reward.item.icon}</span>
              </div>
              <button
                disabled={disabled}
                onClick={() => startQuest(q.id)}
                className="care-btn w-full"
              >
                {activeQuest ? 'Rosie is away' : meets ? 'Send Rosie' : 'Stat too low'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
