import React, { useEffect, useMemo } from 'react';
import { useGame } from '../store/gameStore.js';
import { STAGES } from '../data/stages.js';

function Sparkles({ count = 30 }) {
  const arr = useMemo(() =>
    new Array(count).fill(0).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 1.4,
    })), [count]);
  return (
    <>
      {arr.map(s => (
        <span key={s.id} className="sparkle"
          style={{
            left: `${s.x}%`, top: `${s.y}%`,
            animationDelay: `${s.delay}s`,
            background: '#fff',
            boxShadow:
              '2px 0 0 #FFD79A, 0 -2px 0 #FFD79A, -2px 0 0 #FFD79A, 0 2px 0 #FFD79A',
          }} />
      ))}
    </>
  );
}

export function EvolutionOverlay() {
  const evolutionPending = useGame((s) => s.evolutionPending);
  const confirmEvolution = useGame((s) => s.confirmEvolution);
  if (!evolutionPending) return null;
  const stage = STAGES[evolutionPending];

  return (
    <div className="overlay">
      <Sparkles count={48} />
      <div className="panel p-6 max-w-[360px] text-center relative">
        <div className="text-[100px] creature evolve emoji-pixel">
          {evolutionPending === 'flamewing' ? '🔥' : '🐲'}
        </div>
        <div className="text-lg font-semibold text-ink mt-2">
          Rosie has awakened
        </div>
        <div className="text-2xl font-bold text-accent mt-1">
          her {stage.name}!
        </div>
        <p className="text-sm text-ink/75 mt-3 italic">{stage.flavor}</p>
        <button className="care-btn care-btn-accent w-full mt-5" onClick={confirmEvolution}>
          Behold ✨
        </button>
      </div>
    </div>
  );
}

export function LevelUpToast() {
  const levelUpPending = useGame((s) => s.levelUpPending);
  const dismissLevelUp = useGame((s) => s.dismissLevelUp);
  const level = useGame((s) => s.level);

  useEffect(() => {
    if (!levelUpPending) return;
    const t = setTimeout(() => dismissLevelUp(), 2500);
    return () => clearTimeout(t);
  }, [levelUpPending, dismissLevelUp]);

  if (!levelUpPending) return null;
  return (
    <div className="fixed inset-x-0 top-6 z-40 flex justify-center pointer-events-none">
      <div className="panel px-4 py-2 flex items-center gap-2">
        <span className="text-2xl emoji-pixel">⭐</span>
        <span className="text-sm font-semibold text-ink">Level {level}!</span>
      </div>
    </div>
  );
}

export function QuestResultOverlay() {
  const result = useGame((s) => s.questResultPending);
  const dismiss = useGame((s) => s.dismissQuestResult);
  if (!result) return null;
  return (
    <div className="overlay" onClick={dismiss}>
      <div className="panel p-5 max-w-[360px] text-center" onClick={(e) => e.stopPropagation()}>
        <div className="text-5xl mb-1 emoji-pixel">{result.success ? '🎉' : '🍂'}</div>
        <div className="text-base font-semibold text-ink">
          {result.success ? 'Rosie returned!' : 'Rosie came home'}
        </div>
        <div className="text-[12px] text-ink/55 mt-0.5">{result.questName}</div>
        {result.success ? (
          <div className="mt-3 text-sm text-ink/75">
            <div>✨ +{result.reward.xp} XP</div>
            <div>🎁 {result.reward.item.icon} {result.reward.item.name} ×{result.reward.item.qty || 1}</div>
          </div>
        ) : (
          <div className="mt-3 text-sm text-ink/75">
            The grove felt off-key. (-10 Harmony)
          </div>
        )}
        <button className="care-btn w-full mt-4" onClick={dismiss}>Welcome home</button>
      </div>
    </div>
  );
}
