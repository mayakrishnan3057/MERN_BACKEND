/**
 * Real-time client-side Canvas video/motion compositor, Reference Video analyzer,
 * Web Audio procedural soundtrack synthesizer, and MediaRecorder WebM exporter.
 */

export function buildCssFilter(grade = {}) {
  const b = grade.brightness ?? 100
  const c = grade.contrast ?? 100
  const s = grade.saturation ?? 100
  const h = grade.hue ?? 0
  const sep = grade.sepia ?? 0
  const blur = grade.blur ?? 0
  return `brightness(${b}%) contrast(${c}%) saturate(${s}%) hue-rotate(${h}deg) sepia(${sep}%) blur(${blur}px)`
}

const SCENE_PALETTES = {
  cyberpunk: ['#09091A', '#4C1D95', '#06B6D4', '#EC4899'],
  sunset: ['#1A0F0A', '#9A3412', '#F59E0B', '#FDE68A'],
  ocean: ['#020617', '#0E7490', '#1D4ED8', '#38BDF8'],
  forest: ['#052E16', '#047857', '#0F766E', '#6EE7B7'],
  crimson: ['#140814', '#9D174D', '#6D28D9', '#F472B6'],
  arctic: ['#09090B', '#1E293B', '#475569', '#CBD5E1'],
}

/**
 * Draw an animated cinematic procedural scene frame onto a canvas context.
 */
export function drawProceduralScene(ctx, w, h, presetId, timeSec, clipLabel = '') {
  const pal = SCENE_PALETTES[presetId] || SCENE_PALETTES.cyberpunk
  const t = timeSec

  // Animated diagonal gradient backdrop
  const angle = Math.sin(t * 0.35) * 0.4 + 0.6
  const grad = ctx.createLinearGradient(0, 0, w * angle, h)
  grad.addColorStop(0, pal[0])
  grad.addColorStop(0.45, pal[1])
  grad.addColorStop(1, pal[2])
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, w, h)

  // Glowing animated ambient orbs
  for (let i = 0; i < 3; i++) {
    const ox = w * (0.25 + 0.25 * i + Math.sin(t * (0.6 + i * 0.25) + i * 2) * 0.14)
    const oy = h * (0.35 + Math.cos(t * (0.45 + i * 0.2) + i) * 0.22)
    const radius = Math.min(w, h) * (0.32 + Math.sin(t * 0.8 + i) * 0.05)
    const orb = ctx.createRadialGradient(ox, oy, 0, ox, oy, radius)
    orb.addColorStop(0, `${pal[i === 2 ? 3 : 2]}55`)
    orb.addColorStop(0.6, `${pal[1]}18`)
    orb.addColorStop(1, 'transparent')
    ctx.fillStyle = orb
    ctx.fillRect(0, 0, w, h)
  }

  // Perspective cinema horizon grid / light streaks
  ctx.save()
  ctx.strokeStyle = `${pal[3]}22`
  ctx.lineWidth = Math.max(1, w / 900)
  const horizonY = h * 0.66
  for (let i = 0; i < 7; i++) {
    const p = ((i / 7 + t * 0.12) % 1)
    const y = horizonY + p * p * (h - horizonY)
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(w, y)
    ctx.stroke()
  }
  for (let i = -5; i <= 5; i++) {
    ctx.beginPath()
    ctx.moveTo(w / 2 + i * (w * 0.04), horizonY)
    ctx.lineTo(w / 2 + i * (w * 0.24), h)
    ctx.stroke()
  }
  ctx.restore()

  // Floating bokeh particles
  ctx.save()
  for (let i = 0; i < 16; i++) {
    const seed = i * 73.13
    const px = ((seed * 19 + t * (18 + (i % 5) * 8)) % (w + 60)) - 30
    const py = ((seed * 31 + Math.sin(t * 0.7 + i) * 40) % h + h) % h
    const r = Math.max(2, (w / 420) * (1.5 + (i % 4)))
    ctx.fillStyle = `${pal[3]}${i % 2 === 0 ? '40' : '22'}`
    ctx.beginPath()
    ctx.arc(px, py, r, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()

  // Subtle corner lens flare bar
  const barX = ((t * w * 0.22) % (w * 1.4)) - w * 0.2
  const flare = ctx.createLinearGradient(barX - w * 0.15, 0, barX + w * 0.15, 0)
  flare.addColorStop(0, 'transparent')
  flare.addColorStop(0.5, `${pal[3]}1A`)
  flare.addColorStop(1, 'transparent')
  ctx.fillStyle = flare
  ctx.fillRect(barX - w * 0.15, 0, w * 0.3, h)

  // Minimal watermark label inside corner when scene has label
  if (clipLabel) {
    ctx.save()
    ctx.fillStyle = 'rgba(255,255,255,0.16)'
    ctx.font = `500 ${Math.max(10, Math.round(w * 0.013))}px "JetBrains Mono", monospace`
    ctx.fillText(clipLabel.toUpperCase(), w * 0.03, h * 0.055)
    ctx.restore()
  }
}

/**
 * Draw a complete composited frame of a timeline project at `timeSec`.
 */
export function renderTimelineFrame(ctx, w, h, timeline, timeSec, mediaElements = {}, opts = {}) {
  ctx.save()
  ctx.fillStyle = '#09090B'
  ctx.fillRect(0, 0, w, h)

  const clips = timeline?.clips || []
  const overlays = timeline?.textOverlays || []
  const grade = timeline?.colorGrade || {}

  // Find active clip on V1
  const activeClip = clips.find((c) => timeSec >= c.start && timeSec < c.start + c.duration)

  if (activeClip) {
    const localTime = (timeSec - activeClip.start) * (activeClip.speed || 1)
    const progress = Math.max(0, Math.min(1, (timeSec - activeClip.start) / Math.max(0.1, activeClip.duration)))
    const fadeLen = Math.min(0.65, activeClip.duration * 0.22)
    const distStart = timeSec - activeClip.start
    const distEnd = activeClip.start + activeClip.duration - timeSec

    let alpha = activeClip.opacity ?? 1
    let zoomExtra = 1
    let translateX = 0
    let flashAlpha = 0

    // Transition In
    if (distStart < fadeLen && activeClip.transitionIn && activeClip.transitionIn !== 'none') {
      const p = distStart / fadeLen
      if (activeClip.transitionIn === 'fade' || activeClip.transitionIn === 'dissolve') alpha *= p
      if (activeClip.transitionIn === 'zoom') zoomExtra *= 1.18 - p * 0.18
      if (activeClip.transitionIn === 'slide') translateX = -(1 - p) * w * 0.35
      if (activeClip.transitionIn === 'flash') flashAlpha = (1 - p) * 0.85
    }
    // Transition Out
    if (distEnd < fadeLen && activeClip.transitionOut && activeClip.transitionOut !== 'none') {
      const p = distEnd / fadeLen
      if (activeClip.transitionOut === 'fade' || activeClip.transitionOut === 'dissolve') alpha *= p
      if (activeClip.transitionOut === 'zoom') zoomExtra *= 1 + (1 - p) * 0.2
      if (activeClip.transitionOut === 'slide') translateX = (1 - p) * w * 0.35
      if (activeClip.transitionOut === 'flash') flashAlpha = Math.max(flashAlpha, (1 - p) * 0.85)
    }

    // Subtle Ken Burns drift
    const kenBurns = 1 + progress * 0.035

    ctx.save()
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha))
    ctx.filter = buildCssFilter(grade)

    ctx.translate(w / 2 + translateX, h / 2)
    ctx.rotate(((activeClip.rotation || 0) * Math.PI) / 180)
    const s = (activeClip.scale || 1) * zoomExtra * kenBurns
    ctx.scale(activeClip.flipH ? -s : s, s)
    ctx.translate(-w / 2, -h / 2)

    const el = mediaElements[activeClip.mediaId]
    if (activeClip.type === 'video' && el && el.readyState >= 2) {
      drawCoverMedia(ctx, el, el.videoWidth || w, el.videoHeight || h, w, h)
    } else if (activeClip.type === 'image' && el && el.complete && el.naturalWidth > 0) {
      drawCoverMedia(ctx, el, el.naturalWidth, el.naturalHeight, w, h)
    } else {
      drawProceduralScene(ctx, w, h, activeClip.scenePreset || 'cyberpunk', localTime + (activeClip.trimStart || 0), activeClip.label)
    }
    ctx.restore()

    // Flash transition overlay
    if (flashAlpha > 0.01) {
      ctx.fillStyle = `rgba(255,255,255,${flashAlpha})`
      ctx.fillRect(0, 0, w, h)
    }
  } else {
    // Empty timeline canvas background
    ctx.fillStyle = '#0D0F14'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = 'rgba(255,255,255,0.22)'
    ctx.font = `500 ${Math.round(Math.min(w, h) * 0.04)}px Inter, sans-serif`
    ctx.textAlign = 'center'
    ctx.fillText('No clip at playhead', w / 2, h / 2)
    ctx.textAlign = 'left'
  }

  // Temperature color wash
  const temp = Number(grade.temperature || 0)
  if (Math.abs(temp) > 1) {
    ctx.fillStyle =
      temp > 0
        ? `rgba(245, 158, 11, ${Math.min(0.28, temp / 260)})`
        : `rgba(6, 182, 212, ${Math.min(0.28, Math.abs(temp) / 260)})`
    ctx.fillRect(0, 0, w, h)
  }

  // Vignette
  const vig = Number(grade.vignette || 0)
  if (vig > 0) {
    const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.25, w / 2, h / 2, Math.max(w, h) * 0.72)
    g.addColorStop(0, 'rgba(0,0,0,0)')
    g.addColorStop(1, `rgba(0,0,0,${Math.min(0.85, vig / 100)})`)
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
  }

  // Text overlays
  const scaleFactor = w / 960
  overlays.forEach((ov) => {
    if (timeSec < ov.start || timeSec > ov.start + ov.duration) return
    const elapsed = timeSec - ov.start
    const remaining = ov.start + ov.duration - timeSec
    const animDur = Math.min(0.45, ov.duration * 0.3)

    let alpha = 1
    let offsetY = 0
    let textScale = 1
    let displayText = ov.text || ''

    if (ov.animation === 'fade') {
      if (elapsed < animDur) alpha = elapsed / animDur
      if (remaining < animDur) alpha = Math.min(alpha, remaining / animDur)
    } else if (ov.animation === 'slideUp') {
      if (elapsed < animDur) {
        const p = elapsed / animDur
        alpha = p
        offsetY = (1 - p) * 32 * scaleFactor
      }
      if (remaining < animDur) alpha = Math.min(alpha, remaining / animDur)
    } else if (ov.animation === 'pop') {
      if (elapsed < animDur) {
        const p = elapsed / animDur
        textScale = 0.65 + Math.sin(p * Math.PI * 0.7) * 0.42
        alpha = Math.min(1, p * 1.4)
      }
      if (remaining < animDur) alpha = Math.min(alpha, remaining / animDur)
    } else if (ov.animation === 'typewriter') {
      const ratio = Math.min(1, elapsed / Math.max(0.4, ov.duration * 0.55))
      displayText = displayText.slice(0, Math.max(1, Math.ceil(displayText.length * ratio)))
    }

    ctx.save()
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha))
    const px = ((ov.x ?? 50) / 100) * w
    const py = ((ov.y ?? 50) / 100) * h + offsetY
    const fontSize = Math.max(14, Math.round((ov.fontSize || 42) * scaleFactor))
    ctx.font = `${ov.fontWeight || '700'} ${fontSize}px "Space Grotesk", Inter, sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.translate(px, py)
    ctx.scale(textScale, textScale)

    const metrics = ctx.measureText(displayText)
    const padX = fontSize * 0.48
    const padY = fontSize * 0.28
    if (ov.bgColor && ov.bgColor !== 'transparent') {
      ctx.fillStyle = ov.bgColor
      roundRect(ctx, -metrics.width / 2 - padX, -fontSize / 2 - padY, metrics.width + padX * 2, fontSize + padY * 2, fontSize * 0.22)
      ctx.fill()
    }

    ctx.shadowColor = 'rgba(0,0,0,0.55)'
    ctx.shadowBlur = 12 * scaleFactor
    ctx.fillStyle = ov.color || '#FFFFFF'
    ctx.fillText(displayText, 0, 0)
    ctx.restore()
  })

  // Optional Safe-Zone Guides
  if (opts.showGuides) {
    ctx.save()
    ctx.strokeStyle = 'rgba(34,211,238,0.32)'
    ctx.setLineDash([6, 6])
    ctx.lineWidth = 1
    ctx.strokeRect(w * 0.08, h * 0.08, w * 0.84, h * 0.84)
    ctx.beginPath()
    ctx.moveTo(w / 2, 0)
    ctx.lineTo(w / 2, h)
    ctx.moveTo(0, h / 2)
    ctx.lineTo(w, h / 2)
    ctx.stroke()
    ctx.restore()
  }

  ctx.restore()
}

function drawCoverMedia(ctx, media, mw, mh, cw, ch) {
  const mediaRatio = mw / mh
  const canvasRatio = cw / ch
  let dw = cw
  let dh = ch
  let dx = 0
  let dy = 0
  if (mediaRatio > canvasRatio) {
    dh = ch
    dw = ch * mediaRatio
    dx = (cw - dw) / 2
  } else {
    dw = cw
    dh = cw / mediaRatio
    dy = (ch - dh) / 2
  }
  ctx.drawImage(media, dx, dy, dw, dh)
}

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + rr, y)
  ctx.arcTo(x + w, y, x + w, y + h, rr)
  ctx.arcTo(x + w, y + h, x, y + h, rr)
  ctx.arcTo(x, y + h, x, y, rr)
  ctx.arcTo(x, y, x + w, y, rr)
  ctx.closePath()
}

export function getExportDimensions(aspectRatio, resolution) {
  const base = Number(resolution) || 720
  if (aspectRatio === '9:16') {
    const w = base % 2 === 0 ? base : base + 1
    const h = Math.round((w * 16) / 9)
    return { width: w, height: h % 2 === 0 ? h : h + 1 }
  }
  if (aspectRatio === '1:1') {
    return { width: base, height: base }
  }
  // 16:9 default
  const h = base % 2 === 0 ? base : base + 1
  const w = Math.round((h * 16) / 9)
  return { width: w % 2 === 0 ? w : w + 1, height: h }
}

/**
 * Analyze a user-uploaded Reference Video file right in the browser!
 * Extracts: duration, aspectRatio, detected scene cuts, color palette swatches,
 * estimated brightness/contrast/saturation/temperature, motion energy curve, and BPM pacing.
 */
export async function analyzeReferenceVideo(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const video = document.createElement('video')
    video.src = url
    video.muted = true
    video.playsInline = true
    video.crossOrigin = 'anonymous'

    video.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Could not decode this video format in the browser.'))
    }

    video.onloadedmetadata = async () => {
      try {
        const duration = Math.min(Math.max(video.duration || 10, 2), 180)
        const vw = video.videoWidth || 1280
        const vh = video.videoHeight || 720
        const ratio = vw / vh
        const aspectRatio = ratio < 0.78 ? '9:16' : ratio < 1.28 ? '1:1' : '16:9'

        const sampleCanvas = document.createElement('canvas')
        const sw = 96
        const sh = Math.max(54, Math.round(96 / ratio))
        sampleCanvas.width = sw
        sampleCanvas.height = sh
        const sctx = sampleCanvas.getContext('2d', { willReadFrequently: true })

        const samples = Math.min(18, Math.max(8, Math.floor(duration * 1.4)))
        const energyCurve = []
        const cuts = [0]
        const colorBuckets = new Map()

        let sumLum = 0
        let sumLumSq = 0
        let sumSat = 0
        let sumWarm = 0
        let totalPx = 0
        let prevData = null

        const seekTo = (time) =>
          new Promise((res) => {
            const onSeek = () => {
              video.removeEventListener('seeked', onSeek)
              res()
            }
            video.addEventListener('seeked', onSeek)
            video.currentTime = Math.min(time, Math.max(0, video.duration - 0.05))
          })

        for (let i = 0; i < samples; i++) {
          const ts = (i / samples) * duration
          await seekTo(ts)
          sctx.drawImage(video, 0, 0, sw, sh)
          const img = sctx.getImageData(0, 0, sw, sh).data

          let diffSum = 0
          for (let p = 0; p < img.length; p += 16) {
            const r = img[p]
            const g = img[p + 1]
            const b = img[p + 2]
            const lum = 0.299 * r + 0.587 * g + 0.114 * b
            const maxC = Math.max(r, g, b)
            const minC = Math.min(r, g, b)
            const sat = maxC === 0 ? 0 : (maxC - minC) / maxC

            sumLum += lum
            sumLumSq += lum * lum
            sumSat += sat
            sumWarm += r - b
            totalPx++

            // Quantized bucket for dominant palette
            const qr = Math.round(r / 48) * 48
            const qg = Math.round(g / 48) * 48
            const qb = Math.round(b / 48) * 48
            const key = `${Math.min(255, qr)},${Math.min(255, qg)},${Math.min(255, qb)}`
            colorBuckets.set(key, (colorBuckets.get(key) || 0) + 1)

            if (prevData) {
              diffSum += Math.abs(r - prevData[p]) + Math.abs(g - prevData[p + 1]) + Math.abs(b - prevData[p + 2])
            }
          }

          const avgDiff = prevData ? Math.min(100, Math.round((diffSum / (img.length / 16)) * 0.65)) : 28
          energyCurve.push(avgDiff)
          if (prevData && avgDiff > 34 && ts - cuts[cuts.length - 1] >= 1.1) {
            cuts.push(Number(ts.toFixed(1)))
          }
          prevData = new Uint8ClampedArray(img)
        }

        const meanLum = sumLum / Math.max(1, totalPx)
        const stdLum = Math.sqrt(Math.max(0, sumLumSq / Math.max(1, totalPx) - meanLum * meanLum))
        const meanSat = sumSat / Math.max(1, totalPx)
        const meanWarm = sumWarm / Math.max(1, totalPx)

        // Pick top 4 distinct palette hex swatches
        const sortedColors = [...colorBuckets.entries()].sort((a, b) => b[1] - a[1])
        const palette = []
        for (const [key] of sortedColors) {
          const [r, g, b] = key.split(',').map(Number)
          const hex = `#${[r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('')}`
          if (!palette.includes(hex)) palette.push(hex)
          if (palette.length >= 4) break
        }
        while (palette.length < 4) palette.push('#8B5CF6')

        const avgShotDuration = cuts.length > 1 ? Number((duration / cuts.length).toFixed(1)) : Number((duration / 4).toFixed(1))
        const bpm = Math.round(Math.max(76, Math.min(148, 180 / Math.max(1.2, avgShotDuration) + 38)))

        const brightness = Math.round(Math.max(85, Math.min(125, 92 + (meanLum / 255) * 32)))
        const contrast = Math.round(Math.max(92, Math.min(138, 90 + (stdLum / 80) * 42)))
        const saturation = Math.round(Math.max(75, Math.min(150, 78 + meanSat * 95)))
        const temperature = Math.round(Math.max(-30, Math.min(30, meanWarm * 0.6)))

        const avgEnergy = energyCurve.reduce((a, b) => a + b, 0) / Math.max(1, energyCurve.length)
        const transition = avgEnergy > 52 ? 'zoom' : avgEnergy > 34 ? 'flash' : avgEnergy > 22 ? 'dissolve' : 'fade'

        resolve({
          url,
          fileName: file.name,
          duration: Number(duration.toFixed(1)),
          width: vw,
          height: vh,
          aspectRatio,
          cuts: cuts.length >= 2 ? cuts : [0, Number((duration * 0.33).toFixed(1)), Number((duration * 0.66).toFixed(1))],
          avgShotDuration,
          bpm,
          energyCurve: energyCurve.slice(0, 12),
          palette,
          transition,
          colorGrade: {
            preset: 'custom',
            brightness,
            contrast,
            saturation,
            hue: 0,
            sepia: temperature > 12 ? 10 : 0,
            blur: 0,
            vignette: meanLum < 115 ? 42 : 24,
            temperature,
          },
          hookTitle: 'STYLE MATCHED CUT',
        })
      } catch (err) {
        URL.revokeObjectURL(url)
        reject(err)
      }
    }
  })
}

/**
 * Simple Web Audio procedural soundtrack player for studio preview.
 */
export class StudioAudioEngine {
  constructor() {
    this.ctx = null
    this.timer = null
    this.gain = null
    this.running = false
  }

  start(preset = 'synthwave', volume = 0.4) {
    this.stop()
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext
      if (!AudioCtx) return
      this.ctx = new AudioCtx()
      this.gain = this.ctx.createGain()
      this.gain.gain.value = Math.max(0.01, Math.min(0.6, volume * 0.35))
      this.gain.connect(this.ctx.destination)
      this.running = true

      const cfg = {
        synthwave: { bpm: 120, notes: [110, 130.8, 164.8, 146.8, 110, 196, 164.8, 130.8], type: 'sawtooth' },
        lofi: { bpm: 84, notes: [146.8, 174.6, 220, 196, 130.8, 164.8, 196, 174.6], type: 'sine' },
        trap: { bpm: 140, notes: [82.4, 82.4, 98, 82.4, 110, 82.4, 98, 73.4], type: 'triangle' },
        ambient: { bpm: 72, notes: [130.8, 196, 246.9, 164.8], type: 'sine' },
      }[preset] || { bpm: 120, notes: [110, 164.8, 130.8, 196], type: 'triangle' }

      const intervalMs = (60 / cfg.bpm) * 1000 * 0.5
      let step = 0

      const playStep = () => {
        if (!this.running || !this.ctx) return
        const now = this.ctx.currentTime
        const osc = this.ctx.createOscillator()
        const noteGain = this.ctx.createGain()
        osc.type = cfg.type
        osc.frequency.setValueAtTime(cfg.notes[step % cfg.notes.length], now)

        noteGain.gain.setValueAtTime(0.001, now)
        noteGain.gain.exponentialRampToValueAtTime(0.28, now + 0.04)
        noteGain.gain.exponentialRampToValueAtTime(0.001, now + intervalMs / 1000)

        osc.connect(noteGain)
        noteGain.connect(this.gain)
        osc.start(now)
        osc.stop(now + intervalMs / 1000 + 0.05)
        step++
      }

      playStep()
      this.timer = setInterval(playStep, intervalMs)
    } catch {
      // Ignore audio policy restrictions gracefully
    }
  }

  setVolume(vol) {
    if (this.gain && this.ctx) {
      this.gain.gain.setTargetAtTime(Math.max(0.001, Math.min(0.6, vol * 0.35)), this.ctx.currentTime, 0.05)
    }
  }

  stop() {
    this.running = false
    if (this.timer) {
      clearInterval(this.timer)
      this.timer = null
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {})
      this.ctx = null
    }
  }
}

/**
 * Render and export a timeline project to a real downloadable WebM video file.
 */
export async function exportTimelineToWebM({
  timeline,
  totalDuration,
  aspectRatio,
  resolution,
  mediaElements = {},
  onProgress,
}) {
  const { width, height } = getExportDimensions(aspectRatio, resolution)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')

  const fps = 24
  const stream = canvas.captureStream(fps)
  const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
    ? 'video/webm;codecs=vp9'
    : MediaRecorder.isTypeSupported('video/webm;codecs=vp8')
    ? 'video/webm;codecs=vp8'
    : 'video/webm'

  const recorder = new MediaRecorder(stream, {
    mimeType,
    videoBitsPerSecond: Number(resolution) >= 1080 ? 7500000 : Number(resolution) >= 720 ? 4500000 : 2200000,
  })

  const chunks = []
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data)
  }

  const dur = Math.max(1, Number(totalDuration) || 6)
  // Export at capped speed so browser renders smoothly without hanging (real-time for <= 18s)
  return new Promise((resolve, reject) => {
    recorder.onerror = (err) => reject(err.error || new Error('Export failed'))
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/webm' })
      resolve({ blob, url: URL.createObjectURL(blob), width, height, duration: dur })
    }

    recorder.start(100)
    const startTs = performance.now()

    const tick = () => {
      const elapsedSec = (performance.now() - startTs) / 1000
      const t = Math.min(elapsedSec, dur)
      renderTimelineFrame(ctx, width, height, timeline, t, mediaElements)
      if (onProgress) onProgress(Math.min(100, Math.round((t / dur) * 100)))

      if (elapsedSec < dur) {
        requestAnimationFrame(tick)
      } else {
        setTimeout(() => recorder.stop(), 180)
      }
    }
    requestAnimationFrame(tick)
  })
}
