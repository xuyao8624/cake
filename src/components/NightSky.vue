<template>
  <canvas ref="canvasRef" class="sky" aria-hidden="true"></canvas>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from 'vue'

const canvasRef = ref(null)
let stop = () => {}

function makeStreak() {
  return {
    angle: Math.random() * Math.PI * 2,
    speed: 1.4 + Math.random() * 5.2,
    maxR: 1,
    progress: Math.random(),
    len: 16 + Math.random() * 86,
    width: 0.7 + Math.random() * 2.4,
    hue: Math.random() < 0.62 ? 32 + Math.random() * 16 : Math.random() < 0.7 ? 12 + Math.random() * 16 : 348 + Math.random() * 16,
    alpha: 0.2 + Math.random() * 0.42,
  }
}

function makeSpark() {
  return {
    x: Math.random(),
    y: Math.random(),
    r: 0.4 + Math.random() * 1.8,
    phase: Math.random() * Math.PI * 2,
    hue: Math.random() < 0.55 ? 34 + Math.random() * 14 : Math.random() < 0.75 ? 14 + Math.random() * 14 : 350 + Math.random() * 12,
  }
}

function makeBit() {
  const palette = ['#ffd0c4', '#ffe4ae', '#fff6ea', '#ffb8c9', '#ffc98a', '#f6d5e2']
  return {
    x: Math.random(),
    y: Math.random(),
    s: 1.5 + Math.random() * 3.2,
    vx: (Math.random() - 0.5) * 0.25,
    vy: 0.15 + Math.random() * 0.45,
    rot: Math.random() * Math.PI,
    vr: (Math.random() - 0.5) * 0.04,
    color: palette[Math.floor(Math.random() * palette.length)],
  }
}

onMounted(() => {
  const canvas = canvasRef.value
  const ctx = canvas.getContext('2d')
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const streaks = Array.from({ length: 210 }, () => makeStreak())
  const sparks = Array.from({ length: 90 }, makeSpark)
  const bits = Array.from({ length: 36 }, makeBit)
  const orbs = [
    { x: 0.18, y: 0.42, r: 70, color: 'rgba(255, 196, 150, 0.2)' },
    { x: 0.78, y: 0.3, r: 90, color: 'rgba(255, 170, 150, 0.16)' },
    { x: 0.62, y: 0.62, r: 54, color: 'rgba(255, 220, 176, 0.15)' },
    { x: 0.3, y: 0.72, r: 40, color: 'rgba(255, 176, 186, 0.13)' },
    { x: 0.86, y: 0.7, r: 48, color: 'rgba(255, 206, 164, 0.14)' },
  ]

  let width = 0
  let height = 0

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    width = window.innerWidth
    height = window.innerHeight
    canvas.width = Math.floor(width * dpr)
    canvas.height = Math.floor(height * dpr)
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const reach = Math.hypot(width, height) * 0.62
    streaks.forEach((streak) => {
      streak.maxR = 70 + Math.random() * reach
    })
  }

  function drawBackground(cx, cy) {
    const glow = ctx.createRadialGradient(cx, cy, 20, cx, cy, Math.max(width, height) * 0.72)
    glow.addColorStop(0, '#4a2618')
    glow.addColorStop(0.28, '#1c110e')
    glow.addColorStop(1, '#03040a')
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, width, height)
  }

  function draw(time, dt) {
    const frames = dt / (1000 / 60)
    const cx = width * 0.5
    const cy = height * 0.48
    drawBackground(cx, cy)

    orbs.forEach((orb) => {
      const ox = orb.x * width
      const oy = orb.y * height
      const glow = ctx.createRadialGradient(ox, oy, 0, ox, oy, orb.r)
      glow.addColorStop(0, orb.color)
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = glow
      ctx.beginPath()
      ctx.arc(ox, oy, orb.r, 0, Math.PI * 2)
      ctx.fill()
    })

    streaks.forEach((streak) => {
      if (!reduced) {
        streak.progress += (streak.speed / streak.maxR) * frames
        if (streak.progress > 1) {
          streak.angle = Math.random() * Math.PI * 2
          streak.progress = 0
          streak.speed = 1.4 + Math.random() * 5.2
        }
      }
      const progress = streak.progress
      const streakR = progress * streak.maxR
      const fade = Math.sin(Math.min(progress, 1) * Math.PI)
      const alpha = streak.alpha * fade
      if (alpha < 0.02) return
      const x = cx + Math.cos(streak.angle) * streakR
      const y = cy + Math.sin(streak.angle) * streakR * 0.92
      const tail = Math.max(0, streakR - streak.len)
      const x2 = cx + Math.cos(streak.angle) * tail
      const y2 = cy + Math.sin(streak.angle) * tail * 0.92
      ctx.strokeStyle = `hsla(${streak.hue}, 72%, 76%, ${alpha})`
      ctx.lineWidth = streak.width
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(x2, y2)
      ctx.lineTo(x, y)
      ctx.stroke()
      ctx.fillStyle = `hsla(${streak.hue}, 62%, 90%, ${alpha})`
      ctx.beginPath()
      ctx.arc(x, y, streak.width * 1.15, 0, Math.PI * 2)
      ctx.fill()
    })

    sparks.forEach((spark) => {
      const twinkle = 0.35 + Math.sin(time / 280 + spark.phase) * 0.65
      ctx.fillStyle = `hsla(${spark.hue}, 68%, 84%, ${0.18 + twinkle * 0.5})`
      ctx.beginPath()
      ctx.arc(spark.x * width, spark.y * height, spark.r, 0, Math.PI * 2)
      ctx.fill()
    })

    bits.forEach((bit) => {
      if (!reduced) {
        bit.y += (bit.vy / 400) * frames
        bit.x += (bit.vx / 400) * frames
        bit.rot += bit.vr * frames
        if (bit.y > 1.05) {
          bit.y = -0.04
          bit.x = Math.random()
        }
      }
      ctx.save()
      ctx.translate(bit.x * width, bit.y * height)
      ctx.rotate(bit.rot)
      ctx.fillStyle = bit.color
      ctx.globalAlpha = 0.8
      ctx.fillRect(-bit.s / 2, -bit.s / 2, bit.s, bit.s * 0.72)
      ctx.restore()
    })
    ctx.globalAlpha = 1
  }

  resize()
  window.addEventListener('resize', resize)
  let frameId = 0
  let alive = true
  let lastTime = 0
  function tick(time) {
    if (!alive) return
    const now = time || performance.now()
    const dt = lastTime ? Math.min(200, now - lastTime) : 16.67
    lastTime = now
    draw(now, reduced ? 0 : dt)
    if (!reduced) frameId = requestAnimationFrame(tick)
  }
  tick(0)
  stop = () => {
    alive = false
    cancelAnimationFrame(frameId)
    window.removeEventListener('resize', resize)
  }
})

onUnmounted(() => stop())
</script>

<style scoped>
.sky {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
}
</style>
