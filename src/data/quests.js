// Real-time durations (seconds): Easy 120, Medium 300, Hard 600
export const QUESTS = [
  // ---- EASY ----
  {
    id: 'q_emberglade',
    name: 'The Emberglade Stroll',
    difficulty: 'Easy',
    duration: 120,
    requirement: { stat: 'vitality', min: 30 },
    narrative:
      'A short wander among the ember-blossoms. Rosie waddles after fireflies and learns the names of three small stones.',
    reward: { xp: 25, item: { id: 'emberseed', name: 'Emberseed', icon: '🌰', type: 'food', qty: 2 } },
  },
  {
    id: 'q_moonberry',
    name: 'Moonberry Patch',
    difficulty: 'Easy',
    duration: 120,
    requirement: { stat: 'aura', min: 35 },
    narrative:
      'A grove glows silver under moon-fruit. Rosie nibbles politely and brings home a pawful for later.',
    reward: { xp: 30, item: { id: 'moonberry', name: 'Moonberry', icon: '🫐', type: 'food', qty: 2 } },
  },
  {
    id: 'q_whispering_brook',
    name: 'The Whispering Brook',
    difficulty: 'Easy',
    duration: 120,
    requirement: { stat: 'rest', min: 30 },
    narrative:
      'A brook that gossips like an aunt. Rosie listens for an hour and comes back smelling of mint and old stories.',
    reward: { xp: 25, item: { id: 'leaf_charm', name: 'Leaf Charm', icon: '🍃', type: 'decoration', qty: 1 } },
  },
  // ---- MEDIUM ----
  {
    id: 'q_ashen_trail',
    name: 'The Ashen Trail',
    difficulty: 'Medium',
    duration: 300,
    requirement: { stat: 'vitality', min: 50 },
    narrative:
      'A path of warm grey ash leads up the hill. Rosie tracks the warmth of an old wildfire and finds a glowing relic.',
    reward: { xp: 60, item: { id: 'elixir', name: 'Sunfire Elixir', icon: '🧪', type: 'elixir', qty: 1 } },
  },
  {
    id: 'q_sunken_lantern',
    name: 'The Sunken Lantern',
    difficulty: 'Medium',
    duration: 300,
    requirement: { stat: 'magic', min: 15 },
    narrative:
      'Beneath a still pool sits a lantern that never went out. Rosie dives, breathes a careful flame, and brings back a spell scroll.',
    reward: { xp: 55, item: { id: 'spell_scroll', name: 'Spell Scroll', icon: '📜', type: 'decoration', qty: 1 } },
  },
  {
    id: 'q_hollow_bell',
    name: 'The Hollow Bell',
    difficulty: 'Medium',
    duration: 300,
    requirement: { stat: 'harmony', min: 40 },
    narrative:
      'A bronze bell hangs in a hollow tree. Rosie warms it with a sigh and the grove tunes itself to her.',
    reward: { xp: 60, item: { id: 'emberseed', name: 'Emberseed', icon: '🌰', type: 'food', qty: 3 } },
  },
  // ---- HARD ----
  {
    id: 'q_kiln_caves',
    name: 'The Kiln Caves',
    difficulty: 'Hard',
    duration: 600,
    requirement: { stat: 'magic', min: 30 },
    narrative:
      'Old drake-tunnels still warm with memory. Rosie sings to the walls and finds a stone that hums when held.',
    reward: { xp: 120, item: { id: 'glow_stone', name: 'Glow Stone', icon: '💎', type: 'decoration', qty: 1 } },
  },
  {
    id: 'q_starfall_ridge',
    name: 'Starfall Ridge',
    difficulty: 'Hard',
    duration: 600,
    requirement: { stat: 'aura', min: 60 },
    narrative:
      'Where the stars come close to listen. Rosie lifts her snout and a falling star coils itself around her horn.',
    reward: { xp: 130, item: { id: 'star_dust', name: 'Star Dust', icon: '✨', type: 'elixir', qty: 1 } },
  },
  {
    id: 'q_wyrmsong_vale',
    name: 'Wyrmsong Vale',
    difficulty: 'Hard',
    duration: 600,
    requirement: { stat: 'bond', min: 60 },
    narrative:
      'A valley where every drake who ever loved is remembered in song. Rosie joins her small voice to the chorus.',
    reward: { xp: 150, item: { id: 'heart_ember', name: 'Heart Ember', icon: '❤️‍🔥', type: 'elixir', qty: 1 } },
  },
];

export function pickThreeQuests(seed) {
  // deterministic: rotate by seed
  const easy = QUESTS.filter((q) => q.difficulty === 'Easy');
  const med = QUESTS.filter((q) => q.difficulty === 'Medium');
  const hard = QUESTS.filter((q) => q.difficulty === 'Hard');
  const pick = (arr, off) => arr[(off + arr.length) % arr.length];
  return [pick(easy, seed), pick(med, seed + 1), pick(hard, seed + 2)];
}
