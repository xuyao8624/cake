<template>
  <section class="finale">
    <canvas ref="skyRef" class="night" aria-hidden="true"></canvas>
    <h1 class="title">
      <span class="tick left" aria-hidden="true"></span>
      <span class="words">Happy Birthday</span>
      <span class="tick right" aria-hidden="true"></span>
      <i class="spark s1"></i>
      <i class="spark s2"></i>
      <i class="spark s3"></i>
    </h1>

    <div class="cake-wrap">
      <div ref="stageRef" class="cake-stage">
        <canvas ref="canvasRef" class="cake-particles"></canvas>
      </div>
      <p class="gold">HAPPY</p>
    </div>

    <p class="wish">
      <span class="poem">
        <span class="mark">˗ˋˏ🎂ˎˊ˗ +1歲〜*</span>
        <span class="line">“吃好 睡好，小事不恼，</span>
        <span class="line indent">欢愉且胜意，万事皆可期”</span>
      </span>
    </p>
  </section>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from 'vue'

const VIEW_W = 360
const VIEW_H = 480
const CX = 180

const stageRef = ref(null)
const canvasRef = ref(null)
const skyRef = ref(null)
let stop = () => {}

function galaxyHue() {
  const roll = Math.random()
  if (roll < 0.58) return 204 + Math.random() * 26
  if (roll < 0.88) return 276 + Math.random() * 28
  return 36 + Math.random() * 14
}

function add(list, x, y, z, extra = {}) {
  const spark = extra.spark ?? false
  list.push({
    x,
    y,
    z,
    phase: Math.random() * Math.PI * 2,
    size: extra.size ?? (spark ? 0.42 + Math.random() * 0.55 : 0.28 + Math.random() * 0.42),
    hue: extra.hue ?? galaxyHue(),
    spark,
    flame: extra.flame ?? false,
    wax: extra.wax ?? false,
    streak: !extra.flame && Math.random() < (spark ? 0.04 : 0.012) ? 2.2 + Math.random() * 3.2 : 0,
    order: extra.order ?? Math.random(),
    band: extra.band ?? 'bottom',
  })
}

function fillTier(list, cx, y0, y1, rx, band) {
  const count = Math.round(rx * (y1 - y0) * 0.62)
  for (let i = 0; i < count; i += 1) {
    const shell = Math.random() < 0.5
    const rad = shell ? 0.9 + Math.random() * 0.1 : Math.sqrt(Math.random()) * 0.9
    const angle = Math.random() * Math.PI * 2
    const ruffle = shell ? 1 + Math.sin(angle * 9) * 0.035 : 1
    const y = y0 + Math.random() * (y1 - y0)
    const grown = (y1 - y) / (y1 - y0)
    add(
      list,
      cx + Math.cos(angle) * rx * rad * ruffle,
      y,
      Math.sin(angle) * rad,
      {
        spark: shell && Math.random() < 0.28,
        hue: galaxyHue(),
        band,
        order: Math.min(1, Math.max(0, grown * 0.86 + Math.random() * 0.14)),
      },
    )
  }
}

function frostingLip(list, cx, cy, rx, ry, waves, band, orderBase = 0) {
  const count = Math.round(rx * 2.4)
  for (let i = 0; i < count; i += 1) {
    const angle = Math.random() * Math.PI * 2
    const wave = Math.sin(angle * waves)
    const rad = 0.94 + Math.random() * 0.1
    add(
      list,
      cx + Math.cos(angle) * rx * rad,
      cy + Math.sin(angle) * ry + wave * 3.2 + (Math.random() - 0.5) * 3,
      Math.sin(angle),
      { spark: true, size: 0.3 + Math.random() * 0.4, hue: 40 + Math.random() * 14, band, order: Math.min(1, orderBase + Math.random() * 0.16) },
    )
  }
}

function spiral(list, cx, y0, y1, rx, turns, band) {
  const steps = Math.round(rx * turns * 1.3)
  for (let i = 0; i < steps; i += 1) {
    const t = i / steps
    const angle = t * turns * Math.PI * 2 + 0.4
    const y = y0 + t * (y1 - y0)
    const z = Math.sin(angle)
    for (let k = 0; k < 3; k += 1) {
      add(
        list,
        cx + Math.cos(angle) * rx * (0.9 + Math.random() * 0.08) + (Math.random() - 0.5) * 7,
        y + (Math.random() - 0.5) * 6,
        z,
        {
          spark: true,
          size: 0.34 + Math.random() * 0.5,
          hue: galaxyHue(),
          band,
          order: Math.min(1, (1 - t) * 0.86 + Math.random() * 0.14),
        },
      )
    }
  }
}

function rose(list, x, y, scale, band, orderStart = 0.25) {
  const count = 72
  for (let i = 0; i < count; i += 1) {
    const t = i / count
    const angle = t * Math.PI * 4.4
    const radius = scale * (0.12 + t * 0.88)
    add(
      list,
      x + Math.cos(angle) * radius + (Math.random() - 0.5) * 1.6,
      y + Math.sin(angle) * radius * 0.78 + (Math.random() - 0.5) * 1.6,
      1,
      {
        spark: true,
        hue: 312 + Math.random() * 28,
        size: 0.28 + Math.random() * 0.38,
        band,
        order: Math.min(1, orderStart + t * 0.22),
      },
    )
  }
}

function baseRing(list) {
  for (let i = 0; i < 280; i += 1) {
    const angle = (i / 280) * Math.PI * 2
    add(
      list,
      CX + Math.cos(angle) * (146 + Math.random() * 8),
      454 + Math.sin(angle) * 9,
      Math.sin(angle),
      {
        spark: true,
        hue: 40 + Math.random() * 12,
        size: 0.28 + Math.random() * 0.34,
        band: 'ring',
        order: (i / 280) * 0.72,
      },
    )
  }
}

function candle(list, tips, x, foot, turn, height, lean) {
  const top = foot - height
  for (let i = 0; i < 88; i += 1) {
    const y = top + Math.random() * (foot - top)
    const along = (y - top) / (foot - top)
    add(list, x + (Math.random() - 0.5) * 3.1, y, 2, {
      wax: true,
      hue: 42,
      size: 0.32 + Math.random() * 0.22,
      band: 'candle',
      order: turn + (1 - along) * 0.08,
    })
  }
  for (let i = 0; i < 16; i += 1) {
    const rise = Math.random()
    add(list, x + (Math.random() - 0.5) * (6 * (1 - rise)), top - rise * 12, 2.2, {
      flame: true,
      size: 0.62 + Math.random() * 0.36,
      band: 'candle',
      order: turn + 0.1,
    })
  }
  tips.push({ x, y: top, order: turn + 0.1, phase: Math.random() * Math.PI * 2, lean })
}

function createCake() {
  const list = []
  const tips = []
  const tiers = [
    { band: 'top', y0: 132, y1: 206, rx: 58, ry: 14, waves: 8, turns: 1.15 },
    { band: 'middle', y0: 198, y1: 314, rx: 98, ry: 18, waves: 9, turns: 1.35 },
    { band: 'bottom', y0: 304, y1: 446, rx: 138, ry: 22, waves: 11, turns: 1.55 },
  ]
  tiers.forEach((tier) => {
    fillTier(list, CX, tier.y0, tier.y1, tier.rx, tier.band)
    frostingLip(list, CX, tier.y0 + 4, tier.rx, tier.ry, tier.waves, tier.band, 0.8)
    frostingLip(list, CX, tier.y1 - 6, tier.rx * 0.98, tier.ry * 0.75, tier.waves, tier.band, 0.02)
    spiral(list, CX, tier.y0 + 18, tier.y1 - 14, tier.rx * 0.96, tier.turns, tier.band)
  })
  baseRing(list)
  ;[-1.15, -0.58, 0, 0.58, 1.15].forEach((angle, index) => {
    rose(list, CX + Math.sin(angle) * 112, 428 + Math.cos(angle) * 8, 17, 'ring', 0.18 + index * 0.12)
  })
  ;[
    [CX - 78, 392, 16, 'bottom', 0.22],
    [CX - 58, 348, 15, 'bottom', 0.42],
    [CX - 36, 292, 14, 'middle', 0.28],
    [CX - 52, 236, 13, 'middle', 0.62],
    [CX - 28, 176, 12, 'top', 0.4],
    [CX + 70, 372, 14, 'bottom', 0.55],
    [CX + 46, 268, 12, 'middle', 0.5],
  ].forEach(([x, y, scale, band, order]) => rose(list, x, y, scale, band, order))
  rose(list, CX, 120, 16, 'candle', 0)
  ;[
    { x: -44, y: 116, h: 70, lean: -1 },
    { x: -30, y: 124, h: 84, lean: -0.65 },
    { x: -16, y: 130, h: 76, lean: -0.3 },
    { x: 0, y: 98, h: 56, lean: 0.05 },
    { x: 18, y: 130, h: 96, lean: 0.32 },
    { x: 32, y: 123, h: 80, lean: 0.68 },
    { x: 46, y: 116, h: 72, lean: 1 },
  ].forEach((item, index) => {
    candle(list, tips, CX + item.x, item.y, index / 7, item.h, item.lean)
  })
  list.sort((a, b) => a.z - b.z)
  return { particles: list, candleTips: tips }
}

onMounted(() => {
  const stage = stageRef.value
  const canvas = canvasRef.value
  const ctx = canvas.getContext('2d')
  const sky = skyRef.value
  const sctx = sky.getContext('2d')
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const shift = 3400
  const { particles, candleTips } = createCake()
  const bands = {
    ring: [10040 + shift, 1200],
    bottom: [10840 + shift, 1400],
    middle: [11840 + shift, 1400],
    top: [12840 + shift, 1200],
    candle: [13200 + shift, 2400],
  }
  const bokeh = Array.from({ length: 32 }, () => ({
    x: Math.random(),
    y: 0.38 + Math.random() * 0.5,
    r: 7 + Math.random() * 20,
    hue: [328, 42, 198, 278, 16][Math.floor(Math.random() * 5)],
    phase: Math.random() * Math.PI * 2,
  }))
  const horizon = Array.from({ length: 64 }, () => ({
    x: Math.random(),
    y: 0.6 + Math.random() * 0.05,
    phase: Math.random() * Math.PI * 2,
    hue: Math.random() > 0.72 ? 198 : 36,
  }))
  const makeHeart = (count) => Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * Math.PI * 2
    return {
      x: 16 * Math.sin(angle) ** 3,
      y: -(13 * Math.cos(angle) - 5 * Math.cos(2 * angle) - 2 * Math.cos(3 * angle) - Math.cos(4 * angle)),
      phase: Math.random() * Math.PI * 2,
    }
  })
  const heart = makeHeart(140)
  const miniHeart = makeHeart(18)
  const heartAt = 14600 + shift
  const satellites = [
    { x: 0.2, y: 0.4, scale: 1.15, at: 15000 + shift },
    { x: 0.8, y: 0.38, scale: 0.95, at: 15400 + shift },
    { x: 0.32, y: 0.22, scale: 0.72, at: 15800 + shift },
    { x: 0.7, y: 0.2, scale: 0.8, at: 16200 + shift },
  ]
  const floaters = Array.from({ length: 16 }, () => ({
    x: 0.16 + Math.random() * 0.68,
    phase: Math.random() * Math.PI * 2,
    speed: 0.08 + Math.random() * 0.1,
    scale: 0.42 + Math.random() * 0.38,
  }))
  const bursts = []
  const burstMarks = [11740, 13040, 14240, 15800, 17600].map((mark) => mark + shift)
  let width = 0
  let height = 0
  let skyWidth = 0
  let skyHeight = 0
  let dpr = 2
  const started = performance.now()
  const layers = Array.from({ length: 8 }, () => {
    const plate = document.createElement('canvas')
    return { plate, pctx: plate.getContext('2d') }
  })

  function layerOf(z) {
    return Math.max(0, Math.min(7, Math.floor(((z + 1) / 3.2) * 8)))
  }

  function paintGrain(target, particle, twinkle, x, y, sy) {
    const alpha = Math.min(1, twinkle * (0.82 + (particle.z + 1) * 0.12))
    const grain = (particle.spark ? 0.95 : 0.58) * (0.82 + particle.size * 0.4)
    if (particle.flame) {
      target.fillStyle = `rgba(255, 176, 64, ${0.5 * twinkle})`
      target.beginPath()
      target.arc(x, y, grain * 2.2, 0, Math.PI * 2)
      target.fill()
      target.fillStyle = `rgba(255, 248, 230, ${0.95 * twinkle})`
      target.beginPath()
      target.arc(x, y, grain * 0.7, 0, Math.PI * 2)
      target.fill()
      return
    }
    if (particle.wax) {
      target.fillStyle = `rgba(255, 228, 196, ${0.42 * twinkle})`
      target.beginPath()
      target.arc(x, y, grain * 1.2, 0, Math.PI * 2)
      target.fill()
      target.fillStyle = `rgba(255, 250, 240, ${0.92 * twinkle})`
      target.beginPath()
      target.arc(x, y, grain * 0.4, 0, Math.PI * 2)
      target.fill()
      return
    }
    target.fillStyle = `hsla(${particle.hue}, 100%, ${particle.spark ? 58 : 48}%, ${alpha * (particle.spark ? 0.82 : 0.7)})`
    target.beginPath()
    target.arc(x, y, grain * 1.45, 0, Math.PI * 2)
    target.fill()
    target.fillStyle = particle.spark
      ? `hsla(${particle.hue}, 100%, 78%, ${Math.min(1, alpha)})`
      : `hsla(${particle.hue}, 100%, 62%, ${Math.min(1, alpha)})`
    target.beginPath()
    target.arc(x, y, grain * 0.42, 0, Math.PI * 2)
    target.fill()
    if (particle.streak) {
      target.strokeStyle = `hsla(${particle.hue}, 100%, 86%, ${alpha * 0.55})`
      target.lineWidth = 0.6
      target.beginPath()
      target.moveTo(x, y - particle.streak * sy * 0.2)
      target.lineTo(x, y + particle.streak * sy * 0.65)
      target.stroke()
    }
  }

  function resize() {
    const rect = stage.getBoundingClientRect()
    dpr = Math.max(2, Math.min(window.devicePixelRatio || 1, 3))
    width = rect.width
    height = rect.height
    canvas.width = Math.max(1, Math.floor(width * dpr))
    canvas.height = Math.max(1, Math.floor(height * dpr))
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    layers.forEach((layer) => {
      layer.plate.width = canvas.width
      layer.plate.height = canvas.height
      layer.pctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      layer.pctx.globalCompositeOperation = 'lighter'
    })
    particles.forEach((particle) => {
      particle.baked = false
    })
  }

  function resizeSky() {
    const dpr = Math.max(2, Math.min(window.devicePixelRatio || 1, 2))
    skyWidth = window.innerWidth
    skyHeight = window.innerHeight
    sky.width = Math.max(1, Math.floor(skyWidth * dpr))
    sky.height = Math.max(1, Math.floor(skyHeight * dpr))
    sky.style.width = `${skyWidth}px`
    sky.style.height = `${skyHeight}px`
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  function drawSky(now) {
    if (!skyWidth || !skyHeight) return
    const elapsed = reduced ? 19000 + shift : now - started
    sctx.clearRect(0, 0, skyWidth, skyHeight)
    sctx.fillStyle = 'rgba(3, 6, 18, 0.8)'
    sctx.fillRect(0, 0, skyWidth, skyHeight)
    ;[
      [0.2, 0.4, 300, 'rgba(92, 46, 168, 0.32)'],
      [0.76, 0.28, 260, 'rgba(32, 74, 170, 0.26)'],
      [0.5, 0.66, 340, 'rgba(130, 48, 120, 0.18)'],
    ].forEach(([x, y, radius, color]) => {
      const gradient = sctx.createRadialGradient(x * skyWidth, y * skyHeight, 8, x * skyWidth, y * skyHeight, radius)
      gradient.addColorStop(0, color)
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0)')
      sctx.fillStyle = gradient
      sctx.beginPath()
      sctx.arc(x * skyWidth, y * skyHeight, radius, 0, Math.PI * 2)
      sctx.fill()
    })
    const moonX = skyWidth * 0.8
    const moonY = skyHeight * 0.2
    const moon = sctx.createRadialGradient(moonX, moonY, 2, moonX, moonY, 78)
    moon.addColorStop(0, 'rgba(255, 248, 226, 0.96)')
    moon.addColorStop(0.16, 'rgba(255, 232, 186, 0.34)')
    moon.addColorStop(1, 'rgba(255, 232, 186, 0)')
    sctx.fillStyle = moon
    sctx.beginPath()
    sctx.arc(moonX, moonY, 78, 0, Math.PI * 2)
    sctx.fill()
    horizon.forEach((light) => {
      const twinkle = 0.3 + Math.sin(now / 380 + light.phase) * 0.35
      sctx.fillStyle = `hsla(${light.hue}, 92%, 68%, ${twinkle})`
      sctx.beginPath()
      sctx.arc(light.x * skyWidth, light.y * skyHeight, 1.25, 0, Math.PI * 2)
      sctx.fill()
    })
    const floor = sctx.createRadialGradient(skyWidth * 0.5, skyHeight * 0.74, 8, skyWidth * 0.5, skyHeight * 0.78, skyWidth * 0.24)
    floor.addColorStop(0, 'rgba(126, 78, 186, 0.28)')
    floor.addColorStop(1, 'rgba(0, 0, 0, 0)')
    sctx.fillStyle = floor
    sctx.beginPath()
    sctx.ellipse(skyWidth * 0.5, skyHeight * 0.76, skyWidth * 0.22, 28, 0, 0, Math.PI * 2)
    sctx.fill()
    sctx.globalCompositeOperation = 'lighter'
    bokeh.forEach((orb) => {
      const y = orb.y * skyHeight + Math.sin(now / 1500 + orb.phase) * 7
      const glow = sctx.createRadialGradient(orb.x * skyWidth, y, 0, orb.x * skyWidth, y, orb.r)
      glow.addColorStop(0, `hsla(${orb.hue}, 92%, 74%, 0.62)`)
      glow.addColorStop(1, `hsla(${orb.hue}, 90%, 58%, 0)`)
      sctx.fillStyle = glow
      sctx.beginPath()
      sctx.arc(orb.x * skyWidth, y, orb.r, 0, Math.PI * 2)
      sctx.fill()
    })
    if (!reduced && elapsed > 9340 + shift && elapsed < 10840 + shift) {
      const progress = (elapsed - (9340 + shift)) / 1500
      const x = skyWidth * (0.74 - progress * 0.24)
      const y = skyHeight * (0.16 + progress * 0.3)
      sctx.strokeStyle = 'rgba(255, 255, 255, 0.55)'
      sctx.lineWidth = 1.1
      sctx.beginPath()
      sctx.moveTo(x + 110 * (1 - progress), y - 128 * (1 - progress))
      sctx.lineTo(x, y)
      sctx.stroke()
      for (let bead = 0; bead < 14; bead += 1) {
        const t = bead / 14
        sctx.fillStyle = `rgba(255, 244, 214, ${(1 - t) * 0.8})`
        sctx.beginPath()
        sctx.arc(x + 110 * (1 - progress) * t, y - 128 * (1 - progress) * t, 1.1 + (1 - t) * 0.6, 0, Math.PI * 2)
        sctx.fill()
      }
      sctx.fillStyle = 'rgba(255, 255, 255, 0.95)'
      sctx.beginPath()
      sctx.arc(x, y, 3.6, 0, Math.PI * 2)
      sctx.fill()
    }
    burstMarks.forEach((mark, index) => {
      if (elapsed > mark && !bursts[index]) {
        bursts[index] = {
          born: elapsed,
          x: skyWidth * (0.26 + index * 0.24),
          y: skyHeight * (0.18 + (index % 2) * 0.08),
          hue: [40, 326, 198][index % 3],
          dots: Array.from({ length: 40 }, () => ({
            angle: Math.random() * Math.PI * 2,
            speed: 0.45 + Math.random() * 1.25,
          })),
        }
      }
    })
    bursts.forEach((burst) => {
      if (!burst) return
      const age = reduced ? 0.35 : (elapsed - burst.born) / 1500
      if (age < 0 || age > 1) return
      burst.dots.forEach((dot) => {
        const distance = dot.speed * age * 78
        sctx.fillStyle = `hsla(${burst.hue}, 100%, 74%, ${(1 - age) * 0.9})`
        sctx.beginPath()
        sctx.arc(
          burst.x + Math.cos(dot.angle) * distance,
          burst.y + Math.sin(dot.angle) * distance + age * 16,
          1.35,
          0,
          Math.PI * 2,
        )
        sctx.fill()
      })
    })
    if (elapsed > heartAt) {
      const fade = Math.min(1, (elapsed - heartAt) / 800)
      const grow = 0.55 + Math.min(1, (elapsed - heartAt) / 1000) * 0.45
      const stageBox = stageRef.value.getBoundingClientRect()
      const skyBox = sky.getBoundingClientRect()
      const hx = stageBox.left + stageBox.width / 2 - skyBox.left
      const hy = stageBox.top + stageBox.height * 0.05 - skyBox.top
      const wash = sctx.createRadialGradient(hx, hy, 6, hx, hy, 120)
      wash.addColorStop(0, `rgba(255, 154, 198, ${0.38 * fade})`)
      wash.addColorStop(1, 'rgba(255, 154, 198, 0)')
      sctx.fillStyle = wash
      sctx.beginPath()
      sctx.arc(hx, hy, 120, 0, Math.PI * 2)
      sctx.fill()
      heart.forEach((point) => {
        const twinkle = 0.55 + Math.sin(now / 160 + point.phase) * 0.45
        sctx.fillStyle = `rgba(255, 182, 214, ${fade * twinkle})`
        sctx.beginPath()
        sctx.arc(hx + point.x * 3.5 * grow, hy + point.y * 3.5 * grow, 1.7, 0, Math.PI * 2)
        sctx.fill()
        sctx.fillStyle = `rgba(255, 244, 250, ${fade * twinkle * 0.85})`
        sctx.beginPath()
        sctx.arc(hx + point.x * 3.5 * grow, hy + point.y * 3.5 * grow, 0.7, 0, Math.PI * 2)
        sctx.fill()
      })
      satellites.forEach((item) => {
        if (elapsed < item.at) return
        const itemFade = Math.min(1, (elapsed - item.at) / 600)
        const drift = Math.sin(now / 900 + item.x * 8) * 6
        miniHeart.forEach((point) => {
          const twinkle = 0.45 + Math.sin(now / 220 + point.phase) * 0.4
          sctx.fillStyle = `rgba(255, 176, 210, ${itemFade * twinkle})`
          sctx.beginPath()
          sctx.arc(
            item.x * skyWidth + point.x * item.scale,
            item.y * skyHeight + point.y * item.scale + drift,
            1.05,
            0,
            Math.PI * 2,
          )
          sctx.fill()
        })
      })
      floaters.forEach((floater) => {
        const travel = ((elapsed - heartAt) / 9000 * floater.speed + floater.phase) % 1
        const y = skyHeight * (0.7 - travel * 0.46)
        const sway = Math.sin(now / 700 + floater.phase) * 10
        miniHeart.forEach((point) => {
          sctx.fillStyle = `rgba(255, 186, 216, ${(1 - travel) * fade * 0.85})`
          sctx.beginPath()
          sctx.arc(
            floater.x * skyWidth + sway + point.x * floater.scale,
            y + point.y * floater.scale,
            0.9,
            0,
            Math.PI * 2,
          )
          sctx.fill()
        })
      })
    }
    sctx.globalCompositeOperation = 'source-over'
  }

  function draw(now) {
    if (!width || !height) return
    ctx.clearRect(0, 0, width, height)
    const elapsed = reduced ? 19000 + shift : now - started
    const sx = width / VIEW_W
    const sy = height / VIEW_H
    ctx.globalCompositeOperation = 'lighter'
    if (!reduced) {
      ;[
        { start: 10840 + shift, dur: 1400, y: 378, rx: 122, ry: 16 },
        { start: 11840 + shift, dur: 1400, y: 258, rx: 88, ry: 13 },
        { start: 12840 + shift, dur: 1200, y: 168, rx: 50, ry: 9 },
      ].forEach((orbit) => {
        if (elapsed < orbit.start || elapsed > orbit.start + orbit.dur) return
        const progress = (elapsed - orbit.start) / orbit.dur
        for (let step = 16; step >= 0; step -= 1) {
          const back = step / 16
          const along = Math.max(0, progress - back * 0.28)
          const angle = along * Math.PI * 5.2
          const fade = 1 - back
          const orbitX = (CX + Math.cos(angle) * orbit.rx) * sx
          const orbitY = (orbit.y + Math.sin(angle) * orbit.ry - back * 10) * sy
          ctx.fillStyle = `rgba(255, 248, 230, ${0.12 + fade * 0.78})`
          ctx.beginPath()
          ctx.arc(orbitX, orbitY, 0.55 + fade * 1.55, 0, Math.PI * 2)
          ctx.fill()
        }
      })
    }
    particles.forEach((particle) => {
      if (particle.flame || particle.baked) return
      const slot = bands[particle.band] || bands.bottom
      if (!reduced && particle.order > (elapsed - slot[0]) / slot[1]) return
      const blink = Math.sin(particle.phase * 2)
      const twinkle = particle.spark ? 0.72 + blink * 0.28 : 0.9 + blink * 0.1
      const layer = layers[layerOf(particle.z)]
      paintGrain(layer.pctx, particle, twinkle, particle.x * sx, particle.y * sy, sy)
      particle.baked = true
    })
    layers.forEach((layer) => {
      ctx.drawImage(layer.plate, 0, 0, width, height)
    })
    particles.forEach((particle) => {
      if (!particle.flame) return
      const slot = bands[particle.band] || bands.bottom
      if (!reduced && particle.order > (elapsed - slot[0]) / slot[1]) return
      const blink = Math.sin(now / 180 + particle.phase)
      const twinkle = 0.72 + blink * 0.28
      paintGrain(
        ctx,
        particle,
        twinkle,
        particle.x * sx,
        (particle.y + Math.sin(now / 700 + particle.phase) * 0.18) * sy,
        sy,
      )
    })
    if (!reduced) {
      const slot = bands.candle
      const progress = (elapsed - slot[0]) / slot[1]
      candleTips.forEach((tip) => {
        const age = progress - tip.order
        if (age < 0) return
        const glow = 0.28 + Math.sin(now / 140 + tip.phase) * 0.1
        ctx.fillStyle = `rgba(255, 186, 90, ${glow})`
        ctx.beginPath()
        ctx.arc(tip.x * sx, tip.y * sy, 5.2, 0, Math.PI * 2)
        ctx.fill()
        if (age < 0.16) {
          const burst = 1 - age / 0.16
          for (let spark = 0; spark < 8; spark += 1) {
            const angle = tip.phase + (spark / 8) * Math.PI * 2
            ctx.fillStyle = `rgba(255, 236, 190, ${burst})`
            ctx.beginPath()
            ctx.arc(
              (tip.x + Math.cos(angle) * burst * 14) * sx,
              (tip.y - 4 - Math.sin(angle) * burst * 10) * sy,
              0.8 + burst,
              0,
              Math.PI * 2,
            )
            ctx.fill()
          }
        }
        for (let i = 0; i < 8; i += 1) {
          const speed = 680 + (i % 4) * 160
          const life = (now / speed + tip.phase + i * 0.13) % 1
          const rise = life * (46 + (i % 3) * 18)
          const fan = Math.sin(life * Math.PI) * tip.lean * (10 + i * 2.2) * life
          const x = tip.x + fan + Math.sin(tip.phase + i) * 1.4
          const y = tip.y - rise
          ctx.strokeStyle = `hsla(${32 + i * 8}, 100%, 76%, ${(1 - life) * 0.7})`
          ctx.lineWidth = 0.7
          ctx.beginPath()
          ctx.moveTo(x * sx, y * sy)
          ctx.lineTo((x - fan * 0.35) * sx, (y + 8 + life * 6) * sy)
          ctx.stroke()
          ctx.fillStyle = `hsla(${40 + (i % 3) * 18}, 100%, 78%, ${(1 - life) * 0.9})`
          ctx.beginPath()
          ctx.arc(x * sx, y * sy, 0.55 + (1 - life) * 0.7, 0, Math.PI * 2)
          ctx.fill()
        }
      })
    }
    ctx.globalCompositeOperation = 'source-over'
  }

  resize()
  resizeSky()
  const observer = new ResizeObserver(resize)
  observer.observe(stage)
  window.addEventListener('resize', resizeSky)
  let frame = 0
  let alive = true
  const tick = (now) => {
    if (!alive) return
    drawSky(now)
    draw(now)
    if (!reduced) frame = requestAnimationFrame(tick)
  }
  frame = requestAnimationFrame(tick)
  stop = () => {
    alive = false
    cancelAnimationFrame(frame)
    observer.disconnect()
    window.removeEventListener('resize', resizeSky)
  }
})

onUnmounted(() => stop())
</script>

<style scoped>
.finale {
  --cake: clamp(150px, min(24.5vw, 44vh), 400px);
  position: absolute;
  inset: 0;
  z-index: 3;
  animation: rise-in 1.15s ease 12.39s both;
}

.night {
  position: absolute;
  inset: 0;
  z-index: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.title,
.wish,
.cake-wrap {
  z-index: 1;
}

.title {
  position: absolute;
  top: 1.5%;
  left: 50%;
  margin: 0;
  transform: translateX(-50%) rotate(-2deg);
  font-family: Caveat, "Segoe Script", cursive;
  font-size: clamp(52px, 5.8vw, 84px);
  font-weight: 700;
  letter-spacing: 0.01em;
  white-space: nowrap;
  text-shadow: 0 0 18px rgba(255, 255, 255, 0.35);
}

.words {
  position: relative;
  display: inline-block;
  padding: 0 8px 6px;
}

.words::after {
  content: "";
  position: absolute;
  left: 4%;
  right: 28%;
  top: 18%;
  height: 10px;
  border-top: 4px solid rgba(255, 154, 176, 0.9);
  border-radius: 50%;
  transform: rotate(-6deg);
}

.tick {
  position: absolute;
  top: 18%;
  width: 28px;
  height: 36px;
  border-top: 4px solid #fff;
}

.tick.left {
  left: -18px;
  border-left: 4px solid #fff;
  border-radius: 16px 0 0 0;
  transform: rotate(18deg);
}

.tick.right {
  right: -16px;
  border-right: 4px solid #fff;
  border-radius: 0 16px 0 0;
  transform: rotate(-16deg);
}

.spark {
  position: absolute;
  width: 10px;
  height: 10px;
  background: #fff;
  clip-path: polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%);
}

.s1 { left: 18%; top: -6px; }
.s2 { right: 16%; bottom: -4px; transform: scale(0.7); }
.s3 { left: 46%; top: -16px; transform: scale(0.55); opacity: 0.8; }

.cake-wrap {
  position: absolute;
  left: 34%;
  top: 54%;
  width: var(--cake);
  transform: translate(-50%, -42%);
}

.cake-stage {
  position: relative;
  width: 100%;
  aspect-ratio: 360 / 480;
}

.cake-particles {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.gold {
  margin: -18px 0 0;
  text-align: center;
  font-family: Caveat, "Segoe Script", cursive;
  font-size: calc(var(--cake) * 0.14);
  letter-spacing: 0.14em;
  color: #f0d48a;
  text-shadow: 0 0 14px rgba(240, 200, 110, 0.55);
  animation: fade-up 0.8s ease 14.04s both;
}

.wish {
  position: absolute;
  left: calc(34% + var(--cake) / 2 + 1.2vw);
  top: 50%;
  width: max-content;
  max-width: 52vw;
  margin: 0;
  text-align: left;
  font-family: "Ma Shan Zheng", "KaiTi", "楷体", cursive;
  font-size: clamp(34px, 3.1vw, 48px);
  line-height: 1.55;
  text-shadow: 0 0 16px rgba(255, 255, 255, 0.28);
  animation: fade-up 0.9s ease 13.19s both;
}

.wish .poem {
  display: inline-block;
  text-align: left;
}

.wish .mark,
.wish .line {
  display: block;
  white-space: nowrap;
}

.wish .mark {
  margin-bottom: 4px;
  font-family: "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
  font-size: 0.92em;
  letter-spacing: 0;
}

.wish .indent {
  padding-left: 2.8em;
}

@keyframes rise-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes fade-up {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}

@media (max-width: 860px) {
  .finale {
    --cake: clamp(140px, min(68vw, 40vh), 280px);
  }

  .title {
    top: 4.5%;
    font-size: 44px;
  }

  .wish {
    left: 6%;
    right: 6%;
    top: auto;
    bottom: 4%;
    width: auto;
    max-width: none;
    font-size: 18px;
    text-align: center;
  }

  .wish .mark,
  .wish .line {
    white-space: normal;
  }

  .wish .indent {
    padding-left: 1.6em;
  }

  .cake-wrap {
    left: 50%;
    top: 46%;
    transform: translate(-50%, -46%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .finale,
  .wish,
  .gold {
    animation: none;
    opacity: 1;
  }

}
</style>
