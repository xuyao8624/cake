const BPM = 76
const QUARTER = 60 / BPM
const LOOP = 32
const MELODY = 0.15
const CHORD = 0.045

// 原创的暖调小曲子，4/4，八小节一轮。t 是四分音符位置。
const NOTES = [
  { t: 0, n: 76, d: 1, v: MELODY, kind: 'melody' },
  { t: 1, n: 79, d: 1, v: MELODY, kind: 'melody' },
  { t: 2, n: 81, d: 1.5, v: MELODY, kind: 'melody' },
  { t: 4, n: 79, d: 1, v: MELODY, kind: 'melody' },
  { t: 5, n: 76, d: 1, v: MELODY, kind: 'melody' },
  { t: 6, n: 74, d: 2, v: MELODY, kind: 'melody' },
  { t: 8, n: 72, d: 1, v: MELODY, kind: 'melody' },
  { t: 9, n: 76, d: 1, v: MELODY, kind: 'melody' },
  { t: 10, n: 79, d: 2, v: MELODY, kind: 'melody' },
  { t: 12, n: 81, d: 1, v: MELODY, kind: 'melody' },
  { t: 13, n: 79, d: 1, v: MELODY, kind: 'melody' },
  { t: 14, n: 76, d: 2, v: MELODY, kind: 'melody' },
  { t: 16, n: 74, d: 1, v: MELODY, kind: 'melody' },
  { t: 17, n: 77, d: 1, v: MELODY, kind: 'melody' },
  { t: 18, n: 81, d: 1.5, v: MELODY, kind: 'melody' },
  { t: 20, n: 79, d: 1, v: MELODY, kind: 'melody' },
  { t: 21, n: 77, d: 1, v: MELODY, kind: 'melody' },
  { t: 22, n: 74, d: 2, v: MELODY, kind: 'melody' },
  { t: 24, n: 72, d: 1, v: MELODY, kind: 'melody' },
  { t: 25, n: 76, d: 1, v: MELODY, kind: 'melody' },
  { t: 26, n: 79, d: 1, v: MELODY, kind: 'melody' },
  { t: 28, n: 77, d: 1, v: MELODY, kind: 'melody' },
  { t: 29, n: 74, d: 1, v: MELODY, kind: 'melody' },
  { t: 30, n: 72, d: 2, v: MELODY, kind: 'melody' },

  { t: 0, n: 60, d: 4, v: CHORD, kind: 'chord' },
  { t: 0, n: 64, d: 4, v: CHORD, kind: 'chord' },
  { t: 0, n: 67, d: 4, v: CHORD, kind: 'chord' },
  { t: 4, n: 59, d: 4, v: CHORD, kind: 'chord' },
  { t: 4, n: 62, d: 4, v: CHORD, kind: 'chord' },
  { t: 4, n: 67, d: 4, v: CHORD, kind: 'chord' },
  { t: 8, n: 57, d: 4, v: CHORD, kind: 'chord' },
  { t: 8, n: 60, d: 4, v: CHORD, kind: 'chord' },
  { t: 8, n: 64, d: 4, v: CHORD, kind: 'chord' },
  { t: 12, n: 55, d: 4, v: CHORD, kind: 'chord' },
  { t: 12, n: 59, d: 4, v: CHORD, kind: 'chord' },
  { t: 12, n: 62, d: 4, v: CHORD, kind: 'chord' },
  { t: 16, n: 53, d: 4, v: CHORD, kind: 'chord' },
  { t: 16, n: 57, d: 4, v: CHORD, kind: 'chord' },
  { t: 16, n: 60, d: 4, v: CHORD, kind: 'chord' },
  { t: 20, n: 55, d: 4, v: CHORD, kind: 'chord' },
  { t: 20, n: 59, d: 4, v: CHORD, kind: 'chord' },
  { t: 20, n: 62, d: 4, v: CHORD, kind: 'chord' },
  { t: 24, n: 57, d: 4, v: CHORD, kind: 'chord' },
  { t: 24, n: 60, d: 4, v: CHORD, kind: 'chord' },
  { t: 24, n: 64, d: 4, v: CHORD, kind: 'chord' },
  { t: 28, n: 55, d: 4, v: CHORD, kind: 'chord' },
  { t: 28, n: 60, d: 4, v: CHORD, kind: 'chord' },
  { t: 28, n: 64, d: 4, v: CHORD, kind: 'chord' },
]

function midiToFreq(midi) {
  return 440 * 2 ** ((midi - 69) / 12)
}

export function createBgm() {
  let ctx = null
  let master = null
  let timer = 0
  let nextTime = 0
  let step = 0
  let playing = false
  let starting = false

  function ensure() {
    if (ctx) return true
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return false

    ctx = new AudioCtx()
    master = ctx.createGain()
    master.gain.value = 0.0001

    const delay = ctx.createDelay()
    delay.delayTime.value = 0.22
    const feedback = ctx.createGain()
    feedback.gain.value = 0.16
    const echo = ctx.createGain()
    echo.gain.value = 0.18
    const soften = ctx.createBiquadFilter()
    soften.type = 'lowpass'
    soften.frequency.value = 2400

    master.connect(ctx.destination)
    master.connect(soften)
    soften.connect(delay)
    delay.connect(feedback)
    feedback.connect(delay)
    delay.connect(echo)
    echo.connect(ctx.destination)
    return true
  }

  function playTone(time, midi, quarters, velocity, soft) {
    const dur = Math.max(0.28, quarters * QUARTER * 0.92)
    const freq = midiToFreq(midi)
    const gain = ctx.createGain()
    const peak = Math.max(velocity, 0.0002)
    gain.gain.setValueAtTime(0.0001, time)
    gain.gain.exponentialRampToValueAtTime(peak, time + (soft ? 0.06 : 0.02))
    gain.gain.exponentialRampToValueAtTime(peak * 0.55, time + dur * 0.45)
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur)

    const partials = soft
      ? [[1, 1]]
      : [[1, 0.86], [2, 0.12]]
    for (const [mult, amp] of partials) {
      const osc = ctx.createOscillator()
      const partial = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq * mult, time)
      partial.gain.value = amp
      osc.connect(partial)
      partial.connect(gain)
      osc.start(time)
      osc.stop(time + dur + 0.04)
    }
    gain.connect(master)
  }

  function schedule() {
    if (!playing || !ctx) return
    while (nextTime < ctx.currentTime + 0.45) {
      const beat = step % LOOP
      for (const note of NOTES) {
        if (note.t !== beat) continue
        playTone(nextTime, note.n, note.d, note.v, note.kind === 'chord')
      }
      nextTime += QUARTER
      step += 1
    }
  }

  async function start() {
    if (playing) return true
    if (!ensure() || starting) return false
    starting = true
    try {
      if (ctx.state === 'suspended') {
        try {
          await ctx.resume()
        } catch {
          return false
        }
      }
      if (ctx.state !== 'running') return false
      const now = ctx.currentTime
      master.gain.cancelScheduledValues(now)
      master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), now)
      master.gain.linearRampToValueAtTime(0.9, now + 0.35)
      if (playing) return true
      playing = true
      nextTime = now + 0.06
      step = 0
      schedule()
      timer = window.setInterval(schedule, 90)
      return true
    } finally {
      starting = false
    }
  }

  function stop() {
    playing = false
    window.clearInterval(timer)
    timer = 0
    if (!ctx || !master) return
    const now = ctx.currentTime
    master.gain.cancelScheduledValues(now)
    master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), now)
    master.gain.linearRampToValueAtTime(0.0001, now + 0.25)
  }

  function dispose() {
    stop()
    ctx?.close()
    ctx = null
    master = null
  }

  return { start, stop, dispose }
}
