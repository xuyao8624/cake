<template>
  <main class="stage">
    <NightSky />
    <div class="stars" aria-hidden="true">
      <svg
        v-for="star in stars"
        :key="star.id"
        class="star"
        viewBox="0 0 100 100"
        :style="star.style"
      >
        <polygon points="50,3 62,34 96,36 70,58 78,92 50,74 22,92 30,58 4,36 38,34" />
        <path
          v-if="star.heart"
          d="M50 70c-12-10-22-18-22-30a12 12 0 0 1 22-6 12 12 0 0 1 22 6c0 12-10 20-22 30z"
        />
      </svg>
    </div>
    <div :key="loop" class="scene">
      <CandleDigit digit="5" color="#e7a0ff" glow="rgba(210, 140, 255, 0.7)" />
      <CandleDigit digit="4" color="#ffe27a" glow="rgba(255, 210, 90, 0.7)" delay="1.22s" />
      <CandleDigit digit="3" color="#7ecfff" glow="rgba(90, 190, 255, 0.7)" delay="2.44s" />
      <CandleDigit digit="2" color="#8cf3a8" glow="rgba(110, 235, 150, 0.65)" delay="3.66s" />
      <CandleDigit digit="1" color="#ffb15a" glow="rgba(255, 160, 70, 0.7)" delay="4.88s" />
      <GreetingSign />
      <BalloonField />
      <BirthdayFinale />
    </div>
    <div class="vignette" aria-hidden="true"></div>
  </main>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import NightSky from './components/NightSky.vue'
import CandleDigit from './components/CandleDigit.vue'
import BalloonField from './components/BalloonField.vue'
import BirthdayFinale from './components/BirthdayFinale.vue'
import GreetingSign from './components/GreetingSign.vue'

const LOOP_MS = 24840
const loop = ref(0)
let timer = 0

const stars = [
  { id: 1, heart: true, style: { left: '18%', top: '24%', width: '78px', animationDelay: '0s' } },
  { id: 2, heart: true, style: { left: '88%', top: '11%', width: '46px', animationDelay: '-1.4s' } },
  { id: 3, heart: false, style: { left: '91%', top: '76%', width: '28px', animationDelay: '-2.2s' } },
  { id: 4, heart: true, style: { left: '12%', top: '64%', width: '30px', animationDelay: '-0.6s' } },
  { id: 5, heart: false, style: { left: '68%', top: '72%', width: '24px', animationDelay: '-3s' } },
]

onMounted(() => {
  timer = window.setInterval(() => {
    loop.value += 1
  }, LOOP_MS)
})

onUnmounted(() => {
  window.clearInterval(timer)
})
</script>

<style scoped>
.stage {
  position: relative;
  height: 100%;
  overflow: hidden;
  background: #03040a;
}

.scene {
  position: absolute;
  inset: 0;
  animation: scene-life 24.84s linear both;
}

.stars {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.star {
  position: absolute;
  overflow: visible;
  animation: drift 7s ease-in-out infinite;
  filter: drop-shadow(0 0 8px rgba(255, 60, 60, 0.45));
}

.star polygon {
  fill: #e4232b;
}

.star path {
  fill: #ffb0c0;
}

.vignette {
  position: absolute;
  inset: 0;
  pointer-events: none;
  box-shadow: inset 0 0 160px 30px rgba(0, 0, 0, 0.45);
}

@keyframes scene-life {
  0%, 93% { opacity: 1; }
  100% { opacity: 0; }
}

@keyframes drift {
  0%, 100% { transform: translateY(0) rotate(-6deg); }
  50% { transform: translateY(-10px) rotate(7deg); }
}

@media (prefers-reduced-motion: reduce) {
  .scene,
  .star { animation: none; }
}
</style>
