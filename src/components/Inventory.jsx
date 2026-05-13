import React from 'react';
import { useGame } from '../store/gameStore.js';
import { ITEM_DEFS } from '../data/items.js';

export default function Inventory() {
  const inventory = useGame((s) => s.inventory);
  const useItem = useGame((s) => s.useItem);

  const items = Object.entries(inventory)
    .map(([id, qty]) => ({ id, qty, def: ITEM_DEFS[id] }))
    .filter((x) => x.def);

  const food = items.filter((i) => i.def.type === 'food');
  const elixirs = items.filter((i) => i.def.type === 'elixir');
  const decor = items.filter((i) => i.def.type === 'decoration');

  return (
    <div>
      <h2 className="text-xl font-semibold text-ink mb-3">Satchel</h2>

      <Section title="Food" icon="🍖">
        {food.length === 0
          ? <Empty>No food gathered yet.</Empty>
          : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {food.map((it) => <ItemCard key={it.id} item={it} onUse={() => useItem(it.id)} />)}
            </div>
          )}
      </Section>

      <Section title="Elixirs" icon="🧪">
        {elixirs.length === 0
          ? <Empty>The vials are empty for now.</Empty>
          : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {elixirs.map((it) => <ItemCard key={it.id} item={it} onUse={() => useItem(it.id)} />)}
            </div>
          )}
      </Section>

      <Section title="Treasures" icon="🌿">
        {decor.length === 0
          ? <Empty>No keepsakes yet.</Empty>
          : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              {decor.map((it) => <ItemCard key={it.id} item={it} />)}
            </div>
          )}
      </Section>
    </div>
  );
}

function Section({ title, icon, children }) {
  return (
    <div className="mb-5">
      <div className="label-eyebrow mb-2 flex items-center gap-1.5">
        <span className="text-base">{icon}</span>
        {title}
      </div>
      {children}
    </div>
  );
}

function Empty({ children }) {
  return <div className="panel thin p-3 text-[13px] text-ink/55 italic">{children}</div>;
}

function ItemCard({ item, onUse }) {
  const { def, qty } = item;
  return (
    <div className="panel p-3 flex items-center gap-3">
      <div className="icon-soft text-xl emoji-pixel">{def.icon}</div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-ink">{def.name}</h3>
          <span className="chip">×{qty}</span>
        </div>
        <p className="text-[13px] text-ink/70 leading-snug mt-0.5">{def.description}</p>
      </div>
      {onUse && (
        <button className="care-btn px-3 py-2 text-[11px]" onClick={onUse}>Use</button>
      )}
    </div>
  );
}
