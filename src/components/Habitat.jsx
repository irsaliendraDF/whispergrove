import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useGame } from '../store/gameStore.js';
import { STAGES } from '../data/stages.js';

/* ------------- pixel scenery ------------- */

const SKY_PALETTE = {
  dawn:    ['#FFD7A7', '#FFB996', '#F88A75', '#9B6F8E'],
  morning: ['#FFE7B5', '#FFD08A', '#FFAE72', '#E58460'],
  day:     ['#F8E1A0', '#F5C77E', '#EFA86A', '#D38760'],
  dusk:    ['#F4A47C', '#E47080', '#A35592', '#523770'],
  evening: ['#3F3576', '#322A6A', '#241F52', '#15123A'],
  night:   ['#1B1A45', '#13123A', '#0E0E2C', '#070620'],
};

function phaseFor(hour) {
  if (hour >= 5 && hour < 8) return 'dawn';
  if (hour >= 8 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'day';
  if (hour >= 17 && hour < 20) return 'dusk';
  if (hour >= 20 && hour < 23) return 'evening';
  return 'night';
}

function PixelSky({ phase }) {
  const [a, b, c, d] = SKY_PALETTE[phase];
  return (
    <div
      className="absolute inset-0"
      style={{
        background:
          `linear-gradient(180deg,
            ${a} 0%, ${a} 28%,
            ${b} 28%, ${b} 52%,
            ${c} 52%, ${c} 78%,
            ${d} 78%, ${d} 100%)`,
        transition: 'background 1s linear',
      }}
    />
  );
}

function PixelSun() {
  // 6x6 pixel sun
  return (
    <svg
      viewBox="0 0 6 6"
      width="40" height="40"
      shapeRendering="crispEdges"
      className="absolute sun-pulse"
      style={{ top: 8, right: 12, filter: 'drop-shadow(0 0 6px rgba(255,210,80,0.8))' }}
    >
      <rect x="2" y="0" width="2" height="1" fill="#FFE066" />
      <rect x="1" y="1" width="4" height="1" fill="#FFD23F" />
      <rect x="0" y="2" width="6" height="2" fill="#FFC60A" />
      <rect x="1" y="4" width="4" height="1" fill="#FFD23F" />
      <rect x="2" y="5" width="2" height="1" fill="#FFE066" />
      {/* highlight pixels */}
      <rect x="2" y="2" width="1" height="1" fill="#FFF1A6" />
    </svg>
  );
}

function PixelMoon() {
  return (
    <svg
      viewBox="0 0 6 6"
      width="36" height="36"
      shapeRendering="crispEdges"
      className="absolute"
      style={{ top: 8, right: 14, filter: 'drop-shadow(0 0 8px rgba(245,235,210,0.6))' }}
    >
      <rect x="2" y="0" width="2" height="1" fill="#F0E5C4" />
      <rect x="1" y="1" width="4" height="1" fill="#F0E5C4" />
      <rect x="0" y="2" width="6" height="2" fill="#F0E5C4" />
      <rect x="1" y="4" width="4" height="1" fill="#F0E5C4" />
      <rect x="2" y="5" width="2" height="1" fill="#F0E5C4" />
      {/* craters */}
      <rect x="3" y="2" width="1" height="1" fill="#C8BD9E" />
      <rect x="2" y="3" width="1" height="1" fill="#C8BD9E" />
    </svg>
  );
}

function PixelCloud({ top, delay = 0, slow = false }) {
  return (
    <div
      className={`cloud-drift ${slow ? 'slow' : ''} absolute`}
      style={{ top, left: 0, animationDelay: `${delay}s` }}
    >
      <svg viewBox="0 0 14 6" width="56" height="24" shapeRendering="crispEdges">
        <rect x="3" y="1" width="3" height="1" fill="#FFFDF6" />
        <rect x="2" y="2" width="6" height="1" fill="#FFFDF6" />
        <rect x="1" y="3" width="9" height="1" fill="#FFFDF6" />
        <rect x="0" y="4" width="11" height="1" fill="#F2E8D2" />
        <rect x="6" y="2" width="3" height="1" fill="#FFFDF6" />
        <rect x="9" y="3" width="3" height="1" fill="#FFFDF6" />
      </svg>
    </div>
  );
}

function PixelHills() {
  return (
    <svg
      viewBox="0 0 100 60" preserveAspectRatio="none"
      className="absolute bottom-0 left-0 w-full h-full"
      shapeRendering="crispEdges"
    >
      {/* far hills (atmospheric) */}
      <polygon
        points="0,42 0,36 8,36 8,34 18,34 18,32 28,32 28,30 38,30 38,32 46,32 46,30 56,30 56,32 64,32 64,30 76,30 76,32 86,32 86,34 94,34 94,32 100,32 100,42"
        fill="#5E7A6F" opacity="0.55"
      />
      {/* mid hills */}
      <polygon
        points="0,52 0,42 6,42 6,40 14,40 14,42 20,42 20,38 30,38 30,40 36,40 36,38 44,38 44,42 52,42 52,38 60,38 60,40 70,40 70,42 78,42 78,38 86,38 86,40 94,40 94,42 100,42 100,52"
        fill="#3F5A38"
      />
      {/* front hill */}
      <polygon
        points="0,60 0,48 8,48 8,46 18,46 18,44 28,44 28,46 36,46 36,44 46,44 46,46 52,46 52,44 62,44 62,46 70,46 70,44 80,44 80,46 88,46 88,44 100,44 100,60"
        fill="#2C3F22"
      />
      {/* ground band */}
      <rect x="0" y="55" width="100" height="5" fill="#1F2A18" />
    </svg>
  );
}

function PixelGrass({ count = 14 }) {
  const arr = useMemo(() =>
    new Array(count).fill(0).map((_, i) => ({
      id: i,
      x: 4 + Math.random() * 92,
      h: 4 + Math.floor(Math.random() * 3),
      shade: Math.random() < 0.5 ? '#8FB872' : '#6E9966',
    })), [count]);
  return (
    <>
      {arr.map((g) => (
        <span
          key={g.id}
          style={{
            position: 'absolute',
            bottom: '6%',
            left: `${g.x}%`,
            width: 2, height: g.h,
            background: g.shade,
            boxShadow: `0 -1px 0 #BCD79F`,
            imageRendering: 'pixelated',
          }}
        />
      ))}
    </>
  );
}

function Embers({ count = 12 }) {
  const arr = useMemo(() =>
    new Array(count).fill(0).map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 4,
      duration: 5 + Math.random() * 4,
      dx: -10 + Math.random() * 20,
      tier: Math.random() < 0.3 ? 's2' : Math.random() < 0.5 ? 's3' : '',
    })), [count]);
  return (
    <>
      {arr.map(e => (
        <span
          key={e.id}
          className={`ember ${e.tier}`}
          style={{
            left: `${e.left}%`,
            bottom: '-8px',
            animationDuration: `${e.duration}s`,
            animationDelay: `${e.delay}s`,
            ['--dx']: `${e.dx}px`,
          }}
        />
      ))}
    </>
  );
}

function Stars({ count = 30 }) {
  const arr = useMemo(() =>
    new Array(count).fill(0).map((_, i) => ({
      id: i,
      top: Math.random() * 55,
      left: Math.random() * 100,
      delay: Math.random() * 4,
    })), [count]);
  return (
    <>
      {arr.map(s => (
        <span
          key={s.id}
          className="star"
          style={{ top: `${s.top}%`, left: `${s.left}%`, animationDelay: `${s.delay}s` }}
        />
      ))}
    </>
  );
}

function FloatingZs() {
  return (
    <>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="zzz"
          style={{
            right: `${22 + i * 6}%`,
            top: `${24 + i * 4}%`,
            animationDelay: `${i * 0.7}s`,
          }}
        >
          Z
        </span>
      ))}
    </>
  );
}

/* ------------- creature pixel sprite ------------- */

function PixelDragon({ stage }) {
  // Tiny pixel dragon — three stage variants by tinting + extra rects
  const fill   = stage === 'cinderdrake' ? '#9B7BD6' : stage === 'flamewing' ? '#FF6B35' : '#FF9A52';
  const dark   = stage === 'cinderdrake' ? '#5B3F8F' : stage === 'flamewing' ? '#A33A18' : '#C2542A';
  const belly  = '#FFD9A8';
  const eye    = '#1A0F08';
  const horn   = stage === 'cinderdrake' ? '#FFD23F' : '#FFD9A8';
  const size   = stage === 'cinderdrake' ? 152 : stage === 'flamewing' ? 132 : 116;

  // 14 cols x 14 rows, each pixel = scaled by viewBox
  return (
    <svg
      viewBox="0 0 14 14" width={size} height={size}
      shapeRendering="crispEdges"
      style={{ display: 'block' }}
    >
      {/* horns */}
      <rect x="3"  y="1" width="1" height="1" fill={horn} />
      <rect x="6"  y="0" width="1" height="1" fill={horn} />
      <rect x="9"  y="1" width="1" height="1" fill={horn} />

      {/* head + body silhouette (dark) */}
      <rect x="2"  y="2" width="9" height="1" fill={dark} />
      <rect x="1"  y="3" width="11" height="1" fill={dark} />
      <rect x="1"  y="4" width="11" height="1" fill={dark} />
      <rect x="1"  y="5" width="12" height="1" fill={dark} />
      <rect x="1"  y="6" width="12" height="1" fill={dark} />
      <rect x="2"  y="7" width="11" height="1" fill={dark} />
      <rect x="2"  y="8" width="11" height="1" fill={dark} />
      <rect x="3"  y="9" width="9"  height="1" fill={dark} />
      <rect x="3" y="10" width="2"  height="1" fill={dark} />
      <rect x="6" y="10" width="2"  height="1" fill={dark} />
      <rect x="9" y="10" width="2"  height="1" fill={dark} />

      {/* fill */}
      <rect x="3"  y="3" width="9" height="1" fill={fill} />
      <rect x="2"  y="4" width="10" height="1" fill={fill} />
      <rect x="2"  y="5" width="11" height="1" fill={fill} />
      <rect x="2"  y="6" width="11" height="1" fill={fill} />
      <rect x="3"  y="7" width="10" height="1" fill={fill} />
      <rect x="3"  y="8" width="10" height="1" fill={fill} />
      <rect x="4"  y="9" width="8"  height="1" fill={fill} />

      {/* belly */}
      <rect x="4"  y="6" width="6"  height="1" fill={belly} />
      <rect x="4"  y="7" width="6"  height="1" fill={belly} />
      <rect x="5"  y="8" width="4"  height="1" fill={belly} />

      {/* eyes */}
      <rect x="4"  y="5" width="1" height="1" fill={eye} />
      <rect x="9"  y="5" width="1" height="1" fill={eye} />

      {/* mouth */}
      <rect x="6"  y="6" width="2" height="1" fill={dark} />

      {/* feet */}
      <rect x="3" y="11" width="2" height="1" fill={dark} />
      <rect x="9" y="11" width="2" height="1" fill={dark} />

      {/* stage flair: wings (flamewing+) */}
      {stage !== 'embercub' && (
        <>
          <rect x="0" y="4" width="2" height="2" fill={dark} />
          <rect x="0" y="6" width="1" height="1" fill={fill} />
          <rect x="12" y="4" width="2" height="2" fill={dark} />
          <rect x="13" y="6" width="1" height="1" fill={fill} />
        </>
      )}

      {/* stage flair: crown (cinderdrake) */}
      {stage === 'cinderdrake' && (
        <>
          <rect x="4" y="0" width="1" height="1" fill="#FFD23F" />
          <rect x="6" y="0" width="1" height="1" fill="#FFD23F" />
          <rect x="8" y="0" width="1" height="1" fill="#FFD23F" />
          <rect x="3" y="1" width="7" height="1" fill="#FFD23F" />
          <rect x="6" y="1" width="1" height="1" fill="#FF6B35" />
        </>
      )}
    </svg>
  );
}

/* ------------- main ------------- */

export default function Habitat() {
  const stage = useGame((s) => s.stage);
  const stats = useGame((s) => s.stats);
  const restingUntil = useGame((s) => s.restingUntil);
  const slumber = useGame((s) => s.slumber);
  const speech = useGame((s) => s.speech);
  const spellEffect = useGame((s) => s.spellEffectPending);
  const careCooldowns = useGame((s) => s.careCooldowns);

  const [hour, setHour] = useState(new Date().getHours());
  useEffect(() => {
    const t = setInterval(() => setHour(new Date().getHours()), 60_000);
    return () => clearInterval(t);
  }, []);

  // Floating hearts on feed
  const [hearts, setHearts] = useState([]);
  const lastFeedRef = useRef(0);
  useEffect(() => {
    const fed = careCooldowns.feed || 0;
    if (fed > lastFeedRef.current && fed > Date.now()) {
      lastFeedRef.current = fed;
      const burst = new Array(5).fill(0).map((_, i) => ({
        id: `${fed}-${i}`,
        left: 38 + Math.random() * 24,
        delay: i * 120,
        emoji: i % 2 ? '❤' : '✨',
      }));
      setHearts(burst);
      const t = setTimeout(() => setHearts([]), 1800);
      return () => clearTimeout(t);
    }
  }, [careCooldowns.feed]);

  const stageDef = STAGES[stage];
  const phase = phaseFor(hour);
  const isDay = phase === 'morning' || phase === 'day' || phase === 'dawn';
  const isNight = phase === 'evening' || phase === 'night';

  const isResting = restingUntil > Date.now();
  const isHappy = stats.aura > 75 && !isResting && !slumber;
  const lowestStat = Math.min(stats.vitality, stats.rest, stats.aura, stats.harmony);
  const isSad = lowestStat < 25 && !isResting && !slumber;
  const moodClass = slumber || isResting ? 'sleeping'
    : isHappy ? 'happy'
    : isSad ? 'sad'
    : '';
  const unhealthy = (stats.vitality + stats.aura + stats.harmony) / 3 < 30;

  return (
    <div className="panel p-3">
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="label-eyebrow">Habitat</div>
        <div className="flex items-center gap-2">
          <span className="chip">{phase}</span>
          <span className="chip solid">{stageDef.name}</span>
        </div>
      </div>

      <div
        className="tama-screen screen-pulse w-full"
        style={{
          height: 'clamp(300px, 50vh, 440px)',
          minHeight: 280,
          filter: unhealthy ? 'saturate(0.6) brightness(0.95)' : 'none',
        }}
      >
        <PixelSky phase={phase} />

        {isDay && <PixelSun />}
        {isNight && <PixelMoon />}

        {/* clouds (day only) */}
        {isDay && (
          <>
            <PixelCloud top="15%" delay={-5} />
            <PixelCloud top="28%" delay={-30} slow />
          </>
        )}

        {/* stars at night */}
        {isNight && <Stars count={28} />}

        {/* glow under creature */}
        <div className="habitat-glow" style={{ ['--glow']: stageDef.glow }} />

        {/* hills */}
        <PixelHills />

        {/* grass */}
        <PixelGrass count={16} />

        {/* embers */}
        <Embers count={isNight ? 16 : 12} />

        {/* speech bubble */}
        {speech?.text && (
          <div className="absolute left-1/2 top-2 -translate-x-1/2 max-w-[80%] text-center z-10">
            <div className="speech">{speech.text}</div>
          </div>
        )}

        {/* creature */}
        <div className="absolute inset-x-0 bottom-[14%] flex justify-center z-[2]">
          <div
            className={`creature ${moodClass} select-none`}
            style={{ filter: `drop-shadow(2px 4px 0 rgba(0,0,0,0.55)) drop-shadow(0 0 12px ${stageDef.glow})` }}
          >
            <PixelDragon stage={stage} />
            <span className="blink" />
          </div>
        </div>

        {/* sleeping Z's */}
        {(isResting || slumber) && <FloatingZs />}

        {/* feed hearts */}
        {hearts.map((h) => (
          <span
            key={h.id}
            className="heart"
            style={{
              left: `${h.left}%`,
              bottom: '34%',
              animationDelay: `${h.delay}ms`,
            }}
          >
            {h.emoji}
          </span>
        ))}

        {/* spell visual */}
        {spellEffect && <div className={`spell-flash ${spellEffectClass(spellEffect)}`} />}

        {/* CRT scanlines and flicker */}
        <div className="scanlines" />
        <div className="crt-flicker" />
      </div>
    </div>
  );
}

function spellEffectClass(id) {
  if (id === 'ember_breath') return 'flame-sweep';
  if (id === 'warmth') return 'golden-glow';
  if (id === 'forge_heart') return 'forge-pulse';
  if (id === "drakes_roar") return 'ember-burst';
  return 'flame-sweep';
}
