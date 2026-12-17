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
const palette = ['#ffd7c2', '#ffe7c4', '#fff3e6', '#f6c6d2', '#ffc8aa', '#ffe1e8', '#f4d2b4', '#ffd3c0']
const sizes = [30, 40, 52, 34, 66, 28, 46, 72, 36, 58, 26, 48]

const lefts = [2, 15, 31, 49, 68, 84, 96, 8, 22, 39, 57, 74, 90, 5, 18, 34, 52, 70, 86, 11, 26, 43, 61, 78, 94, 1, 20, 37, 55, 72, 88, 7, 24, 41, 59, 76, 93, 13, 29, 46, 64, 81, 4, 17, 35, 53, 71, 87]

const balloons = Array.from({ length: lefts.length }, (_, index) => {
  const dur = 20 + (index % 7) * 1.4
  return {
    id: index,
    style: {
      left: `${lefts[index]}%`,
      zIndex: sizes[index % sizes.length] > 60 ? 2 : 1,
      animationDelay: `${(-(((index * 17) % lefts.length) / lefts.length) * dur).toFixed(2)}s`,
      animationDuration: `${dur.toFixed(2)}s`,
      '--size': `${sizes[index % sizes.length]}px`,
      '--color': palette[index % palette.length],
      '--sway': `${(index % 2 === 0 ? -1 : 1) * (16 + (index % 5) * 7)}px`,
      '--tilt': `${(index % 2 === 0 ? -1 : 1) * (3 + (index % 6))}deg`,
    },
  }
})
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
  top: 112%;
  width: var(--size);
  animation-name: rise;
  animation-duration: 20s;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
}

.body {
  height: calc(var(--size) * 1.16);
  border-radius: 50% 50% 48% 48% / 42% 42% 58% 58%;
  background:
    radial-gradient(circle at 32% 24%, rgba(255, 252, 248, 0.95) 0 7%, rgba(255, 252, 248, 0) 16%),
    radial-gradient(circle at 48% 42%, var(--color) 0 64%, color-mix(in srgb, var(--color) 72%, #a56a52) 100%);
  box-shadow:
    inset -10px -14px 16px rgba(120, 64, 48, 0.16),
    0 10px 20px rgba(0, 0, 0, 0.16);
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
  0% { transform: translate3d(0, 36vh, 0) rotate(var(--tilt, -6deg)); opacity: 0; }
  8% { opacity: 1; }
  88% { opacity: 1; }
  100% { transform: translate3d(var(--sway), -196vh, 0) rotate(calc(var(--tilt, -6deg) * -1)); opacity: 0; }
}
</style>
