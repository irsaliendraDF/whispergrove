import React, { useEffect, useState } from 'react';
import { useGame } from './store/gameStore.js';

import HeaderCard from './components/HeaderCard.jsx';
import Habitat from './components/Habitat.jsx';
import StatBars from './components/StatBars.jsx';
import CareActions from './components/CareActions.jsx';
import SpellPanel from './components/SpellPanel.jsx';
import QuestPanel from './components/QuestPanel.jsx';
import Inventory from './components/Inventory.jsx';
import Journal from './components/Journal.jsx';
import { EvolutionOverlay, LevelUpToast, QuestResultOverlay } from './components/Overlays.jsx';

const TABS = [
  { id: 'home',      label: 'Home' },
  { id: 'quests',    label: 'Quests' },
  { id: 'spells',    label: 'Spells' },
  { id: 'inventory', label: 'Bag' },
  { id: 'journal',   label: 'Log' },
];

export default function App() {
  const tick = useGame((s) => s.tick);
  const rollIdleMessage = useGame((s) => s.rollIdleMessage);
  const checkEvolution = useGame((s) => s.checkEvolution);
  const stats = useGame((s) => s.stats);

  const [tab, setTab] = useState('home');

  useEffect(() => {
    tick();
    const t = setInterval(() => tick(), 1000);
    return () => clearInterval(t);
  }, [tick]);

  useEffect(() => {
    const t = setInterval(() => rollIdleMessage(), 30_000);
    return () => clearInterval(t);
  }, [rollIdleMessage]);

  useEffect(() => {
    checkEvolution();
  }, [checkEvolution, stats.magic, stats.harmony, stats.bond]);

  return (
    <div className="parchment min-h-screen w-full">
      <div className="mx-auto w-full max-w-[1240px] px-4 pt-4 pb-4">

        {/* Top bar: title + tabs */}
        <header className="panel mb-3 px-4 py-2.5 flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2 mr-auto">
            <span className="text-xl">🌿</span>
            <span className="text-base font-semibold text-ink leading-none">WhisperGrove</span>
            <span className="text-[10px] text-ink/40 font-medium tracking-wide ml-1">v0.1</span>
          </div>
          <nav className="flex gap-1 flex-wrap">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`tab-pill ${tab === t.id ? 'active' : ''}`}
              >
                {t.label}
              </button>
            ))}
          </nav>
        </header>

        {/*
          Desktop:
            [ Stats sidebar (rowspan 2) | Habitat       ]
            [                           | Care row      ]
          Mobile (single column):
            Habitat → Stats sidebar → Care
        */}
        <div className="grid grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)] gap-3">

          {/* LEFT SIDEBAR — stats, spans both rows on desktop */}
          <aside className="order-2 lg:order-1 lg:row-span-2 flex flex-col gap-3 min-w-0">
            <HeaderCard />
            <div className="panel p-4 flex flex-col lg:flex-1">
              <div className="flex items-center justify-between mb-3">
                <div className="label-eyebrow">Stats</div>
                <MoodReadout stats={stats} />
              </div>
              <StatBars stats={stats} />
            </div>
          </aside>

          {/* TOP RIGHT — habitat */}
          <section className="order-1 lg:order-2 lg:col-start-2 lg:row-start-1 min-w-0">
            <Habitat />
          </section>

          {/* BOTTOM RIGHT — care row */}
          <aside className="order-3 lg:order-3 lg:col-start-2 lg:row-start-2 min-w-0">
            <div className="panel p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="label-eyebrow">Care</div>
                <span className="text-[11px] text-ink/45">Tap an action to tend Rosie</span>
              </div>
              <CareActions onOpenSpells={() => setTab('spells')} />
            </div>
          </aside>
        </div>

        {/* Tab content (only when not on Home) */}
        {tab !== 'home' && (
          <div className="mt-4">
            {tab === 'quests'    && <QuestPanel />}
            {tab === 'spells'    && <SpellPanel />}
            {tab === 'inventory' && <Inventory />}
            {tab === 'journal'   && <Journal />}
          </div>
        )}

        <LevelUpToast />
        <EvolutionOverlay />
        <QuestResultOverlay />
      </div>
    </div>
  );
}

function MoodReadout({ stats }) {
  const mood =
    stats.aura > 75 && stats.vitality > 50 ? { label: 'Glowing', color: '#FF6B35', bg: 'rgba(255,107,53,0.10)' }
      : Math.min(stats.vitality, stats.aura, stats.harmony) < 25 ? { label: 'Wilting', color: '#7E6BBF', bg: 'rgba(126,107,191,0.12)' }
        : { label: 'Cozy', color: '#6E9966', bg: 'rgba(110,153,102,0.12)' };
  return (
    <span
      className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full"
      style={{ color: mood.color, background: mood.bg }}
    >
      {mood.label}
    </span>
  );
}
