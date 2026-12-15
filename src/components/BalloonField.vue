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

const balloons = Array.from({ length: 16 }, (_, index) => {
  const size = 58 + ((index * 19) % 52)
  return {
    id: index,
    style: {
      left: `${3 + ((index * 6.15) % 90)}%`,
      '--size': `${size}px`,
      '--color': palette[index % palette.length],
      '--sway': `${(index % 2 === 0 ? -1 : 1) * (18 + (index % 5) * 10)}px`,
      animationDelay: `${12.5 + (index % 6) * 0.12}s`,
      animationDuration: `${4.15 + (index % 3) * 0.28}s`,
      zIndex: size > 86 ? 3 : 1,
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
  bottom: 0;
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
  0% { transform: translate3d(0, 18vh, 0) rotate(-6deg); opacity: 0; }
  10% { opacity: 1; }
  100% { transform: translate3d(var(--sway), -128vh, 0) rotate(8deg); opacity: 0.95; }
}
</style>
