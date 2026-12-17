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
const laterColors = ['#7ecfff', '#f7a0c4', '#69b7f5', '#ff8eb8', '#9fd6ff', '#f48bb8']
const specs = [
  { left: 2, size: 58, delay: -2.2, sway: -18, dur: 13, y: '8%', tilt: '-7deg' },
  { left: 11, size: 36, delay: 0.4, sway: 14, dur: 12, y: '62%', tilt: '6deg' },
  { left: 7, size: 72, delay: -0.6, sway: -12, dur: 14, y: '78%', tilt: '-4deg' },
  { left: 18, size: 44, delay: -3.1, sway: 16, dur: 13.5, y: '28%', tilt: '8deg' },
  { left: 24, size: 30, delay: 1.2, sway: -10, dur: 11.5, y: '90%', tilt: '-8deg' },
  { left: 15, size: 64, delay: -1.4, sway: 8, dur: 15, y: '46%', tilt: '4deg' },
  { left: 28, size: 48, delay: 0.2, sway: -16, dur: 12.4, y: '14%', tilt: '3deg' },
  { left: 34, size: 34, delay: -2.8, sway: 12, dur: 13.2, y: '70%', tilt: '-5deg' },
  { left: 40, size: 26, delay: 1.8, sway: -8, dur: 11, y: '36%', tilt: '7deg' },
  { left: 46, size: 42, delay: -0.9, sway: 10, dur: 14.2, y: '84%', tilt: '-3deg' },
  { left: 53, size: 28, delay: -3.6, sway: -14, dur: 12.8, y: '18%', tilt: '5deg' },
  { left: 60, size: 38, delay: 0.8, sway: 9, dur: 13.6, y: '56%', tilt: '-6deg' },
  { left: 66, size: 32, delay: -1.8, sway: -11, dur: 12.2, y: '92%', tilt: '4deg' },
  { left: 72, size: 56, delay: 2.1, sway: 15, dur: 14.5, y: '24%', tilt: '-7deg' },
  { left: 78, size: 40, delay: -2.5, sway: -18, dur: 13.1, y: '66%', tilt: '6deg' },
  { left: 84, size: 68, delay: 0.6, sway: 12, dur: 15.2, y: '42%', tilt: '-4deg' },
  { left: 90, size: 34, delay: -4, sway: -8, dur: 12.6, y: '10%', tilt: '8deg' },
  { left: 96, size: 50, delay: 1.5, sway: 16, dur: 13.8, y: '74%', tilt: '-5deg' },
  { left: 4, size: 46, delay: 2.6, sway: -20, dur: 12.9, y: '52%', tilt: '5deg' },
  { left: 21, size: 54, delay: -4.4, sway: 11, dur: 14.8, y: '96%', tilt: '-6deg' },
  { left: 32, size: 24, delay: 3.2, sway: -9, dur: 11.8, y: '6%', tilt: '9deg' },
  { left: 48, size: 36, delay: -1.1, sway: 13, dur: 13.4, y: '60%', tilt: '-2deg' },
  { left: 57, size: 46, delay: 2.9, sway: -15, dur: 14.1, y: '32%', tilt: '6deg' },
  { left: 63, size: 62, delay: -3.3, sway: 7, dur: 15.4, y: '82%', tilt: '-8deg' },
  { left: 74, size: 28, delay: 0.1, sway: -13, dur: 12.1, y: '4%', tilt: '4deg' },
  { left: 81, size: 52, delay: -2, sway: 18, dur: 13.9, y: '48%', tilt: '-5deg' },
  { left: 88, size: 38, delay: 3.6, sway: -10, dur: 12.7, y: '22%', tilt: '7deg' },
  { left: 93, size: 74, delay: -0.4, sway: 14, dur: 15.6, y: '68%', tilt: '-3deg' },
  { left: 9, size: 28, delay: -3.8, sway: 9, dur: 11.6, y: '40%', tilt: '5deg' },
  { left: 26, size: 40, delay: 1.1, sway: -17, dur: 13.3, y: '86%', tilt: '-7deg' },
  { left: 69, size: 44, delay: -2.7, sway: 11, dur: 14.4, y: '12%', tilt: '3deg' },
  { left: 37, size: 58, delay: 2.4, sway: -6, dur: 15, y: '100%', tilt: '6deg' },
]

const balloons = specs.map((spec, index) => ({
  id: index,
  style: {
    left: `${spec.left}%`,
    zIndex: spec.size > 60 ? 2 : 1,
    animationDelay: `${spec.delay.toFixed(2)}s`,
    animationDuration: `${spec.dur}s`,
    '--size': `${spec.size}px`,
    '--color': spec.delay >= 0
      ? laterColors[index % laterColors.length]
      : palette[index % palette.length],
    '--sway': `${spec.sway}px`,
    '--y': spec.y,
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
  top: var(--y);
  width: var(--size);
  animation-name: rise;
  animation-timing-function: linear;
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
  0% { transform: translate3d(0, 6vh, 0) rotate(var(--tilt, -6deg)); opacity: 0; }
  8% { opacity: 1; }
  100% { transform: translate3d(var(--sway), -62vh, 0) rotate(calc(var(--tilt, -6deg) * -1)); opacity: 0.92; }
}
</style>
