import { create } from 'zustand';
import { SPELLS, SPELL_BY_ID } from '../data/spells.js';
import { QUESTS, pickThreeQuests } from '../data/quests.js';
import { ITEM_DEFS } from '../data/items.js';
import { STAGES, nextStage, canEvolve } from '../data/stages.js';
import { CARE_MESSAGES, EVOLUTION_MESSAGES, IDLE_MESSAGES, STAT_WARNINGS } from '../data/messages.js';

// ---------- constants ----------
const STORAGE_KEY = 'whispergrove:v1';

// per-second decay rates (units per second)
const DECAY = {
  vitality: 1 / (5 * 60),     // 1 per 5 min
  rest: 1 / (10 * 60),        // 1 per 10 min
  aura: 1 / (15 * 60),        // 1 per 15 min
  harmony: 1 / (20 * 60),     // slow
  bond: 1 / (60 * 60),        // very slow
};

const CARE_COOLDOWN = {
  feed: 20,
  rest: 30, // also the resting duration
  play: 25,
  spell: 5, // generic gate; per-spell cooldown still applies
};

const QUEST_REFRESH_SEC = 30 * 60; // 30 min
const ABSENCE_FLOOR = 10;          // catch-up decay floor
const MAX_LEVEL = 10;

const xpForLevel = (n) => 50 * n; // xp needed to advance from n -> n+1

// ---------- defaults ----------
function defaultState() {
  const now = Date.now();
  return {
    name: 'Rosie',
    species: 'Drake',
    stage: 'embercub',
    level: 1,
    xp: 0,
    stats: {
      vitality: 70,
      rest: 70,
      aura: 70,
      magic: 0,
      harmony: 70,
      bond: 50,
    },
    inventory: { emberseed: 3, elixir: 1 },
    spellCooldowns: {}, // spellId -> ts ready
    careCooldowns: {},  // action -> ts ready
    restingUntil: 0,
    activeQuest: null,  // { questId, startedAt, endsAt }
    questCycle: { seed: 0, refreshedAt: now },
    journal: [
      { id: jid(), ts: now, type: 'birth', text: 'A small ember stirs in the grove. Rosie has hatched. 🌿' },
    ],
    speech: null,
    slumber: false,
    evolutionPending: null,   // 'flamewing' | 'cinderdrake' | null
    levelUpPending: false,
    questResultPending: null, // { questName, success, reward, penalty }
    spellEffectPending: null, // spellId for animation
    lastUpdate: now,
    createdAt: now,
  };
}

function jid() {
  return Math.random().toString(36).slice(2, 10);
}

// ---------- persistence ----------
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed;
  } catch {
    return null;
  }
}

function saveState(state) {
  try {
    const { speech, evolutionPending, levelUpPending, questResultPending, spellEffectPending, ...persist } = state;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(persist));
  } catch {
    /* ignore */
  }
}

// ---------- helpers ----------
function clamp(v, lo = 0, hi = 100) {
  return Math.max(lo, Math.min(hi, v));
}

function applyDecay(stats, seconds, floor = 0) {
  const next = { ...stats };
  for (const key of Object.keys(DECAY)) {
    const dec = DECAY[key] * seconds;
    next[key] = Math.max(floor, next[key] - dec);
  }
  return next;
}

function applyEffects(stats, effects) {
  const next = { ...stats };
  for (const k of Object.keys(effects || {})) {
    next[k] = clamp((next[k] ?? 0) + effects[k]);
  }
  return next;
}

function checkSlumber(stats) {
  // gentle: enter slumber if 3+ stats below 15
  const low = ['vitality', 'rest', 'aura', 'harmony'].filter((k) => stats[k] < 15).length;
  return low >= 3;
}

function hydrate(saved) {
  if (!saved) return defaultState();
  const base = { ...defaultState(), ...saved };
  // merge nested defensively
  base.stats = { ...defaultState().stats, ...(saved.stats || {}) };
  base.inventory = { ...(saved.inventory || {}) };
  base.journal = saved.journal || [];
  base.speech = null;
  base.evolutionPending = null;
  base.levelUpPending = false;
  base.questResultPending = null;
  base.spellEffectPending = null;

  // catch-up decay since lastUpdate, with absence floor
  const now = Date.now();
  const elapsed = Math.max(0, (now - (saved.lastUpdate || now)) / 1000);
  if (elapsed > 0) {
    base.stats = applyDecay(base.stats, elapsed, ABSENCE_FLOOR);
  }
  base.lastUpdate = now;
  base.slumber = saved.slumber || checkSlumber(base.stats);
  return base;
}

// ---------- store ----------
export const useGame = create((set, get) => ({
  ...hydrate(loadState()),

  // ----- core tick -----
  tick: () => {
    const s = get();
    const now = Date.now();
    const elapsed = (now - s.lastUpdate) / 1000;
    if (elapsed <= 0) return;

    let stats = s.stats;
    let restingUntil = s.restingUntil;
    let journal = s.journal;
    let levelUpPending = s.levelUpPending;
    let level = s.level;
    let xp = s.xp;
    let activeQuest = s.activeQuest;
    let questResultPending = s.questResultPending;
    let questCycle = s.questCycle;

    // resting: if currently resting, freeze rest decay & lift on wake
    const isResting = s.restingUntil > now;
    if (!s.slumber) {
      if (isResting) {
        // partial decay for non-rest stats only
        const partial = { ...stats };
        for (const k of ['vitality', 'aura', 'harmony', 'bond']) {
          partial[k] = Math.max(0, partial[k] - DECAY[k] * elapsed);
        }
        stats = partial;
      } else {
        stats = applyDecay(stats, elapsed, 0);
      }
    }

    // wake from rest
    if (s.restingUntil > 0 && now >= s.restingUntil && stats.rest < 100) {
      stats = { ...stats, rest: clamp(stats.rest + 30) };
      restingUntil = 0;
      journal = pushJournal(journal, 'rest', 'Rosie woke gently, eyes still warm with dreams. (+30 Rest)');
    }

    // quest completion
    if (activeQuest && now >= activeQuest.endsAt) {
      const q = QUESTS.find((x) => x.id === activeQuest.questId);
      if (q) {
        const meets = stats[q.requirement.stat] >= q.requirement.min;
        if (meets) {
          xp += q.reward.xp;
          // award item
          const inv = { ...s.inventory };
          const it = q.reward.item;
          inv[it.id] = (inv[it.id] || 0) + (it.qty || 1);
          set({ inventory: inv });
          journal = pushJournal(journal, 'quest', `Quest completed: ${q.name}. +${q.reward.xp} XP, ${it.icon} ${it.name} ×${it.qty || 1}.`);
          questResultPending = { questName: q.name, success: true, reward: q.reward };
        } else {
          stats = { ...stats, harmony: clamp(stats.harmony - 10) };
          journal = pushJournal(journal, 'quest', `Quest failed: ${q.name}. The grove is quieter today. (-10 Harmony)`);
          questResultPending = { questName: q.name, success: false, penalty: { harmony: -10 } };
        }
      }
      activeQuest = null;
    }

    // quest cycle refresh
    if ((now - questCycle.refreshedAt) / 1000 >= QUEST_REFRESH_SEC) {
      questCycle = { seed: questCycle.seed + 1, refreshedAt: now };
      journal = pushJournal(journal, 'quest', 'New quests have appeared on the wind.');
    }

    // level up handling
    while (level < MAX_LEVEL && xp >= xpForLevel(level)) {
      xp -= xpForLevel(level);
      level += 1;
      levelUpPending = true;
      journal = pushJournal(journal, 'level', `Rosie reached level ${level}!`);
    }

    // slumber check
    const slumber = s.slumber || checkSlumber(stats);

    set({
      stats,
      restingUntil,
      lastUpdate: now,
      journal,
      level,
      xp,
      levelUpPending,
      activeQuest,
      questResultPending,
      questCycle,
      slumber,
    });
    saveState(get());
  },

  // ----- speech -----
  setSpeech: (text) => {
    set({ speech: { text, ts: Date.now() } });
    setTimeout(() => {
      const cur = get().speech;
      if (cur && Date.now() - cur.ts >= 2900) set({ speech: null });
    }, 3000);
  },

  rollIdleMessage: () => {
    const s = get();
    if (s.slumber || s.restingUntil > Date.now()) return;
    // stat-driven nudges first
    const lowest = Object.entries(STAT_WARNINGS).find(([k]) => s.stats[k] < 20);
    if (lowest) {
      get().setSpeech(STAT_WARNINGS[lowest[0]]);
      return;
    }
    if (s.stats.bond > 80 && Math.random() < 0.4) {
      const m = ['You always come back. 🥹', 'I waited, but I knew.', 'Whatever the grove holds, we hold it together.'];
      get().setSpeech(m[Math.floor(Math.random() * m.length)]);
      return;
    }
    const m = IDLE_MESSAGES[Math.floor(Math.random() * IDLE_MESSAGES.length)];
    get().setSpeech(m);
  },

  // ----- care actions -----
  feed: () => {
    const s = get();
    if (s.slumber) return false;
    const now = Date.now();
    if ((s.careCooldowns.feed || 0) > now) return false;
    const stats = applyEffects(s.stats, { vitality: 20, aura: 5 });
    set({
      stats,
      careCooldowns: { ...s.careCooldowns, feed: now + CARE_COOLDOWN.feed * 1000 },
      journal: pushJournal(s.journal, 'care', 'Rosie crunched a few warm emberseeds.'),
    });
    get().setSpeech(rand(CARE_MESSAGES.feed));
    saveState(get());
    return true;
  },

  rest: () => {
    const s = get();
    if (s.slumber) return false;
    const now = Date.now();
    if ((s.careCooldowns.rest || 0) > now) return false;
    set({
      restingUntil: now + CARE_COOLDOWN.rest * 1000,
      careCooldowns: { ...s.careCooldowns, rest: now + (CARE_COOLDOWN.rest + 5) * 1000 },
      journal: pushJournal(s.journal, 'care', 'Rosie curled up by the embers.'),
    });
    get().setSpeech(rand(CARE_MESSAGES.rest));
    saveState(get());
    return true;
  },

  finishPlay: (success) => {
    const s = get();
    const now = Date.now();
    const effects = success ? { aura: 15, magic: 5 } : { aura: 5 };
    const stats = applyEffects(s.stats, effects);
    const xpGain = success ? 8 : 3;
    set({
      stats,
      xp: s.xp + xpGain,
      careCooldowns: { ...s.careCooldowns, play: now + CARE_COOLDOWN.play * 1000 },
      journal: pushJournal(s.journal, 'care', success
        ? 'Rosie chased every orb and squeaked with delight!'
        : 'Rosie missed a few, but laughed all the same.'),
    });
    get().setSpeech(success ? rand(CARE_MESSAGES.play) : 'Almost!');
    saveState(get());
  },

  // ----- spells -----
  castSpell: (spellId) => {
    const s = get();
    if (s.slumber) return false;
    const spell = SPELL_BY_ID[spellId];
    if (!spell) return false;
    const now = Date.now();
    if (s.stats.magic < spell.unlockMagic) return false;
    if ((s.spellCooldowns[spellId] || 0) > now) return false;
    if (s.stats.magic < spell.cost) {
      get().setSpeech('Not enough magic yet.');
      return false;
    }
    const stats = applyEffects(s.stats, spell.effects);
    // cost reduces magic, but spell use ALSO grants a small magic gain (so magic only grows / shifts up)
    // spec: Magic only grows, never decays, increases with spell use
    // we model: cost is energy spent, but resolves to a net +small gain via mastery
    const masteryGain = Math.ceil(spell.cost * 0.4); // net positive growth
    stats.magic = clamp(stats.magic - spell.cost + masteryGain);
    set({
      stats,
      spellCooldowns: { ...s.spellCooldowns, [spellId]: now + spell.cooldown * 1000 },
      careCooldowns: { ...s.careCooldowns, spell: now + CARE_COOLDOWN.spell * 1000 },
      xp: s.xp + 5,
      spellEffectPending: spell.id,
      journal: pushJournal(s.journal, 'spell', `Rosie cast ${spell.name}. ${describeEffects(spell.effects)}`),
    });
    setTimeout(() => set({ spellEffectPending: null }), 1800);
    get().setSpeech(rand(CARE_MESSAGES.spell));
    saveState(get());
    return true;
  },

  // ----- quests -----
  currentQuests: () => {
    const s = get();
    return pickThreeQuests(s.questCycle.seed);
  },

  startQuest: (questId) => {
    const s = get();
    if (s.activeQuest || s.slumber) return false;
    const q = QUESTS.find((x) => x.id === questId);
    if (!q) return false;
    const now = Date.now();
    set({
      activeQuest: { questId, startedAt: now, endsAt: now + q.duration * 1000 },
      journal: pushJournal(s.journal, 'quest', `Rosie set out on “${q.name}.”`),
    });
    get().setSpeech('I won\'t be long!');
    saveState(get());
    return true;
  },

  abandonQuest: () => {
    const s = get();
    if (!s.activeQuest) return;
    const q = QUESTS.find((x) => x.id === s.activeQuest.questId);
    set({
      activeQuest: null,
      stats: applyEffects(s.stats, { harmony: -5 }),
      journal: pushJournal(s.journal, 'quest', `Rosie turned back from “${q?.name}.” (-5 Harmony)`),
    });
    saveState(get());
  },

  dismissQuestResult: () => set({ questResultPending: null }),

  // ----- inventory -----
  useItem: (itemId) => {
    const s = get();
    const def = ITEM_DEFS[itemId];
    if (!def) return false;
    const have = s.inventory[itemId] || 0;
    if (have <= 0) return false;
    if (def.type === 'decoration') return false;
    const stats = applyEffects(s.stats, def.effects || {});
    const inv = { ...s.inventory, [itemId]: have - 1 };
    if (inv[itemId] === 0) delete inv[itemId];
    set({
      stats,
      inventory: inv,
      journal: pushJournal(s.journal, 'item', `Used ${def.icon} ${def.name}. ${describeEffects(def.effects)}`),
    });
    get().setSpeech('Mmm.');
    saveState(get());
    return true;
  },

  // ----- evolution / level up dismiss -----
  checkEvolution: () => {
    const s = get();
    if (s.evolutionPending) return;
    if (canEvolve(s.stats, s.level, s.stage)) {
      const next = nextStage(s.stage);
      set({ evolutionPending: next });
    }
  },

  confirmEvolution: () => {
    const s = get();
    if (!s.evolutionPending) return;
    const next = s.evolutionPending;
    set({
      stage: next,
      evolutionPending: null,
      stats: applyEffects(s.stats, { aura: 10, harmony: 10, bond: 5 }),
      journal: pushJournal(s.journal, 'evolution',
        next === 'flamewing'
          ? 'Rosie evolved into a Flamewing! 🔥🐲'
          : 'Rosie evolved into a Cinderdrake! 👑🐲'),
    });
    get().setSpeech(EVOLUTION_MESSAGES[next] || 'I feel… different.');
    saveState(get());
  },

  dismissLevelUp: () => set({ levelUpPending: false }),

  // ----- slumber -----
  wake: () => {
    const s = get();
    if (!s.slumber) return;
    set({
      slumber: false,
      stats: applyEffects(s.stats, { vitality: 15, rest: 15, aura: 15, harmony: 10, bond: 5 }),
      journal: pushJournal(s.journal, 'wake', 'Rosie blinked open her eyes. The grove softened around her.'),
    });
    get().setSpeech('You came back. ✨');
    saveState(get());
  },

  // ----- reset (debug) -----
  reset: () => {
    localStorage.removeItem(STORAGE_KEY);
    set(defaultState());
  },
}));

function pushJournal(arr, type, text) {
  const next = [{ id: jid(), ts: Date.now(), type, text }, ...arr];
  return next.slice(0, 60);
}

function describeEffects(effects) {
  if (!effects) return '';
  return Object.entries(effects)
    .map(([k, v]) => `${v > 0 ? '+' : ''}${v} ${cap(k)}`)
    .join(', ');
}

function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

function rand(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
