import React, { useEffect, useRef, useState } from 'react';
import { useGame } from '../store/gameStore.js';

function Cooldown({ readyAt, total }) {
  const [, setTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTick((x) => x + 1), 250);
    return () => clearInterval(t);
  }, []);
  const now = Date.now();
  if (!readyAt || readyAt <= now) return null;
  const remaining = (readyAt - now) / 1000;
  const pct = Math.min(100, ((total - remaining) / total) * 100);
  return (
    <>
      <div className="ring"><div className="fill" style={{ width: `${pct}%` }} /></div>
      <div className="absolute right-2 top-1.5 text-[9px] text-ink/55 font-medium tabular-nums">
        {Math.ceil(remaining)}s
      </div>
    </>
  );
}

function PlayMiniGame({ onResult, onClose }) {
  const [orbs, setOrbs] = useState(() =>
    new Array(3).fill(0).map((_, i) => ({
      id: i,
      x: 15 + Math.random() * 70,
      y: 20 + Math.random() * 60,
      popped: false,
    }))
  );
  const [timeLeft, setTimeLeft] = useState(5);
  const startedAt = useRef(Date.now());
  const finished = useRef(false);

  useEffect(() => {
    const t = setInterval(() => {
      const elapsed = (Date.now() - startedAt.current) / 1000;
      const left = Math.max(0, 5 - elapsed);
      setTimeLeft(left);
      if (left <= 0 && !finished.current) {
        finished.current = true;
        const success = orbs.every((o) => o.popped);
        onResult(success);
      }
    }, 100);
    return () => clearInterval(t);
  }, [orbs, onResult]);

  function popOrb(id) {
    setOrbs((prev) => {
      const next = prev.map((o) => (o.id === id ? { ...o, popped: true } : o));
      if (next.every((o) => o.popped) && !finished.current) {
        finished.current = true;
        setTimeout(() => onResult(true), 280);
      }
      return next;
    });
  }

  return (
    <div className="overlay" onClick={onClose}>
      <div
        className="panel relative w-[360px] max-w-[92vw] p-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="text-sm font-semibold text-ink">Catch the orbs!</div>
          <span className="chip accent tabular-nums">{timeLeft.toFixed(1)}s</span>
        </div>
        <div
          className="relative w-full h-[280px] overflow-hidden rounded-xl"
          style={{
            background: 'linear-gradient(180deg, #FFF1D6, #FFD9A8)',
            border: '1px solid rgba(42,31,24,0.10)',
          }}
        >
          {orbs.map((o) => (
            <div
              key={o.id}
              className={`orb ${o.popped ? 'popped' : ''}`}
              style={{ left: `${o.x}%`, top: `${o.y}%` }}
              onClick={() => !o.popped && popOrb(o.id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function CareActions({ onOpenSpells }) {
  const feed = useGame((s) => s.feed);
  const rest = useGame((s) => s.rest);
  const finishPlay = useGame((s) => s.finishPlay);
  const careCooldowns = useGame((s) => s.careCooldowns);
  const restingUntil = useGame((s) => s.restingUntil);
  const slumber = useGame((s) => s.slumber);
  const wake = useGame((s) => s.wake);

  const [playing, setPlaying] = useState(false);
  const [, setTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTick((x) => x + 1), 500);
    return () => clearInterval(t);
  }, []);

  const now = Date.now();
  const isResting = restingUntil > now;

  if (slumber) {
    return (
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <p className="text-sm text-ink/75 flex-1 text-center sm:text-left">
          Rosie has drifted into a gentle slumber. A soft nudge will bring her back.
        </p>
        <button
          className="care-btn care-btn-accent w-full sm:w-auto sm:px-6 py-3"
          onClick={() => wake()}
        >
          ✨ Wake Rosie
        </button>
      </div>
    );
  }

  const buttons = [
    {
      id: 'feed', icon: '🍖', label: 'Feed',
      onClick: () => feed(),
      ready: (careCooldowns.feed || 0) <= now,
      readyAt: careCooldowns.feed, total: 20, disabled: isResting,
    },
    {
      id: 'rest', icon: '🌙', label: isResting ? 'Sleeping' : 'Rest',
      onClick: () => rest(),
      ready: !isResting && (careCooldowns.rest || 0) <= now,
      readyAt: isResting ? restingUntil : careCooldowns.rest,
      total: isResting ? 30 : 35, disabled: false,
    },
    {
      id: 'play', icon: '🎮', label: 'Play',
      onClick: () => setPlaying(true),
      ready: (careCooldowns.play || 0) <= now && !isResting,
      readyAt: careCooldowns.play, total: 25, disabled: isResting,
    },
    {
      id: 'spell', icon: '🪄', label: 'Cast',
      onClick: () => onOpenSpells(),
      ready: !isResting, readyAt: 0, total: 5, disabled: isResting,
    },
  ];

  return (
    <>
      <div className="grid grid-cols-4 gap-2.5">
        {buttons.map((b) => (
          <button
            key={b.id}
            disabled={b.disabled || !b.ready}
            onClick={b.onClick}
            className="care-btn flex flex-col items-center justify-center py-3"
          >
            <span className="text-2xl emoji-pixel leading-none mb-1.5">{b.icon}</span>
            <span>{b.label}</span>
            <Cooldown readyAt={b.readyAt} total={b.total} />
          </button>
        ))}
      </div>
      {playing && (
        <PlayMiniGame
          onResult={(success) => {
            finishPlay(success);
            setPlaying(false);
          }}
          onClose={() => {
            finishPlay(false);
            setPlaying(false);
          }}
        />
      )}
    </>
  );
}
