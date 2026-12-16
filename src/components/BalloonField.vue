<template>
  <div class="field" aria-hidden="true">
    <div
      v-for="balloon in balloons"
      :key="balloon.id"
      class="balloon"
      :style="balloon.style"
    >
      <div class="body"></div>
      <div class="knot"></div>
      <svg class="string" viewBox="0 0 20 80">
        <path d="M10 0 C 4 18, 16 28, 10 46 C 4 60, 14 68, 10 80" />
      </svg>
    </div>
  </div>
</template>

<script setup>
const palette = ['#f7a8c8', '#f4f1f8', '#ffb15e', '#7fd8ea', '#f7b7d4', '#fff7fb', '#ffc27a', '#8fe4ef']
const specs = [
  { left: 2, size: 58, delay: 0, sway: -24, dur: 5.4, from: '20vh', tilt: '-7deg' },
  { left: 86, size: 46, delay: 0.28, sway: 18, dur: 4.8, from: '12vh', tilt: '6deg' },
  { left: 12, size: 74, delay: 0.62, sway: -14, dur: 5.8, from: '28vh', tilt: '-4deg' },
  { left: 94, size: 62, delay: 0.18, sway: 22, dur: 5.2, from: '18vh', tilt: '8deg' },
  { left: 22, size: 42, delay: 1.15, sway: 12, dur: 4.6, from: '10vh', tilt: '-8deg' },
  { left: 76, size: 80, delay: 0.95, sway: -16, dur: 6.1, from: '32vh', tilt: '4deg' },
  { left: 6, size: 50, delay: 1.55, sway: 16, dur: 4.7, from: '14vh', tilt: '7deg' },
  { left: 90, size: 54, delay: 1.85, sway: -20, dur: 5.1, from: '16vh', tilt: '-5deg' },
  { left: 18, size: 68, delay: 2.2, sway: -10, dur: 5.5, from: '24vh', tilt: '5deg' },
  { left: 72, size: 44, delay: 2.45, sway: 14, dur: 4.5, from: '11vh', tilt: '-6deg' },
  { left: 28, size: 48, delay: 0.42, sway: 20, dur: 5, from: '15vh', tilt: '3deg' },
  { left: 82, size: 70, delay: 2.85, sway: -12, dur: 5.6, from: '26vh', tilt: '-3deg' },
  { left: 4, size: 40, delay: 3.15, sway: -18, dur: 4.4, from: '9vh', tilt: '9deg' },
  { left: 96, size: 58, delay: 3.4, sway: 10, dur: 5, from: '22vh', tilt: '-7deg' },
  { left: 15, size: 84, delay: 3.75, sway: 8, dur: 6, from: '30vh', tilt: '4deg' },
  { left: 78, size: 40, delay: 1.35, sway: -22, dur: 4.6, from: '13vh', tilt: '6deg' },
  { left: 8, size: 52, delay: 4.05, sway: 15, dur: 4.8, from: '17vh', tilt: '-5deg' },
  { left: 88, size: 76, delay: 4.35, sway: -8, dur: 5.7, from: '27vh', tilt: '5deg' },
  { left: 24, size: 46, delay: 4.6, sway: -16, dur: 4.5, from: '12vh', tilt: '8deg' },
  { left: 70, size: 64, delay: 2.05, sway: 18, dur: 5.3, from: '21vh', tilt: '-4deg' },
  { left: 31, size: 56, delay: 3.55, sway: 11, dur: 5, from: '19vh', tilt: '-6deg' },
  { left: 98, size: 42, delay: 4.85, sway: -14, dur: 4.4, from: '10vh', tilt: '7deg' },
]

const balloons = specs.map((spec, index) => ({
  id: index,
  style: {
    left: `${spec.left}%`,
    zIndex: 1,
    animationDelay: `${spec.delay.toFixed(2)}s`,
    animationDuration: `${spec.dur}s`,
    '--size': `${spec.size}px`,
    '--color': palette[index % palette.length],
    '--sway': `${spec.sway}px`,
    '--from': spec.from,
    '--tilt': spec.tilt,
  },
}))
</script>

<style scoped>
.field {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}

.balloon {
  position: absolute;
  bottom: 0;
  width: var(--size);
  animation-name: rise;
  animation-timing-function: cubic-bezier(0.22, 0.45, 0.28, 1);
  animation-fill-mode: both;
}

.body {
  height: calc(var(--size) * 1.16);
  border-radius: 50% 50% 48% 48% / 42% 42% 58% 58%;
  background:
    radial-gradient(circle at 30% 24%, rgba(255, 255, 255, 0.95) 0 7%, transparent 16%),
    radial-gradient(circle at 50% 42%, var(--color), rgba(0, 0, 0, 0.18) 78%);
  box-shadow:
    inset -10px -14px 18px rgba(70, 40, 60, 0.16),
    0 10px 24px rgba(0, 0, 0, 0.18);
}

.knot {
  width: 10px;
  height: 8px;
  margin: -2px auto 0;
  background: color-mix(in srgb, var(--color) 80%, #666);
  clip-path: polygon(50% 100%, 0 0, 100% 0);
}

.string {
  display: block;
  width: 16px;
  height: 62px;
  margin: 0 auto;
  overflow: visible;
}

.string path {
  fill: none;
  stroke: rgba(255, 255, 255, 0.72);
  stroke-width: 1.2;
  stroke-linecap: round;
}

@media (prefers-reduced-motion: reduce) {
  .balloon { display: none; }
}

@keyframes rise {
  0% { transform: translate3d(0, var(--from, 18vh), 0) rotate(var(--tilt, -6deg)); opacity: 0; }
  14% { opacity: 1; }
  100% { transform: translate3d(var(--sway), -136vh, 0) rotate(calc(var(--tilt, -6deg) * -1)); opacity: 0.95; }
}
</style>
