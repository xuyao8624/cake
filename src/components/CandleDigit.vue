<template>
  <canvas ref="canvasRef" class="digit" aria-hidden="true"></canvas>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from 'vue'

const props = defineProps({
  digit: { type: String, required: true },
  color: { type: String, required: true },
  glow: { type: String, required: true },
  delay: { type: String, default: '0s' },
})

const BLUE = [126, 207, 255]
const LIFE = 1280
const GATHER = 280
const SCATTER_AT = 760

const canvasRef = ref(null)
let stop = () => {}

function hexToRgb(hex) {
  const value = parseInt(hex.slice(1), 16)
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255]
}

function mix(from, to, amount) {
  return Math.round(from + (to - from) * amount)
}

onMounted(() => {
  const canvas = canvasRef.value
  const ctx = canvas.getContext('2d', { alpha: true })
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduced) return

  const wait = (parseFloat(props.delay) || 0) * 1000
  const ink = hexToRgb(props.color)
  let alive = true
  let frame = 0
  let width = 0
  let height = 0
  let dpr = 2
  let dots = []
  let anchor = { x: 0, y: 0 }
  const started = performance.now()

  function sample() {
    width = canvas.clientWidth
    height = canvas.clientHeight
    if (!width || !height) return
    dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 2))
    canvas.width = Math.floor(width * dpr)
    canvas.height = Math.floor(height * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const off = document.createElement('canvas')
    off.width = canvas.width
    off.height = canvas.height
    const octx = off.getContext('2d', { willReadFrequently: true })
    octx.setTransform(dpr, 0, 0, dpr, 0, 0)

    let fontSize = Math.min(width * 0.3, height * 0.52, 300)
    octx.font = `700 ${fontSize}px Fredoka, "Segoe UI", sans-serif`
    octx.textAlign = 'center'
    octx.textBaseline = 'middle'
    const cx = width / 2
    const cy = height * 0.56
    octx.fillStyle = props.color
    octx.fillText(props.digit, cx, cy)

    const pixels = octx.getImageData(0, 0, off.width, off.height).data
    const step = Math.max(3, Math.round(3.4 * dpr))
    const next = []
    let top = cy
    for (let y = 0; y < off.height; y += step) {
      for (let x = 0; x < off.width; x += step) {
        const alpha = pixels[(y * off.width + x) * 4 + 3]
        if (alpha < 140) continue
        const px = x / dpr
        const py = y / dpr
        const angle = Math.random() * Math.PI * 2
        const dist = 40 + Math.random() * Math.min(width, height) * 0.28
        next.push({
          x: px,
          y: py,
          sx: px + Math.cos(angle) * dist,
          sy: py + Math.sin(angle) * dist * 0.72,
          size: 1.45 + Math.random() * 0.7,
          delay: Math.random() * 0.45,
        })
        if (py < top) top = py
      }
    }
    dots = next
    anchor = { x: cx, y: top - fontSize * 0.08 }
  }

  function paintFlame(alpha, time) {
    if (alpha <= 0.02) return
    ctx.save()
    ctx.translate(anchor.x, anchor.y)
    ctx.rotate(Math.sin(time / 140) * 0.08)
    ctx.globalAlpha = alpha
    const glow = ctx.createRadialGradient(0, -8, 2, 0, -6, 22)
    glow.addColorStop(0, 'rgba(255, 214, 130, 0.45)')
    glow.addColorStop(1, 'rgba(255, 90, 20, 0)')
    ctx.fillStyle = glow
    ctx.beginPath()
    ctx.arc(0, -8, 18, 0, Math.PI * 2)
    ctx.fill()
    const body = ctx.createLinearGradient(0, 4, 0, -26)
    body.addColorStop(0, '#ff5a12')
    body.addColorStop(0.45, '#ffb03a')
    body.addColorStop(1, '#fffef6')
    ctx.fillStyle = body
    ctx.beginPath()
    ctx.moveTo(0, 4)
    ctx.bezierCurveTo(8, 0, 6.5, -12, 0, -26)
    ctx.bezierCurveTo(-6.5, -12, -8, 0, 0, 4)
    ctx.fill()
    ctx.restore()
  }

  function draw(now) {
    if (!width || !height) return
    const elapsed = now - started - wait
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, width, height)
    if (elapsed < 0 || elapsed > LIFE || !dots.length) return

    const gather = Math.min(1, elapsed / GATHER)
    const scatter = elapsed < SCATTER_AT ? 0 : Math.min(1, (elapsed - SCATTER_AT) / (LIFE - SCATTER_AT))
    const scatterEase = scatter * scatter
    const fade = 1 - scatter ** 1.2
    const blueMix = Math.min(1, scatter * 1.35)

    dots.forEach((dot) => {
      const local = gather >= 1 ? 1 : Math.max(0, Math.min(1, (gather - dot.delay) / (1 - dot.delay)))
      if (local <= 0 && scatter === 0) return
      const ease = 1 - (1 - local) ** 3
      const dx = dot.x - width / 2
      const dy = dot.y - height * 0.56
      const x = dot.sx + (dot.x - dot.sx) * ease + dx * scatterEase * 1.65
      const y = dot.sy + (dot.y - dot.sy) * ease + dy * scatterEase * 1.15
      ctx.globalAlpha = (local < 1 ? 0.75 + ease * 0.25 : 1) * fade
      ctx.fillStyle = `rgb(${mix(ink[0], BLUE[0], blueMix)}, ${mix(ink[1], BLUE[1], blueMix)}, ${mix(ink[2], BLUE[2], blueMix)})`
      ctx.beginPath()
      ctx.arc(x, y, dot.size * (1 + scatterEase * 1.35), 0, Math.PI * 2)
      ctx.fill()
    })
    ctx.globalAlpha = 1
    paintFlame((gather < 1 ? Math.max(0, (gather - 0.55) / 0.45) : 1) * (1 - scatter), now)
  }

  function tick(now) {
    if (!alive) return
    draw(now || performance.now())
    if (performance.now() - started > wait + LIFE + 40) return
    frame = requestAnimationFrame(tick)
  }

  document.fonts.load('700 180px Fredoka').then(() => {
    if (!alive) return
    sample()
    frame = requestAnimationFrame(tick)
  })
  const rebuild = () => {
    if (!alive || performance.now() - started > wait + LIFE) return
    sample()
  }
  window.addEventListener('resize', rebuild)

  stop = () => {
    alive = false
    cancelAnimationFrame(frame)
    window.removeEventListener('resize', rebuild)
  }
})

onUnmounted(() => stop())
</script>

<style scoped>
.digit {
  position: absolute;
  inset: 0;
  z-index: 6;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

@media (prefers-reduced-motion: reduce) {
  .digit {
    display: none;
  }
}
</style>
