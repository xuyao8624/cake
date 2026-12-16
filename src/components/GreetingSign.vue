<template>
  <canvas ref="canvasRef" class="sign" aria-hidden="true"></canvas>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from 'vue'

const TEXT = '颜一生日快乐'
const START = 6200
const ASSEMBLE = 1200
const HOLD = 3000
const SCATTER = 1800
const FORMED = START + ASSEMBLE
const SCATTER_AT = FORMED + HOLD
const END = SCATTER_AT + SCATTER

const canvasRef = ref(null)
let stop = () => {}

onMounted(() => {
  const canvas = canvasRef.value
  const ctx = canvas.getContext('2d', { alpha: true })
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduced) return

  let alive = true
  let frame = 0
  let width = 0
  let height = 0
  let dpr = 2
  let dots = []
  let textCenter = { x: 0, y: 0 }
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

    let fontSize = Math.min(width * 0.2, height * 0.42, 300)
    const family = '"ZCOOL QingKe HuangYou", "Microsoft YaHei", sans-serif'
    octx.textAlign = 'center'
    octx.textBaseline = 'middle'
    octx.lineJoin = 'round'
    octx.lineCap = 'round'
    const place = () => {
      octx.font = `${fontSize}px ${family}`
      octx.letterSpacing = `${Math.round(fontSize * 0.045)}px`
    }
    place()
    let measured = octx.measureText(TEXT).width + fontSize * 0.12
    if (measured > width * 0.92) {
      fontSize *= (width * 0.92) / measured
      place()
      measured = octx.measureText(TEXT).width
    }

    const cx = width / 2
    const cy = height * 0.46
    const metrics = octx.measureText(TEXT)
    const ascent = metrics.actualBoundingBoxAscent || fontSize * 0.82
    const descent = metrics.actualBoundingBoxDescent || fontSize * 0.18
    const half = metrics.width / 2
    const gradient = octx.createLinearGradient(cx - half, cy - ascent, cx + half, cy + descent)
    gradient.addColorStop(0, '#e0940c')
    gradient.addColorStop(0.48, '#dc3a78')
    gradient.addColorStop(1, '#9a3fd0')
    octx.lineWidth = Math.max(3, fontSize * 0.026)
    octx.fillStyle = gradient
    octx.fillText(TEXT, cx, cy)

    octx.save()
    octx.globalCompositeOperation = 'source-atop'
    octx.fillStyle = '#fff'
    const gap = Math.max(6, fontSize * 0.042)
    const dotR = gap * 0.1
    for (let y = cy - ascent; y <= cy + descent; y += gap) {
      for (let x = cx - half; x <= cx + half; x += gap) {
        octx.beginPath()
        octx.arc(x, y, dotR, 0, Math.PI * 2)
        octx.fill()
      }
    }
    octx.restore()

    octx.strokeStyle = '#fff'
    octx.strokeText(TEXT, cx, cy)

    const pixels = octx.getImageData(0, 0, off.width, off.height).data
    const step = Math.max(2, Math.round(1.55 * dpr))
    const next = []
    const originX = cx
    const originY = cy
    for (let y = 0; y < off.height; y += step) {
      for (let x = 0; x < off.width; x += step) {
        const index = (y * off.width + x) * 4
        const alpha = pixels[index + 3]
        if (alpha < 170) continue
        const px = x / dpr
        const py = y / dpr
        const angle = Math.random() * Math.PI * 2
        const dist = 120 + Math.random() * Math.hypot(width, height) * 0.48
        const awayX = px - originX
        const awayY = py - originY
        const length = Math.hypot(awayX, awayY) || 1
        next.push({
          x: px,
          y: py,
          sx: px + Math.cos(angle) * dist,
          sy: py + Math.sin(angle) * dist * 0.75,
          r: pixels[index],
          g: pixels[index + 1],
          b: pixels[index + 2],
          size: 0.98 + Math.random() * 0.28,
          phase: Math.random() * Math.PI * 2,
          delay: Math.random() * 0.42,
          vx: (awayX / length) * (0.55 + Math.random() * 0.85),
          vy: (awayY / length) * (0.45 + Math.random() * 0.7) - 0.35 - Math.random() * 0.25,
        })
      }
    }
    dots = next
    textCenter = { x: cx, y: cy - ascent - fontSize * 0.05 }
  }

  function paintFlame(alpha, time) {
    if (alpha <= 0.02) return
    const sway = Math.sin(time / 170) * 0.07
    const breath = 0.96 + Math.sin(time / 230) * 0.045
    ctx.save()
    ctx.translate(textCenter.x, textCenter.y)
    ctx.rotate(sway)
    ctx.scale(breath, 1)
    ctx.globalAlpha = alpha

    const glow = ctx.createRadialGradient(0, -14, 2, 0, -12, 22)
    glow.addColorStop(0, 'rgba(255, 214, 130, 0.42)')
    glow.addColorStop(1, 'rgba(255, 90, 20, 0)')
    ctx.fillStyle = glow
    ctx.beginPath()
    ctx.arc(0, -14, 20, 0, Math.PI * 2)
    ctx.fill()

    const body = ctx.createLinearGradient(0, 4, 0, -30)
    body.addColorStop(0, '#ff5a12')
    body.addColorStop(0.42, '#ffb03a')
    body.addColorStop(0.74, '#fff1b8')
    body.addColorStop(1, '#fffef6')
    ctx.fillStyle = body
    ctx.beginPath()
    ctx.moveTo(0, 5)
    ctx.bezierCurveTo(9, 1, 7.5, -12, 0, -28)
    ctx.bezierCurveTo(-7.5, -12, -9, 1, 0, 5)
    ctx.fill()

    ctx.fillStyle = 'rgba(255, 252, 236, 0.95)'
    ctx.beginPath()
    ctx.moveTo(0, 1)
    ctx.bezierCurveTo(3.4, -1, 2.8, -9, 0, -15)
    ctx.bezierCurveTo(-2.8, -9, -3.4, -1, 0, 1)
    ctx.fill()
    ctx.restore()
  }

  function draw(now) {
    if (!width || !height) return
    const elapsed = now - started
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, width, height)
    if (elapsed < START || elapsed > END || !dots.length) return

    const gather = elapsed < FORMED ? (elapsed - START) / ASSEMBLE : 1
    const scatter = elapsed < SCATTER_AT ? 0 : Math.min(1, (elapsed - SCATTER_AT) / SCATTER)
    const scatterEase = scatter * scatter
    const fade = 1 - scatter ** 1.35
    const spread = Math.min(width, height) * 0.38

    dots.forEach((dot) => {
      const local = gather >= 1 ? 1 : Math.max(0, Math.min(1, (gather - dot.delay) / (1 - dot.delay)))
      if (local <= 0 && scatter === 0) return
      const ease = 1 - (1 - local) ** 3
      const alpha = (local < 1 ? 0.85 + ease * 0.15 : 1) * fade
      const x = dot.sx + (dot.x - dot.sx) * ease + dot.vx * scatterEase * spread
      const y = dot.sy + (dot.y - dot.sy) * ease + dot.vy * scatterEase * spread
      ctx.globalAlpha = alpha
      ctx.fillStyle = `rgb(${dot.r}, ${dot.g}, ${dot.b})`
      ctx.beginPath()
      ctx.arc(x, y, dot.size, 0, Math.PI * 2)
      ctx.fill()
    })
    ctx.globalAlpha = 1

    const flameIn = gather < 1 ? Math.max(0, (gather - 0.62) / 0.38) : 1
    paintFlame(flameIn * fade, now)
  }

  function tick(now) {
    if (!alive) return
    draw(now || performance.now())
    if (performance.now() - started > END + 40) return
    frame = requestAnimationFrame(tick)
  }

  const rebuild = () => {
    if (!alive || performance.now() - started > END) return
    sample()
  }

  document.fonts.load('160px "ZCOOL QingKe HuangYou"').then(() => {
    if (!alive) return
    sample()
    frame = requestAnimationFrame(tick)
  })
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
.sign {
  position: absolute;
  inset: 0;
  z-index: 4;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

@media (prefers-reduced-motion: reduce) {
  .sign {
    display: none;
  }
}
</style>
