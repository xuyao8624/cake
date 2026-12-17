<template>
  <canvas ref="canvasRef" class="sky" aria-hidden="true"></canvas>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from 'vue'

const canvasRef = ref(null)
let stop = () => {}

const WARM = ['#fff6ea', '#ffd2a8', '#f6d0dc']

function makeMote() {
  return {
    x: Math.random(),
    y: Math.random(),
    r: 1.1 + Math.random() * 2.2,
    vx: (Math.random() - 0.5) * 0.06,
    vy: -0.025 - Math.random() * 0.06,
    phase: Math.random() * Math.PI * 2,
    color: WARM[Math.floor(Math.random() * WARM.length)],
  }
}

onMounted(() => {
  const canvas = canvasRef.value
  const ctx = canvas.getContext('2d')
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  function makePop(wait) {
    return {
      x: 0.08 + Math.random() * 0.84,
      y: 0.08 + Math.random() * 0.48,
      born: performance.now() + wait,
      life: 820 + Math.random() * 380,
      color: Math.random() < 0.55 ? '#8fd0ff' : '#ffffff',
      dots: Array.from({ length: 18 }, () => ({
        angle: Math.random() * Math.PI * 2,
        dist: 14 + Math.random() * 22,
        size: 1.15 + Math.random() * 1.15,
      })),
    }
  }

  const motes = Array.from({ length: 140 }, makeMote)
  const pops = Array.from({ length: 4 }, () => makePop(400 + Math.random() * 2200))
  const orbs = [
    { x: 0.18, y: 0.42, r: 70, color: 'rgba(255, 236, 214, 0.16)' },
    { x: 0.78, y: 0.3, r: 90, color: 'rgba(255, 210, 168, 0.13)' },
    { x: 0.62, y: 0.62, r: 54, color: 'rgba(255, 220, 196, 0.12)' },
    { x: 0.3, y: 0.72, r: 40, color: 'rgba(246, 208, 220, 0.12)' },
    { x: 0.86, y: 0.7, r: 48, color: 'rgba(255, 214, 176, 0.12)' },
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

    motes.forEach((mote) => {
      if (!reduced) {
        mote.y += (mote.vy / 80) * frames
        mote.x += (mote.vx / 80) * frames
        if (mote.y < -0.04) {
          mote.y = 1.04
          mote.x = Math.random()
        }
        if (mote.x < -0.04) mote.x = 1.04
        if (mote.x > 1.04) mote.x = -0.04
      }
      const twinkle = 0.45 + Math.sin(time / 700 + mote.phase) * 0.35
      ctx.globalAlpha = twinkle
      ctx.fillStyle = mote.color
      ctx.beginPath()
      ctx.arc(mote.x * width, mote.y * height, mote.r, 0, Math.PI * 2)
      ctx.fill()
    })

    if (!reduced) {
      pops.forEach((pop, index) => {
        const age = (time - pop.born) / pop.life
        if (age < 0) return
        if (age > 1) {
          pops[index] = makePop(900 + Math.random() * 2600)
          return
        }
        const spread = 1 - (1 - Math.min(1, age / 0.72)) ** 2
        const fade = age < 0.12 ? age / 0.12 : 1 - (age - 0.12) / 0.88
        ctx.fillStyle = pop.color
        pop.dots.forEach((dot) => {
          const distance = dot.dist * spread
          ctx.globalAlpha = fade
          ctx.beginPath()
          ctx.arc(
            pop.x * width + Math.cos(dot.angle) * distance,
            pop.y * height + Math.sin(dot.angle) * distance + age * 10,
            dot.size,
            0,
            Math.PI * 2,
          )
          ctx.fill()
        })
        ctx.globalAlpha = fade * 0.85
        ctx.beginPath()
        ctx.arc(pop.x * width, pop.y * height, 2.2 * (1 - age), 0, Math.PI * 2)
        ctx.fill()
      })
    }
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
