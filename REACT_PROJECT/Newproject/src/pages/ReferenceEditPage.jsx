import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Sparkles,
  Upload,
  Play,
  Pause,
  Wand2,
  ArrowRight,
  Sliders,
  CheckCircle2,
  Film,
  Palette,
  Activity,
  Scissors,
} from 'lucide-react'
import { REFERENCE_PRESETS, SCENE_PRESETS, formatTimecode } from '../lib/constants'
import { analyzeReferenceVideo, renderTimelineFrame } from '../lib/videoEngine'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { api } from '../lib/api'

export default function ReferenceEditPage() {
  const { user } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  const previewCanvasRef = useRef(null)
  const rawMediaElementsRef = useRef({})

  const [selectedRef, setSelectedRef] = useState(REFERENCE_PRESETS[0])
  const [analyzing, setAnalyzing] = useState(false)
  const [rawClips, setRawClips] = useState([
    { id: 'raw-1', type: 'scene', name: 'Sunset Coastline', scenePreset: 'sunset', duration: 4 },
    { id: 'raw-2', type: 'scene', name: 'City Skyline Night', scenePreset: 'cyberpunk', duration: 4 },
    { id: 'raw-3', type: 'scene', name: 'Ocean Aerial', scenePreset: 'ocean', duration: 4 },
  ])

  // Style transfer controls
  const [intensity, setIntensity] = useState(85)
  const [syncCuts, setSyncCuts] = useState(true)
  const [syncColor, setSyncColor] = useState(true)
  const [syncTransitions, setSyncTransitions] = useState(true)
  const [syncRatio, setSyncRatio] = useState(true)
  const [hookTitle, setHookTitle] = useState(REFERENCE_PRESETS[0].hookTitle)

  // Live preview
  const [playing, setPlaying] = useState(true)
  const [previewTime, setPreviewTime] = useState(0)

  const handleUploadReference = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setAnalyzing(true)
    toast.info(`Analyzing "${file.name}" frames, pacing & color DNA...`)
    try {
      const dna = await analyzeReferenceVideo(file)
      const customRef = {
        id: `custom-${Date.now()}`,
        title: file.name.replace(/\.[^/.]+$/, ''),
        subtitle: `${dna.bpm} BPM • ${dna.cuts.length} detected cuts • ${dna.aspectRatio}`,
        category: 'Reference Match',
        ...dna,
        gradient: `linear-gradient(135deg, ${dna.palette.slice(0, 3).join(', ')})`,
      }
      setSelectedRef(customRef)
      setHookTitle(dna.hookTitle)
      toast.success(`Extracted style blueprint: ${dna.bpm} BPM, ${dna.cuts.length} cuts!`)
    } catch (err) {
      toast.error(err.message || 'Could not analyze reference video.')
    } finally {
      setAnalyzing(false)
      e.target.value = ''
    }
  }

  const handleUploadRawFootage = (e) => {
    const files = Array.from(e.target.files || [])
    files.forEach((file) => {
      const id = `raw-${Date.now()}-${Math.round(Math.random() * 999)}`
      const url = URL.createObjectURL(file)
      if (file.type.startsWith('video/')) {
        const video = document.createElement('video')
        video.src = url
        video.muted = true
        video.playsInline = true
        video.preload = 'auto'
        video.onloadedmetadata = () => {
          rawMediaElementsRef.current[id] = video
          setRawClips((prev) => [
            ...prev.filter((c) => c.type !== 'scene'),
            { id, type: 'video', name: file.name, url, element: video, duration: Math.min(20, Math.max(2, Number((video.duration || 5).toFixed(1)))) },
          ])
          toast.success(`Added footage "${file.name}".`)
        }
      } else if (file.type.startsWith('image/')) {
        const img = new Image()
        img.src = url
        img.onload = () => {
          rawMediaElementsRef.current[id] = img
          setRawClips((prev) => [
            ...prev.filter((c) => c.type !== 'scene'),
            { id, type: 'image', name: file.name, url, element: img, duration: 3.5 },
          ])
          toast.success(`Added image "${file.name}".`)
        }
      }
    })
    e.target.value = ''
  }

  // Build blended timeline blueprint from Reference + Raw Footage
  const buildStyledTimeline = () => {
    const factor = intensity / 100
    const g = selectedRef.colorGrade || {}
    const blendedGrade = syncColor
      ? {
          preset: g.preset || 'custom',
          brightness: Math.round(100 + ((g.brightness ?? 100) - 100) * factor),
          contrast: Math.round(100 + ((g.contrast ?? 100) - 100) * factor),
          saturation: Math.round(100 + ((g.saturation ?? 100) - 100) * factor),
          hue: Math.round((g.hue ?? 0) * factor),
          sepia: Math.round((g.sepia ?? 0) * factor),
          blur: 0,
          vignette: Math.round((g.vignette ?? 0) * factor),
          temperature: Math.round((g.temperature ?? 0) * factor),
        }
      : { preset: 'none', brightness: 100, contrast: 100, saturation: 100, hue: 0, sepia: 0, blur: 0, vignette: 0, temperature: 0 }

    const shotDur = syncCuts ? Math.max(1.2, selectedRef.avgShotDuration || 2.4) : 3.8
    let cursor = 0
    const clips = rawClips.map((rc, idx) => {
      const c = {
        id: `ref-clip-${idx + 1}`,
        track: 'V1',
        type: rc.type,
        mediaId: rc.id,
        label: rc.name,
        scenePreset: rc.scenePreset || SCENE_PRESETS[idx % SCENE_PRESETS.length].id,
        start: Number(cursor.toFixed(2)),
        duration: Number(shotDur.toFixed(2)),
        trimStart: 0,
        speed: syncCuts && selectedRef.bpm > 120 ? 1.25 : 1,
        opacity: 1,
        scale: 1 + (syncCuts ? 0.04 : 0),
        rotation: 0,
        flipH: false,
        volume: 0.8,
        transitionIn: syncTransitions ? selectedRef.transition || 'zoom' : 'none',
        transitionOut: syncTransitions ? selectedRef.transition || 'fade' : 'none',
      }
      cursor += shotDur
      return c
    })

    const total = Math.max(4, cursor)
    return {
      clips,
      textOverlays: hookTitle.trim()
        ? [
            {
              id: 'ref-txt-1',
              track: 'T1',
              text: hookTitle.trim(),
              start: 0.25,
              duration: Math.min(3.2, total * 0.6),
              fontSize: 48,
              color: '#FFFFFF',
              bgColor: 'rgba(9,9,11,0.52)',
              x: 50,
              y: 48,
              animation: selectedRef.bpm > 115 ? 'pop' : 'fade',
              fontWeight: '700',
            },
          ]
        : [],
      audioTracks: [
        {
          id: 'aud-1',
          track: 'A1',
          label: selectedRef.bpm > 125 ? 'High-Energy Reel Beat (140 BPM)' : 'Cinematic Synth Pulse (120 BPM)',
          preset: selectedRef.bpm > 125 ? 'trap' : selectedRef.bpm < 95 ? 'lofi' : 'synthwave',
          start: 0,
          duration: total,
          volume: 0.55,
          muted: false,
        },
      ],
      colorGrade: blendedGrade,
      referenceMeta: {
        title: selectedRef.title,
        bpm: selectedRef.bpm,
        palette: selectedRef.palette,
      },
    }
  }

  const styledTimeline = buildStyledTimeline()
  const totalDur = Math.max(4, styledTimeline.clips.reduce((m, c) => Math.max(m, c.start + c.duration), 0))

  // Render live styled preview
  useEffect(() => {
    let raf
    let last = performance.now()
    const tick = (now) => {
      const dt = (now - last) / 1000
      last = now
      setPreviewTime((prev) => {
        const next = playing ? (prev + dt) % totalDur : prev
        const canvas = previewCanvasRef.current
        if (canvas) {
          const ctx = canvas.getContext('2d')
          renderTimelineFrame(ctx, canvas.width, canvas.height, styledTimeline, next, rawMediaElementsRef.current)
        }
        return next
      })
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, totalDur, selectedRef, intensity, syncCuts, syncColor, syncTransitions, hookTitle, rawClips])

  const handleOpenInStudio = async () => {
    const targetRatio = syncRatio ? selectedRef.aspectRatio : '16:9'
    const projectTitle = `${selectedRef.title} — AI Match`
    if (user) {
      try {
        await api.createProject({
          title: projectTitle,
          description: `Generated from reference "${selectedRef.title}" (${selectedRef.bpm} BPM, ${intensity}% match).`,
          aspectRatio: targetRatio,
          resolution: '1080',
          duration: Number(totalDur.toFixed(1)),
          sourceType: 'reference',
          thumbnailStyle: selectedRef.gradient,
          timelineData: {
            ...styledTimeline,
            clips: styledTimeline.clips.map((c) => ({ ...c, type: 'scene' })),
          },
          status: 'ready',
        })
      } catch {
        // Still allow opening in Studio even if save fails
      }
    }
    navigate('/studio', {
      state: {
        title: projectTitle,
        aspectRatio: targetRatio,
        referenceTimeline: styledTimeline,
        mediaItems: rawClips.filter((r) => r.type !== 'scene'),
      },
    })
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-500/30 text-xs font-medium text-violet-200 mb-3">
            <Sparkles className="w-3.5 h-3.5 text-cyan-300" /> Reference-Video AI Edit Studio
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-white">
            Recreate Any Video Style With Your Footage
          </h1>
          <p className="text-sm text-zinc-400 mt-2 max-w-2xl">
            Upload a reference video (or pick a preset) to automatically extract cut pacing, BPM energy, color palette, and transitions — then transfer that exact DNA onto your own clips.
          </p>
        </div>
        <button
          onClick={handleOpenInStudio}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 text-sm font-semibold text-white shadow-lg shadow-violet-600/20 shrink-0"
        >
          <Wand2 className="w-4 h-4" /> Send to Full Studio <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Step 1: Reference Selection */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl bg-[#12141B] border border-white/[0.08] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-semibold text-base text-white flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-violet-500/20 text-violet-300 text-xs font-mono-code flex items-center justify-center">1</span>
                Reference Video Style
              </h2>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-600/20 hover:bg-violet-600/30 border border-violet-500/40 text-xs font-medium text-violet-200 cursor-pointer">
                <Upload className="w-3.5 h-3.5" /> {analyzing ? 'Analyzing...' : 'Upload Ref'}
                <input type="file" accept="video/*" onChange={handleUploadReference} disabled={analyzing} className="hidden" />
              </label>
            </div>

            {/* Presets */}
            <div className="grid grid-cols-2 gap-2.5">
              {REFERENCE_PRESETS.map((p) => {
                const active = selectedRef.id === p.id
                return (
                  <button
                    key={p.id}
                    onClick={() => {
                      setSelectedRef(p)
                      setHookTitle(p.hookTitle)
                    }}
                    className={`rounded-xl overflow-hidden border text-left transition-all ${
                      active ? 'border-cyan-400 ring-1 ring-cyan-400/50' : 'border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="h-14 p-2 flex flex-col justify-between" style={{ background: p.gradient }}>
                      <span className="self-start px-1.5 py-0.5 rounded bg-black/50 text-[9px] font-mono-code text-white">
                        {p.aspectRatio} • {p.bpm} BPM
                      </span>
                    </div>
                    <div className="p-2.5 bg-[#0C0E13]">
                      <div className="text-xs font-semibold text-white truncate">{p.title}</div>
                      <div className="text-[10px] text-zinc-400 truncate mt-0.5">{p.subtitle}</div>
                    </div>
                  </button>
                )
              })}
            </div>

            {/* Extracted Blueprint Card */}
            <div className="rounded-xl bg-black/40 border border-white/[0.08] p-4 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-cyan-300 flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5" /> Extracted Style DNA
                </span>
                <span className="font-mono-code text-zinc-400">{selectedRef.aspectRatio}</span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2 rounded-lg bg-white/[0.04]">
                  <div className="font-mono-code text-sm font-bold text-white">{selectedRef.bpm}</div>
                  <div className="text-[10px] text-zinc-500">Est. BPM</div>
                </div>
                <div className="p-2 rounded-lg bg-white/[0.04]">
                  <div className="font-mono-code text-sm font-bold text-white">{selectedRef.avgShotDuration}s</div>
                  <div className="text-[10px] text-zinc-500">Avg Shot</div>
                </div>
                <div className="p-2 rounded-lg bg-white/[0.04]">
                  <div className="font-mono-code text-sm font-bold text-white capitalize">{selectedRef.transition}</div>
                  <div className="text-[10px] text-zinc-500">Transition</div>
                </div>
              </div>

              {/* Motion Energy Bar Chart */}
              <div>
                <div className="text-[10px] text-zinc-400 mb-1.5 flex items-center gap-1">
                  <Scissors className="w-3 h-3" /> Cut Pacing & Energy Curve ({selectedRef.cuts.length} cuts detected)
                </div>
                <div className="h-12 flex items-end gap-1 px-1">
                  {(selectedRef.energyCurve || []).map((val, i) => (
                    <div
                      key={i}
                      className="flex-1 rounded-t bg-gradient-to-t from-violet-600/80 to-cyan-400/90"
                      style={{ height: `${Math.max(12, val)}%` }}
                      title={`Segment ${i + 1}: ${val}% energy`}
                    />
                  ))}
                </div>
              </div>

              {/* Palette */}
              <div className="flex items-center justify-between pt-2 border-t border-white/[0.06]">
                <span className="text-[10px] text-zinc-400 flex items-center gap-1">
                  <Palette className="w-3 h-3" /> Dominant Color Palette
                </span>
                <div className="flex gap-1.5">
                  {(selectedRef.palette || []).map((hex, i) => (
                    <div
                      key={i}
                      className="w-5 h-5 rounded-md border border-white/25"
                      style={{ backgroundColor: hex }}
                      title={hex}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Step 2: Raw Footage */}
          <div className="rounded-2xl bg-[#12141B] border border-white/[0.08] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-semibold text-base text-white flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-300 text-xs font-mono-code flex items-center justify-center">2</span>
                Your Raw Footage
              </h2>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-xs font-medium text-cyan-200 cursor-pointer">
                <Upload className="w-3.5 h-3.5" /> Add Clips
                <input type="file" multiple accept="video/*,image/*" onChange={handleUploadRawFootage} className="hidden" />
              </label>
            </div>
            <div className="space-y-1.5 max-h-40 overflow-y-auto">
              {rawClips.map((c, idx) => (
                <div key={c.id} className="flex items-center justify-between px-3 py-2 rounded-lg bg-white/[0.04] border border-white/[0.06] text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <Film className="w-3.5 h-3.5 text-violet-400 shrink-0" />
                    <span className="text-white truncate">{idx + 1}. {c.name}</span>
                  </div>
                  <span className="text-[10px] font-mono-code text-zinc-400 uppercase shrink-0">{c.type}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Side-by-side Live Preview + Match Controls */}
        <div className="lg:col-span-7 space-y-5">
          <div className="rounded-2xl bg-[#12141B] border border-white/[0.08] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-semibold text-base text-white flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-mono-code flex items-center justify-center">3</span>
                Live Reference vs. Styled Output
              </h2>
              <button
                onClick={() => setPlaying((p) => !p)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/[0.08] hover:bg-white/[0.14] text-xs font-medium text-white"
              >
                {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-white" />}
                {playing ? 'Pause' : 'Play'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Reference Panel */}
              <div className="space-y-1.5">
                <div className="text-[10px] font-mono-code uppercase tracking-wider text-zinc-400">Reference Source</div>
                <div className="relative rounded-xl overflow-hidden border border-white/10 aspect-video bg-black">
                  {selectedRef.url ? (
                    <video src={selectedRef.url} muted autoPlay loop playsInline className="w-full h-full object-cover" />
                  ) : (
                    <div
                      className="w-full h-full flex flex-col items-center justify-center text-center p-4 animate-film-shimmer"
                      style={{ background: selectedRef.gradient }}
                    >
                      <span className="font-display font-bold text-lg text-white drop-shadow">{selectedRef.title}</span>
                      <span className="text-[11px] font-mono-code text-white/80 mt-1">{selectedRef.bpm} BPM • {selectedRef.cuts.length} Cuts</span>
                    </div>
                  )}
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/60 text-[10px] font-mono-code text-zinc-200">
                    REF
                  </span>
                </div>
              </div>

              {/* Generated Styled Edit Canvas */}
              <div className="space-y-1.5">
                <div className="text-[10px] font-mono-code uppercase tracking-wider text-cyan-300">Your Styled Output ({intensity}% Match)</div>
                <div className="relative rounded-xl overflow-hidden border border-cyan-500/40 aspect-video bg-black">
                  <canvas ref={previewCanvasRef} width={640} height={360} className="w-full h-full object-contain block" />
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-violet-600/80 text-[10px] font-mono-code text-white">
                    AI MATCH
                  </span>
                  <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/65 text-[10px] font-mono-code text-cyan-200">
                    {formatTimecode(previewTime)}
                  </span>
                </div>
              </div>
            </div>

            {/* Style Transfer Controls */}
            <div className="pt-3 border-t border-white/[0.08] space-y-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                <Sliders className="w-4 h-4 text-violet-400" /> Style Transfer Controls
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex justify-between text-xs text-zinc-300 mb-1">
                    <span>Match Intensity</span>
                    <span className="font-mono-code text-cyan-300">{intensity}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={intensity}
                    onChange={(e) => setIntensity(Number(e.target.value))}
                    className="w-full studio-slider"
                  />
                </div>
                <div>
                  <label className="text-xs text-zinc-300">Opening Hook Title</label>
                  <input
                    type="text"
                    value={hookTitle}
                    onChange={(e) => setHookTitle(e.target.value)}
                    placeholder="Enter opening title..."
                    className="mt-1 w-full px-3 py-1.5 rounded-lg bg-black/45 border border-white/10 text-xs text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { label: 'Sync Cut Pacing', val: syncCuts, set: setSyncCuts },
                  { label: 'Match Color LUT', val: syncColor, set: setSyncColor },
                  { label: 'Copy Transitions', val: syncTransitions, set: setSyncTransitions },
                  { label: 'Match Ratio', val: syncRatio, set: setSyncRatio },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    onClick={() => opt.set((v) => !v)}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-[11px] font-medium transition-all ${
                      opt.val
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
                        : 'bg-white/[0.03] border-white/10 text-zinc-400'
                    }`}
                  >
                    <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${opt.val ? 'text-emerald-400' : 'text-zinc-600'}`} />
                    <span className="truncate">{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-zinc-400">
                Blueprint generates <span className="text-white font-semibold">{styledTimeline.clips.length} beat-synced clips</span> • {totalDur.toFixed(1)}s total
              </div>
              <button
                onClick={handleOpenInStudio}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 text-sm font-semibold text-white"
              >
                <Wand2 className="w-4 h-4" /> Edit & Export in Studio
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
