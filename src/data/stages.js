export const STAGES = {
  embercub: {
    id: 'embercub',
    name: 'Embercub',
    emoji: '🐉',
    size: 'text-[110px]',
    hue: 'from-ember-300 via-ember-100 to-parchment-100',
    glow: 'rgba(255,138,76,0.45)',
    flavor: 'A small ember stirs in the grove. Rosie has hatched. 🌿',
  },
  flamewing: {
    id: 'flamewing',
    name: 'Flamewing',
    emoji: '🔥🐲',
    size: 'text-[130px]',
    hue: 'from-ember-500 via-ember-300 to-coral-300',
    glow: 'rgba(255,90,42,0.6)',
    flavor: 'Rosie has awakened her wings. Smoke and lullabies trail behind her.',
  },
  cinderdrake: {
    id: 'cinderdrake',
    name: 'Cinderdrake',
    emoji: '👑🐲',
    size: 'text-[150px]',
    hue: 'from-twilight-500 via-ember-500 to-ember-300',
    glow: 'rgba(126,107,191,0.6)',
    flavor: 'A sovereign of cinder and starlight. Rosie has come home to herself.',
  },
};

export const STAGE_ORDER = ['embercub', 'flamewing', 'cinderdrake'];

export function nextStage(current) {
  const i = STAGE_ORDER.indexOf(current);
  return i >= 0 && i < STAGE_ORDER.length - 1 ? STAGE_ORDER[i + 1] : null;
}

export function canEvolve(stats, level, stage) {
  if (stage === 'embercub') {
    return level >= 5 && stats.magic > 40 && stats.harmony > 60;
  }
  if (stage === 'flamewing') {
    return level >= 10 && stats.magic > 75 && stats.bond > 80;
  }
  return false;
}
