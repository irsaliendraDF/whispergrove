import React, { useEffect, useState } from 'react';
import { useGame } from '../store/gameStore.js';
import { SPELLS } from '../data/spells.js';

function CooldownLabel({ readyAt }) {
  const [, setTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTick((x) => x + 1), 500);
    return () => clearInterval(t);
  }, []);
  const now = Date.now();
  if (!readyAt || readyAt <= now) return null;
  const remaining = Math.ceil((readyAt - now) / 1000);
  return <span className="chip">⏳ {fmtTime(remaining)}</span>;
}

function fmtTime(sec) {
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60), s = sec % 60;
  return `${m}m ${s.toString().padStart(2, '0')}s`;
}

function describeEffects(effects) {
  return Object.entries(effects)
    .map(([k, v]) => `${v > 0 ? '+' : ''}${v} ${cap(k)}`)
    .join(', ');
}
function cap(s) { return s[0].toUpperCase() + s.slice(1); }

export default function SpellPanel() {
  const stats = useGame((s) => s.stats);
  const cooldowns = useGame((s) => s.spellCooldowns);
  const cast = useGame((s) => s.castSpell);

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-xl font-semibold text-ink">Spellbook</h2>
        <span className="chip">🔮 Magic {Math.round(stats.magic)}</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {SPELLS.map((spell) => {
          const unlocked = stats.magic >= spell.unlockMagic;
          const cd = cooldowns[spell.id] || 0;
          const onCd = cd > Date.now();
          const canAfford = stats.magic >= spell.cost;
          const disabled = !unlocked || onCd || !canAfford;
          return (
            <div
              key={spell.id}
              className={`panel p-4 flex gap-3 items-start ${!unlocked ? 'opacity-60' : ''}`}
            >
              <div className="icon-soft text-xl emoji-pixel">
                {unlocked ? spell.icon : '🔒'}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <h3 className="text-sm font-semibold text-ink">{spell.name}</h3>
                  {!unlocked && <span className="chip">Magic {spell.unlockMagic}+</span>}
                </div>
                <p className="text-[13px] text-ink/75 leading-snug">{spell.description}</p>
                <div className="flex flex-wrap items-center gap-1.5 mt-2">
                  <span className="chip">Cost {spell.cost}</span>
                  <span className="chip">{describeEffects(spell.effects)}</span>
                  <CooldownLabel readyAt={cd} />
                </div>
                <button
                  disabled={disabled}
                  onClick={() => cast(spell.id)}
                  className="care-btn w-full mt-3"
                >
                  Cast
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
