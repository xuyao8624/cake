<template>
  <div class="candle" :style="{ '--wax': color, '--glow': glow, '--delay': delay }">
    <div class="flame" aria-hidden="true">
      <span></span>
    </div>
    <svg class="glyph" viewBox="0 0 280 340" aria-hidden="true">
      <defs>
        <pattern :id="patternId" width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="10" cy="10" r="3.15" fill="#fff" />
        </pattern>
      </defs>
      <text x="140" y="292" text-anchor="middle" class="body">{{ digit }}</text>
      <text x="140" y="292" text-anchor="middle" class="bulbs" :fill="`url(#${patternId})`">{{ digit }}</text>
    </svg>
  </div>
</template>

<script setup>
const props = defineProps({
  digit: { type: String, required: true },
  color: { type: String, required: true },
  glow: { type: String, required: true },
  delay: { type: String, default: '0s' },
})

const patternId = `bulbs-${props.digit}`
</script>

<style scoped>
.candle {
  position: absolute;
  left: 50%;
  top: 54%;
  z-index: 6;
  width: min(300px, 42vw);
  filter: drop-shadow(0 0 22px var(--glow));
  animation: candle-life 1.28s ease both;
  animation-delay: var(--delay, 0s);
}

.flame {
  position: absolute;
  left: 50%;
  top: 17%;
  z-index: 2;
  width: 34px;
  height: 56px;
  transform: translateX(-50%);
  pointer-events: none;
}

.flame span {
  display: block;
  width: 26px;
  height: 46px;
  margin: 0 auto;
  border-radius: 50% 50% 46% 46% / 62% 62% 38% 38%;
  background:
    radial-gradient(circle at 50% 78%, rgba(140, 220, 255, 0.95) 0 7%, transparent 12%),
    radial-gradient(circle at 50% 30%, #fff8d4 0 16%, #ffd15a 28%, #ff7a1a 58%, #ff3d00 78%);
  filter: blur(0.2px) drop-shadow(0 0 10px rgba(255, 150, 40, 0.85));
  transform-origin: 50% 90%;
  animation: flicker 0.16s ease-in-out infinite alternate;
}

.glyph {
  display: block;
  width: 100%;
  overflow: visible;
}

.body,
.bulbs {
  font-family: Fredoka, "Arial Rounded MT Bold", "Segoe UI", sans-serif;
  font-size: 268px;
  font-weight: 700;
}

.body {
  fill: var(--wax);
  stroke: #fff;
  stroke-width: 10px;
  paint-order: stroke fill;
}

.bulbs {
  stroke: none;
}

@media (prefers-reduced-motion: reduce) {
  .candle {
    animation: none;
    opacity: 0;
  }
}

@keyframes flicker {
  from { transform: scale(1, 1) rotate(-4deg); }
  to { transform: scale(1.08, 0.9) rotate(5deg); }
}

@keyframes candle-life {
  0% { opacity: 0; transform: translate(-50%, -42%) scale(0.72); }
  16% { opacity: 1; transform: translate(-50%, -50%) scale(1.05); }
  28% { transform: translate(-50%, -50%) scale(1); }
  76% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
  100% { opacity: 0; transform: translate(-50%, -56%) scale(0.94); }
}
</style>
