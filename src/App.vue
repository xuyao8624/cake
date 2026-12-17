<template>
  <main class="stage">
    <NightSky />
    <div class="sparks" aria-hidden="true">
      <svg
        v-for="spark in sparks"
        :key="spark.id"
        class="spark"
        viewBox="0 0 100 100"
        :style="spark.style"
      >
        <path d="M50 6c1 24 8 32 44 44-36 1-43 8-44 44-1-36-8-43-44-44 36-1 43-8 44-44z" />
        <path class="glint" d="M50 22c.4 16 5 22 28 28-23 .4-27.6 5-28 28-.4-23-5-27.6-28-28 23-.4 27.6-5 28-28z" />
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
    <button
      class="music"
      :class="{ off: !playing }"
      type="button"
      :aria-pressed="playing"
      :aria-label="playing ? '关闭背景音乐' : '开启背景音乐'"
      @pointerdown.stop
      @click="toggleMusic"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M9 18V6.6l10-2.2V16" />
        <circle cx="6.5" cy="18" r="2.4" />
        <circle cx="16.5" cy="16" r="2.4" />
        <path v-if="!playing" d="M4 4.5l16 16" />
      </svg>
    </button>
  </main>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import NightSky from './components/NightSky.vue'
import CandleDigit from './components/CandleDigit.vue'
import BalloonField from './components/BalloonField.vue'
import BirthdayFinale from './components/BirthdayFinale.vue'
import GreetingSign from './components/GreetingSign.vue'
import { createBgm } from './bgm.js'

const LOOP_MS = 24840
const loop = ref(0)
const playing = ref(false)
let timer = 0
let unlocked = false
const bgm = createBgm()

async function turnOnMusic() {
  playing.value = await bgm.start()
}

function toggleMusic() {
  unlocked = true
  if (playing.value) {
    bgm.stop()
    playing.value = false
    return
  }
  turnOnMusic()
}

function onFirstGesture() {
  if (unlocked || playing.value) return
  unlocked = true
  turnOnMusic()
}

const sparks = [
  { id: 1, style: { left: '16%', top: '22%', width: '54px', '--spark': '#ffe7bc', '--delay': '0s' } },
  { id: 2, style: { left: '86%', top: '12%', width: '36px', '--spark': '#ffd0c6', '--delay': '-1.4s' } },
  { id: 3, style: { left: '90%', top: '74%', width: '22px', '--spark': '#fff4e4', '--delay': '-2.2s' } },
  { id: 4, style: { left: '10%', top: '66%', width: '26px', '--spark': '#f3c98a', '--delay': '-0.8s' } },
  { id: 5, style: { left: '70%', top: '76%', width: '18px', '--spark': '#ffe0ea', '--delay': '-2.8s' } },
  { id: 6, style: { left: '78%', top: '28%', width: '16px', '--spark': '#fff6ea', '--delay': '-1.8s' } },
]

onMounted(() => {
  timer = window.setInterval(() => {
    loop.value += 1
  }, LOOP_MS)
  window.addEventListener('pointerdown', onFirstGesture)
})

onUnmounted(() => {
  window.clearInterval(timer)
  window.removeEventListener('pointerdown', onFirstGesture)
  bgm.dispose()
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

.sparks {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.spark {
  position: absolute;
  overflow: visible;
  filter: drop-shadow(0 0 8px color-mix(in srgb, var(--spark) 70%, transparent));
  animation: twinkle 6.4s ease-in-out infinite;
  animation-delay: var(--delay, 0s);
}

.spark path {
  fill: var(--spark, #ffe7bc);
}

.spark .glint {
  fill: #fffaf3;
  opacity: 0.85;
}

.vignette {
  position: absolute;
  inset: 0;
  pointer-events: none;
  box-shadow: inset 0 0 160px 30px rgba(0, 0, 0, 0.45);
}

.music {
  position: absolute;
  top: max(16px, env(safe-area-inset-top));
  right: max(16px, env(safe-area-inset-right));
  z-index: 20;
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  padding: 0;
  border: none;
  border-radius: 0;
  background: transparent;
  color: #fff4e4;
  cursor: pointer;
  outline: 0;
  box-shadow: none;
  -webkit-tap-highlight-color: transparent;
}

.music:focus,
.music:focus-visible,
.music:active {
  outline: 0;
  background: transparent;
  box-shadow: none;
}

.music svg {
  width: 20px;
  height: 20px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.music.off {
  opacity: 0.78;
}

@keyframes scene-life {
  0%, 93% { opacity: 1; }
  100% { opacity: 0; }
}

@keyframes twinkle {
  0%, 100% { transform: translateY(0) rotate(-8deg) scale(0.86); opacity: 0.62; }
  50% { transform: translateY(-8px) rotate(10deg) scale(1); opacity: 1; }
}

@media (prefers-reduced-motion: reduce) {
  .scene,
  .spark { animation: none; }
}
</style>
