import { useEffect, useRef, useState, useCallback } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Scissors,
  Copy,
  Trash2,
  Undo2,
  Redo2,
  Save,
  Download,
  Upload,
  Palette,
  Type,
  Music,
  Film,
  Grid3X3,
  Volume2,
  VolumeX,
  Repeat,
  Plus,
  Keyboard,
  X,
  RotateCcw,
  FlipHorizontal,
  CheckCircle2,
  Share2,
} from 'lucide-react'
import {
  ASPECT_RATIOS,
  RESOLUTIONS,
  COLOR_PRESETS,
  TRANSITIONS,
  SCENE_PRESETS,
  AUDIO_PRESETS,
  formatTimecode,
} from '../lib/constants'
import {
  renderTimelineFrame,
  StudioAudioEngine,
  exportTimelineToWebM,
  getExportDimensions,
} from '../lib/videoEngine'
import { api } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import PublishVideoModal from '../components/PublishVideoModal'

const DEFAULT_TIMELINE = {
  clips: [
    {
      id: 'clip-1',
      track: 'V1',
      type: 'scene',
      label: 'Neon Skyline Intro',
      scenePreset: 'cyberpunk',
      start: 0,
      duration: 4.5,
      trimStart: 0,
      speed: 1,
      opacity: 1,
      scale: 1,
      rotation: 0,
      flipH: false,
      volume: 0.8,
      transitionIn: 'fade',
      transitionOut: 'dissolve',
    },
    {
      id: 'clip-2',
      track: 'V1',
      type: 'scene',
      label: 'Golden Horizon Drift',
      scenePreset: 'sunset',
      start: 4.5,
      duration: 4.5,
      trimStart: 0,
      speed: 1,
      opacity: 1,
      scale: 1.04,
      rotation: 0,
      flipH: false,
      volume: 0.8,
      transitionIn: 'dissolve',
      transitionOut: 'zoom',
    },
    {
      id: 'clip-3',
      track: 'V1',
      type: 'scene',
      label: 'Midnight Tide Outro',
      scenePreset: 'ocean',
      start: 9,
      duration: 4.5,
      trimStart: 0,
      speed: 1,
      opacity: 1,
      scale: 1,
      rotation: 0,
      flipH: false,
      volume: 0.8,
      transitionIn: 'zoom',
      transitionOut: 'fade',
    },
  ],
  textOverlays: [
    {
      id: 'txt-1',
      track: 'T1',
      text: 'VEDIT STUDIO',
      start: 0.4,
      duration: 3.6,
      fontSize: 56,
      color: '#FFFFFF',
      bgColor: 'rgba(9,9,11,0.45)',
      x: 50,
      y: 48,
      animation: 'pop',
      fontWeight: '700',
    },
    {
      id: 'txt-2',
      track: 'T1',
      text: 'CINEMATIC MOTION',
      start: 5.1,
      duration: 3.4,
      fontSize: 38,
      color: '#FDE68A',
      bgColor: 'rgba(9,9,11,0.35)',
      x: 50,
      y: 78,
      animation: 'slideUp',
      fontWeight: '600',
    },
  ],
  audioTracks: [
    {
      id: 'aud-1',
      track: 'A1',
      label: 'Cinematic Synth Pulse (120 BPM)',
      preset: 'synthwave',
      start: 0,
      duration: 13.5,
      volume: 0.55,
      muted: false,
    },
  ],
  colorGrade: { ...COLOR_PRESETS[1] },
}

const CLIP_COLORS = {
  cyberpunk: 'from-violet-600/80 to-cyan-600/80 border-violet-300/40',
  sunset: 'from-amber-600/80 to-orange-600/80 border-amber-300/40',
  ocean: 'from-cyan-700/80 to-blue-600/80 border-cyan-300/40',
  forest: 'from-emerald-700/80 to-teal-600/80 border-emerald-300/40',
  crimson: 'from-pink-700/80 to-purple-600/80 border-pink-300/40',
  arctic: 'from-slate-600/80 to-zinc-600/80 border-slate-300/40',
  video: 'from-indigo-600/85 to-violet-600/85 border-indigo-300/40',
  image: 'from-teal-600/85 to-emerald-600/85 border-teal-300/40',
}

export default function StudioPage() {
  const { projectId } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const { user } = useAuth()
  const toast = useToast()

  const canvasRef = useRef(null)
  const audioRef = useRef(null)
  const mediaElementsRef = useRef({})
  const mediaUrlsRef = useRef({})

  const [savedProjectId, setSavedProjectId] = useState(projectId ? Number(projectId) : null)
  const [title, setTitle] = useState('Untitled Studio Cut')
  const [aspectRatio, setAspectRatio] = useState('16:9')
  const [timeline, setTimeline] = useState(DEFAULT_TIMELINE)
  const [history, setHistory] = useState([])
  const [future, setFuture] = useState([])
  const [uploadedMedia, setUploadedMedia] = useState([])

  const [leftTab, setLeftTab] = useState('media')
  const [selected, setSelected] = useState({ kind: 'clip', id: 'clip-1' })
  const [currentTime, setCurrentTime] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [loop, setLoop] = useState(true)
  const [muted, setMuted] = useState(false)
  const [showGuides, setShowGuides] = useState(false)
  const [zoom, setZoom] = useState(64) // pixels per second
  const [saving, setSaving] = useState(false)
  const [showShortcuts, setShowShortcuts] = useState(false)
  const [showExport, setShowExport] = useState(false)
  const [showPublish, setShowPublish] = useState(false)

  // Export state
  const [exportRes, setExportRes] = useState('720')
  const [exportRatio, setExportRatio] = useState('16:9')
  const [exporting, setExporting] = useState(false)
  const [exportProgress, setExportProgress] = useState(0)
  const [exportedBlobInfo, setExportedBlobInfo] = useState(null)

  const totalDuration = Math.max(
    6,
    ...timeline.clips.map((c) => c.start + c.duration),
    ...timeline.textOverlays.map((t) => t.start + t.duration),
    ...timeline.audioTracks.map((a) => a.start + a.duration)
  )

  const commitTimeline = useCallback((updater) => {
    setTimeline((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater
      setHistory((h) => [...h.slice(-24), prev])
      setFuture([])
      return next
    })
  }, [])

  const undo = useCallback(() => {
    setHistory((h) => {
      if (h.length === 0) return h
      const previous = h[h.length - 1]
      setFuture((f) => [timeline, ...f.slice(0, 24)])
      setTimeline(previous)
      return h.slice(0, -1)
    })
  }, [timeline])

  const redo = useCallback(() => {
    setFuture((f) => {
      if (f.length === 0) return f
      const next = f[0]
      setHistory((h) => [...h.slice(-24), timeline])
      setTimeline(next)
      return f.slice(1)
    })
  }, [timeline])

  // Load saved project or Reference AI payload
  useEffect(() => {
    if (location.state?.referenceTimeline) {
      setTitle(location.state.title || 'Reference AI Matched Cut')
      setAspectRatio(location.state.aspectRatio || '16:9')
      setExportRatio(location.state.aspectRatio || '16:9')
      setTimeline(location.state.referenceTimeline)
      if (location.state.mediaItems) {
        setUploadedMedia(location.state.mediaItems)
        location.state.mediaItems.forEach((m) => {
          if (m.element) mediaElementsRef.current[m.id] = m.element
        })
      }
      toast.success('Loaded Reference-AI blueprint onto the timeline!')
      return
    }
    if (projectId && user) {
      api.getProject(projectId)
        .then((res) => {
          const p = res.project
          setSavedProjectId(p.id)
          setTitle(p.title)
          setAspectRatio(p.aspectRatio || '16:9')
          setExportRatio(p.aspectRatio || '16:9')
          if (p.timelineData?.clips) {
            setTimeline(p.timelineData)
            if (p.timelineData.clips[0]) {
              setSelected({ kind: 'clip', id: p.timelineData.clips[0].id })
            }
          }
          toast.info(`Opened "${p.title}"`)
        })
        .catch(() => toast.error('Could not load that project.'))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId])

  // Initialize audio synth engine
  useEffect(() => {
    audioRef.current = new StudioAudioEngine()
    const urls = mediaUrlsRef.current
    return () => {
      audioRef.current?.stop()
      Object.values(urls).forEach((u) => URL.revokeObjectURL(u))
    }
  }, [])

  // Handle playback audio
  useEffect(() => {
    const activeAudio = timeline.audioTracks[0]
    if (playing && !muted && activeAudio && !activeAudio.muted) {
      audioRef.current?.start(activeAudio.preset, activeAudio.volume ?? 0.5)
    } else {
      audioRef.current?.stop()
    }
  }, [playing, muted, timeline.audioTracks])

  // Sync HTML video elements when scrubbing/playing
  const syncVideoElements = useCallback(
    (timeSec, isPlayingNow) => {
      const activeClip = timeline.clips.find((c) => timeSec >= c.start && timeSec < c.start + c.duration)
      Object.entries(mediaElementsRef.current).forEach(([mediaId, el]) => {
        if (el?.tagName === 'VIDEO') {
          if (activeClip && activeClip.mediaId === mediaId) {
            const target = Math.max(0, (timeSec - activeClip.start) * (activeClip.speed || 1) + (activeClip.trimStart || 0))
            if (Math.abs(el.currentTime - target) > 0.25) {
              try {
                el.currentTime = Math.min(target, Math.max(0, (el.duration || target) - 0.05))
              } catch {}
            }
            el.muted = muted
            el.playbackRate = Math.min(4, Math.max(0.25, activeClip.speed || 1))
            if (isPlayingNow && el.paused) el.play().catch(() => {})
            if (!isPlayingNow && !el.paused) el.pause()
          } else if (!el.paused) {
            el.pause()
          }
        }
      })
    },
    [timeline.clips, muted]
  )

  // Render canvas loop
  useEffect(() => {
    let raf
    let last = performance.now()
    const dims = getExportDimensions(aspectRatio, 720)
    const canvas = canvasRef.current
    if (canvas && (canvas.width !== dims.width || canvas.height !== dims.height)) {
      canvas.width = dims.width
      canvas.height = dims.height
    }

    const renderFrame = (t) => {
      if (!canvasRef.current) return
      const ctx = canvasRef.current.getContext('2d')
      renderTimelineFrame(ctx, canvasRef.current.width, canvasRef.current.height, timeline, t, mediaElementsRef.current, {
        showGuides,
      })
    }

    const loopFn = (now) => {
      const dt = (now - last) / 1000
      last = now
      if (playing) {
        setCurrentTime((prev) => {
          let next = prev + dt
          if (next >= totalDuration) {
            if (loop) next = 0
            else {
              setPlaying(false)
              next = totalDuration
            }
          }
          syncVideoElements(next, true)
          renderFrame(next)
          return next
        })
      } else {
        syncVideoElements(currentTime, false)
        renderFrame(currentTime)
      }
      raf = requestAnimationFrame(loopFn)
    }

    raf = requestAnimationFrame(loopFn)
    return () => cancelAnimationFrame(raf)
  }, [playing, currentTime, timeline, aspectRatio, totalDuration, loop, showGuides, syncVideoElements])

  // Split selected or active clip at playhead
  const splitAtPlayhead = useCallback(() => {
    const clip = timeline.clips.find(
      (c) => (selected.kind === 'clip' && c.id === selected.id && currentTime > c.start + 0.25 && currentTime < c.start + c.duration - 0.25) ||
        (currentTime > c.start + 0.25 && currentTime < c.start + c.duration - 0.25)
    )
    if (!clip) {
      return toast.info('Move playhead inside a clip to split it.')
    }
    const splitPoint = currentTime - clip.start
    const firstPart = { ...clip, duration: Number(splitPoint.toFixed(2)), transitionOut: 'none' }
    const secondPart = {
      ...clip,
      id: `clip-${Date.now()}`,
      label: `${clip.label} (2)`,
      start: Number(currentTime.toFixed(2)),
      duration: Number((clip.duration - splitPoint).toFixed(2)),
      trimStart: Number(((clip.trimStart || 0) + splitPoint * (clip.speed || 1)).toFixed(2)),
      transitionIn: 'none',
    }
    commitTimeline((prev) => ({
      ...prev,
      clips: prev.clips
        .flatMap((c) => (c.id === clip.id ? [firstPart, secondPart] : [c]))
        .sort((a, b) => a.start - b.start),
    }))
    setSelected({ kind: 'clip', id: secondPart.id })
    toast.success('Split clip at playhead.')
  }, [timeline.clips, selected, currentTime, commitTimeline, toast])

  // Duplicate selected item
  const duplicateSelected = useCallback(() => {
    if (selected.kind === 'clip') {
      const c = timeline.clips.find((x) => x.id === selected.id)
      if (!c) return
      const copy = { ...c, id: `clip-${Date.now()}`, start: Number((c.start + c.duration).toFixed(2)), label: `${c.label} Copy` }
      commitTimeline((prev) => ({ ...prev, clips: [...prev.clips, copy].sort((a, b) => a.start - b.start) }))
      setSelected({ kind: 'clip', id: copy.id })
      toast.success('Duplicated clip.')
    } else if (selected.kind === 'text') {
      const t = timeline.textOverlays.find((x) => x.id === selected.id)
      if (!t) return
      const copy = { ...t, id: `txt-${Date.now()}`, start: Number((t.start + t.duration + 0.2).toFixed(2)) }
      commitTimeline((prev) => ({ ...prev, textOverlays: [...prev.textOverlays, copy] }))
      setSelected({ kind: 'text', id: copy.id })
      toast.success('Duplicated text overlay.')
    }
  }, [selected, timeline, commitTimeline, toast])

  // Delete selected item
  const deleteSelected = useCallback(() => {
    if (selected.kind === 'clip') {
      if (timeline.clips.length <= 1) return toast.info('Keep at least one clip on the timeline.')
      commitTimeline((prev) => ({ ...prev, clips: prev.clips.filter((c) => c.id !== selected.id) }))
      setSelected({ kind: 'none', id: null })
      toast.info('Clip removed.')
    } else if (selected.kind === 'text') {
      commitTimeline((prev) => ({ ...prev, textOverlays: prev.textOverlays.filter((t) => t.id !== selected.id) }))
      setSelected({ kind: 'none', id: null })
      toast.info('Text overlay removed.')
    } else if (selected.kind === 'audio') {
      commitTimeline((prev) => ({ ...prev, audioTracks: prev.audioTracks.filter((a) => a.id !== selected.id) }))
      setSelected({ kind: 'none', id: null })
    }
  }, [selected, timeline.clips.length, commitTimeline, toast])

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return
      if (e.code === 'Space') {
        e.preventDefault()
        setPlaying((p) => !p)
      } else if (e.key.toLowerCase() === 's' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault()
        splitAtPlayhead()
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        deleteSelected()
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault()
        if (e.shiftKey) redo()
        else undo()
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault()
        redo()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [splitAtPlayhead, deleteSelected, undo, redo])

  // Upload real video or image files to Media Bin
  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files || [])
    files.forEach((file) => {
      const id = `med-${Date.now()}-${Math.round(Math.random() * 1000)}`
      const url = URL.createObjectURL(file)
      mediaUrlsRef.current[id] = url
      const isVideo = file.type.startsWith('video/')
      const isImage = file.type.startsWith('image/')
      if (!isVideo && !isImage) {
        toast.error(`Unsupported file: ${file.name}`)
        return
      }

      if (isVideo) {
        const videoEl = document.createElement('video')
        videoEl.src = url
        videoEl.muted = true
        videoEl.playsInline = true
        videoEl.preload = 'auto'
        videoEl.onloadedmetadata = () => {
          mediaElementsRef.current[id] = videoEl
          const dur = Math.min(30, Math.max(2, Number((videoEl.duration || 6).toFixed(1))))
          const item = { id, type: 'video', name: file.name, url, duration: dur }
          setUploadedMedia((prev) => [...prev, item])
          addMediaClipToTimeline(item)
          toast.success(`Added "${file.name}" to Media Bin & Timeline.`)
        }
      } else {
        const img = new Image()
        img.src = url
        img.onload = () => {
          mediaElementsRef.current[id] = img
          const item = { id, type: 'image', name: file.name, url, duration: 4 }
          setUploadedMedia((prev) => [...prev, item])
          addMediaClipToTimeline(item)
          toast.success(`Added image "${file.name}" to Timeline.`)
        }
      }
    })
    e.target.value = ''
  }

  const addMediaClipToTimeline = (item) => {
    const endPos = timeline.clips.reduce((m, c) => Math.max(m, c.start + c.duration), 0)
    const newClip = {
      id: `clip-${Date.now()}-${Math.round(Math.random() * 100)}`,
      track: 'V1',
      type: item.type,
      mediaId: item.id,
      label: item.name.slice(0, 22),
      start: Number(endPos.toFixed(1)),
      duration: item.duration || 4,
      trimStart: 0,
      speed: 1,
      opacity: 1,
      scale: 1,
      rotation: 0,
      flipH: false,
      volume: 0.8,
      transitionIn: 'fade',
      transitionOut: 'fade',
    }
    commitTimeline((prev) => ({ ...prev, clips: [...prev.clips, newClip] }))
    setSelected({ kind: 'clip', id: newClip.id })
  }

  const addSceneClip = (preset) => {
    const endPos = timeline.clips.reduce((m, c) => Math.max(m, c.start + c.duration), 0)
    const newClip = {
      id: `clip-${Date.now()}`,
      track: 'V1',
      type: 'scene',
      label: preset.label,
      scenePreset: preset.id,
      start: Number(endPos.toFixed(1)),
      duration: preset.duration,
      trimStart: 0,
      speed: 1,
      opacity: 1,
      scale: 1,
      rotation: 0,
      flipH: false,
      volume: 0.8,
      transitionIn: 'dissolve',
      transitionOut: 'fade',
    }
    commitTimeline((prev) => ({ ...prev, clips: [...prev.clips, newClip] }))
    setSelected({ kind: 'clip', id: newClip.id })
    toast.success(`Added "${preset.label}" scene.`)
  }

  const addTextTemplate = (tpl) => {
    const id = `txt-${Date.now()}`
    const newTxt = {
      id,
      track: 'T1',
      start: Number(Math.min(currentTime, Math.max(0, totalDuration - 3)).toFixed(1)),
      duration: 3.5,
      ...tpl,
    }
    commitTimeline((prev) => ({ ...prev, textOverlays: [...prev.textOverlays, newTxt] }))
    setSelected({ kind: 'text', id })
    toast.success('Added text overlay to Track T1.')
  }

  const setAudioTrack = (preset) => {
    const track = {
      id: 'aud-1',
      track: 'A1',
      label: `${preset.label} (${preset.bpm} BPM)`,
      preset: preset.id,
      start: 0,
      duration: totalDuration,
      volume: 0.55,
      muted: false,
    }
    commitTimeline((prev) => ({ ...prev, audioTracks: [track] }))
    setSelected({ kind: 'audio', id: 'aud-1' })
    toast.success(`Soundtrack set to ${preset.label}.`)
  }

  const updateSelectedClip = (patch) => {
    commitTimeline((prev) => ({
      ...prev,
      clips: prev.clips.map((c) => (c.id === selected.id ? { ...c, ...patch } : c)).sort((a, b) => a.start - b.start),
    }))
  }

  const updateSelectedText = (patch) => {
    commitTimeline((prev) => ({
      ...prev,
      textOverlays: prev.textOverlays.map((t) => (t.id === selected.id ? { ...t, ...patch } : t)),
    }))
  }

  const updateGrade = (patch) => {
    setTimeline((prev) => ({ ...prev, colorGrade: { ...prev.colorGrade, ...patch } }))
  }

  // Save project to SQLite DB via Express API
  const handleSaveProject = async () => {
    if (!user) {
      toast.info('Sign in to save projects to your cloud library.')
      return navigate('/login?redirect=/studio')
    }
    setSaving(true)
    try {
      const payload = {
        title: title.trim() || 'Untitled Studio Cut',
        aspectRatio,
        resolution: exportRes,
        duration: Number(totalDuration.toFixed(1)),
        timelineData: {
          ...timeline,
          // Keep clean serializable timeline
          clips: timeline.clips.map(({ mediaId: _mediaId, ...rest }) => (rest.type === 'scene' ? rest : { ...rest, type: 'scene', scenePreset: rest.scenePreset || 'cyberpunk' })),
        },
        status: 'draft',
      }
      if (savedProjectId) {
        await api.updateProject(savedProjectId, payload)
        toast.success('Project saved to cloud!')
      } else {
        const res = await api.createProject(payload)
        setSavedProjectId(res.project.id)
        toast.success('New project created & saved!')
        navigate(`/studio/${res.project.id}`, { replace: true })
      }
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  // Real browser WebM export
  const handleStartExport = async () => {
    setPlaying(false)
    setExporting(true)
    setExportProgress(0)
    setExportedBlobInfo(null)
    try {
      const result = await exportTimelineToWebM({
        timeline,
        totalDuration: Math.min(totalDuration, 24),
        aspectRatio: exportRatio,
        resolution: exportRes,
        mediaElements: mediaElementsRef.current,
        onProgress: (p) => setExportProgress(p),
      })
      setExportedBlobInfo(result)
      toast.success(`Exported ${result.width}×${result.height} WebM successfully!`)
    } catch (err) {
      toast.error(err.message || 'Export failed in this browser.')
    } finally {
      setExporting(false)
    }
  }

  const activeClip = selected.kind === 'clip' ? timeline.clips.find((c) => c.id === selected.id) : null
  const activeText = selected.kind === 'text' ? timeline.textOverlays.find((t) => t.id === selected.id) : null
  const activeAudio = selected.kind === 'audio' ? timeline.audioTracks.find((a) => a.id === selected.id) : null

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col bg-[#08090C] overflow-hidden select-none">
      {/* Studio Top Bar */}
      <div className="h-12 px-3 sm:px-4 border-b border-white/[0.08] bg-[#0D0F15] flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="bg-transparent hover:bg-white/[0.05] focus:bg-black/40 border border-transparent focus:border-violet-500/60 rounded-lg px-2 py-1 text-sm font-display font-semibold text-white outline-none max-w-[200px] sm:max-w-[280px] truncate"
          />
          <div className="hidden md:flex items-center gap-1 border-l border-white/10 pl-2.5">
            {ASPECT_RATIOS.map((r) => (
              <button
                key={r.id}
                onClick={() => {
                  setAspectRatio(r.id)
                  setExportRatio(r.id)
                }}
                className={`px-2 py-1 rounded-md text-[11px] font-mono-code transition-colors ${
                  aspectRatio === r.id ? 'bg-violet-500/25 text-violet-200 border border-violet-500/40' : 'text-zinc-400 hover:bg-white/[0.06]'
                }`}
              >
                {r.id}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={undo}
            disabled={history.length === 0}
            title="Undo (Ctrl+Z)"
            className="p-1.5 rounded-lg text-zinc-300 hover:bg-white/10 disabled:opacity-30"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            onClick={redo}
            disabled={future.length === 0}
            title="Redo (Ctrl+Y)"
            className="p-1.5 rounded-lg text-zinc-300 hover:bg-white/10 disabled:opacity-30"
          >
            <Redo2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => setShowShortcuts(true)}
            title="Keyboard Shortcuts"
            className="hidden sm:inline-flex p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10"
          >
            <Keyboard className="w-4 h-4" />
          </button>
          <button
            onClick={handleSaveProject}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.07] hover:bg-white/[0.12] border border-white/10 text-xs font-medium text-white"
          >
            <Save className="w-3.5 h-3.5 text-cyan-300" />
            <span className="hidden sm:inline">{saving ? 'Saving...' : 'Save'}</span>
          </button>
          <button
            onClick={() => {
              if (!user) {
                toast.info('Sign in to publish to your portfolio.')
                return navigate('/login?redirect=/studio')
              }
              setShowPublish(true)
            }}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-500/20 hover:bg-violet-500/30 border border-violet-500/40 text-xs font-medium text-violet-200"
          >
            <Share2 className="w-3.5 h-3.5" /> Publish
          </button>
          <button
            onClick={() => {
              setExportRatio(aspectRatio)
              setExportedBlobInfo(null)
              setExportProgress(0)
              setShowExport(true)
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 text-xs font-semibold text-white"
          >
            <Download className="w-3.5 h-3.5" /> Export
          </button>
        </div>
      </div>

      {/* Main Workspace (3 columns) */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
        {/* Left Asset Panel */}
        <aside className="w-full lg:w-72 border-b lg:border-b-0 lg:border-r border-white/[0.08] bg-[#0D0F14] flex flex-col shrink-0 max-h-[200px] lg:max-h-none">
          {/* Tabs */}
          <div className="grid grid-cols-4 border-b border-white/[0.08]">
            {[
              { id: 'media', label: 'Media', icon: Film },
              { id: 'color', label: 'Color', icon: Palette },
              { id: 'text', label: 'Text', icon: Type },
              { id: 'audio', label: 'Audio', icon: Music },
            ].map((t) => {
              const Icon = t.icon
              return (
                <button
                  key={t.id}
                  onClick={() => setLeftTab(t.id)}
                  className={`py-2.5 flex flex-col items-center gap-1 text-[10px] font-medium transition-colors border-b-2 ${
                    leftTab === t.id
                      ? 'text-cyan-300 border-cyan-400 bg-white/[0.03]'
                      : 'text-zinc-500 border-transparent hover:text-zinc-200'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {t.label}
                </button>
              )
            })}
          </div>

          <div className="p-3 overflow-y-auto flex-1 space-y-3">
            {leftTab === 'media' && (
              <>
                <label className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-dashed border-violet-500/40 bg-violet-500/10 hover:bg-violet-500/15 text-xs font-medium text-violet-200 cursor-pointer transition-colors">
                  <Upload className="w-4 h-4" /> Upload Video / Image
                  <input type="file" multiple accept="video/*,image/*" onChange={handleFileUpload} className="hidden" />
                </label>

                {uploadedMedia.length > 0 && (
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold mb-1.5">Your Uploads</div>
                    <div className="space-y-1.5">
                      {uploadedMedia.map((m) => (
                        <button
                          key={m.id}
                          onClick={() => addMediaClipToTimeline(m)}
                          className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] text-left"
                        >
                          <div className="min-w-0">
                            <div className="text-xs text-white truncate">{m.name}</div>
                            <div className="text-[10px] text-zinc-500 uppercase">{m.type} • {m.duration}s</div>
                          </div>
                          <Plus className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <div className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold mb-1.5">Cinematic Scenes</div>
                  <div className="grid grid-cols-2 gap-2">
                    {SCENE_PRESETS.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => addSceneClip(s)}
                        className="group rounded-xl overflow-hidden border border-white/10 hover:border-cyan-400/60 text-left transition-all"
                      >
                        <div
                          className="h-12 relative flex items-center justify-center"
                          style={{ background: `linear-gradient(135deg, ${s.colors.join(', ')})` }}
                        >
                          <Plus className="w-4 h-4 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow" />
                        </div>
                        <div className="p-1.5 bg-[#13161E]">
                          <div className="text-[11px] font-medium text-white truncate">{s.label}</div>
                          <div className="text-[9px] text-zinc-500">{s.duration}s</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {leftTab === 'color' && (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold">LUT Presets</span>
                  <button
                    onClick={() => updateGrade({ ...COLOR_PRESETS[0] })}
                    className="inline-flex items-center gap-1 text-[10px] text-cyan-300 hover:underline"
                  >
                    <RotateCcw className="w-3 h-3" /> Reset
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {COLOR_PRESETS.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => updateGrade({ ...p, preset: p.id })}
                      className={`px-2.5 py-2 rounded-lg text-[11px] font-medium border text-left transition-all ${
                        timeline.colorGrade?.preset === p.id
                          ? 'bg-violet-500/20 border-violet-500/60 text-white'
                          : 'bg-white/[0.03] border-white/[0.07] text-zinc-300 hover:bg-white/[0.07]'
                      }`}
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
                <div className="space-y-2.5 pt-2 border-t border-white/[0.07]">
                  {[
                    { key: 'brightness', label: 'Brightness', min: 50, max: 160, unit: '%' },
                    { key: 'contrast', label: 'Contrast', min: 50, max: 180, unit: '%' },
                    { key: 'saturation', label: 'Saturation', min: 0, max: 200, unit: '%' },
                    { key: 'hue', label: 'Hue Shift', min: -90, max: 90, unit: '°' },
                    { key: 'temperature', label: 'Temperature', min: -50, max: 50, unit: '' },
                    { key: 'sepia', label: 'Film Sepia', min: 0, max: 100, unit: '%' },
                    { key: 'vignette', label: 'Vignette', min: 0, max: 90, unit: '%' },
                    { key: 'blur', label: 'Soft Blur', min: 0, max: 8, unit: 'px' },
                  ].map((sl) => (
                    <div key={sl.key}>
                      <div className="flex justify-between text-[11px] text-zinc-400">
                        <span>{sl.label}</span>
                        <span className="font-mono-code text-zinc-200">{timeline.colorGrade?.[sl.key] ?? 0}{sl.unit}</span>
                      </div>
                      <input
                        type="range"
                        min={sl.min}
                        max={sl.max}
                        value={timeline.colorGrade?.[sl.key] ?? 0}
                        onChange={(e) => updateGrade({ [sl.key]: Number(e.target.value), preset: 'custom' })}
                        className="w-full studio-slider"
                      />
                    </div>
                  ))}
                </div>
              </>
            )}

            {leftTab === 'text' && (
              <div className="space-y-2">
                <div className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold">Title & Caption Templates</div>
                {[
                  { name: 'Hero Impact Title', text: 'BOLD TITLE', fontSize: 60, color: '#FFFFFF', bgColor: 'rgba(9,9,11,0.45)', x: 50, y: 48, animation: 'pop', fontWeight: '700' },
                  { name: 'Lower Third Badge', text: 'Maya Lin • Director', fontSize: 30, color: '#FFFFFF', bgColor: 'rgba(139,92,246,0.72)', x: 34, y: 82, animation: 'slideUp', fontWeight: '600' },
                  { name: 'Typewriter Subtitle', text: 'Shot in Kyoto, Japan', fontSize: 32, color: '#67E8F9', bgColor: 'rgba(0,0,0,0.55)', x: 50, y: 84, animation: 'typewriter', fontWeight: '600' },
                  { name: 'Reel Hook Banner', text: 'WAIT FOR THE DROP →', fontSize: 40, color: '#09090B', bgColor: '#FDE68A', x: 50, y: 22, animation: 'pop', fontWeight: '700' },
                  { name: 'Clean End Card', text: 'SUBSCRIBE FOR MORE', fontSize: 36, color: '#FFFFFF', bgColor: 'transparent', x: 50, y: 50, animation: 'fade', fontWeight: '700' },
                ].map((tpl) => (
                  <button
                    key={tpl.name}
                    onClick={() => addTextTemplate(tpl)}
                    className="w-full p-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-left transition-colors"
                  >
                    <div className="text-xs font-semibold text-white">{tpl.name}</div>
                    <div className="text-[10px] text-zinc-400 mt-0.5 truncate">“{tpl.text}” • {tpl.animation}</div>
                  </button>
                ))}
              </div>
            )}

            {leftTab === 'audio' && (
              <div className="space-y-2">
                <div className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold">Procedural Soundtracks</div>
                {AUDIO_PRESETS.map((a) => {
                  const active = timeline.audioTracks[0]?.preset === a.id
                  return (
                    <button
                      key={a.id}
                      onClick={() => setAudioTrack(a)}
                      className={`w-full p-3 rounded-xl border text-left transition-all ${
                        active
                          ? 'bg-cyan-500/15 border-cyan-500/50 text-white'
                          : 'bg-white/[0.04] border-white/[0.08] text-zinc-200 hover:bg-white/[0.08]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold">{a.label}</span>
                        <span className="text-[10px] font-mono-code text-cyan-300">{a.bpm} BPM</span>
                      </div>
                      <div className="text-[10px] text-zinc-400 mt-0.5">{a.mood}</div>
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </aside>

        {/* Center Preview Monitor */}
        <section className="flex-1 min-w-0 flex flex-col bg-[#060709] p-3 sm:p-4 items-center justify-center relative">
          <div className="flex-1 w-full flex items-center justify-center min-h-0">
            <canvas
              ref={canvasRef}
              className="max-w-full max-h-full rounded-xl border border-white/10 shadow-2xl bg-black"
              style={{ aspectRatio: aspectRatio.replace(':', ' / ') }}
            />
          </div>

          {/* Transport Bar */}
          <div className="mt-3 w-full max-w-2xl px-4 py-2 rounded-2xl bg-[#11141B] border border-white/10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setCurrentTime(0)}
                className="p-1.5 rounded-lg text-zinc-300 hover:bg-white/10"
                title="Jump to start"
              >
                <SkipBack className="w-4 h-4" />
              </button>
              <button
                onClick={() => setPlaying((p) => !p)}
                className="w-9 h-9 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 flex items-center justify-center text-white shadow-lg"
                title="Play / Pause (Space)"
              >
                {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-white ml-0.5" />}
              </button>
              <button
                onClick={() => setCurrentTime(Math.min(totalDuration, currentTime + 1))}
                className="p-1.5 rounded-lg text-zinc-300 hover:bg-white/10"
                title="Forward 1s"
              >
                <SkipForward className="w-4 h-4" />
              </button>
            </div>

            <div className="font-mono-code text-xs sm:text-sm text-white tracking-wider">
              <span className="text-cyan-300">{formatTimecode(currentTime)}</span>
              <span className="text-zinc-500 mx-1.5">/</span>
              <span className="text-zinc-400">{formatTimecode(totalDuration)}</span>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setShowGuides((g) => !g)}
                className={`p-1.5 rounded-lg transition-colors ${showGuides ? 'bg-cyan-500/20 text-cyan-300' : 'text-zinc-400 hover:text-white'}`}
                title="Toggle Safe-Zone Guides"
              >
                <Grid3X3 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setLoop((l) => !l)}
                className={`p-1.5 rounded-lg transition-colors ${loop ? 'bg-violet-500/20 text-violet-300' : 'text-zinc-400 hover:text-white'}`}
                title="Toggle Loop"
              >
                <Repeat className="w-4 h-4" />
              </button>
              <button
                onClick={() => setMuted((m) => !m)}
                className={`p-1.5 rounded-lg transition-colors ${muted ? 'text-rose-400' : 'text-zinc-400 hover:text-white'}`}
                title="Mute / Unmute"
              >
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </section>

        {/* Right Inspector */}
        <aside className="hidden xl:flex w-72 border-l border-white/[0.08] bg-[#0D0F14] flex-col shrink-0 overflow-y-auto p-4 space-y-4">
          <div className="text-xs font-display font-semibold uppercase tracking-wider text-zinc-400 flex items-center justify-between">
            <span>Inspector</span>
            {selected.kind !== 'none' && (
              <span className="px-2 py-0.5 rounded bg-violet-500/20 text-violet-300 text-[10px] font-mono-code">
                {selected.kind}
              </span>
            )}
          </div>

          {activeClip && (
            <div className="space-y-3.5">
              <div>
                <label className="text-[11px] text-zinc-400">Clip Label</label>
                <input
                  type="text"
                  value={activeClip.label}
                  onChange={(e) => updateSelectedClip({ label: e.target.value })}
                  className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/45 border border-white/10 text-xs text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] text-zinc-400">Start (s)</label>
                  <input
                    type="number"
                    min={0}
                    step={0.1}
                    value={activeClip.start}
                    onChange={(e) => updateSelectedClip({ start: Math.max(0, Number(e.target.value) || 0) })}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/45 border border-white/10 text-xs text-white font-mono-code"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-zinc-400">Duration (s)</label>
                  <input
                    type="number"
                    min={0.5}
                    step={0.1}
                    value={activeClip.duration}
                    onChange={(e) => updateSelectedClip({ duration: Math.max(0.5, Number(e.target.value) || 0.5) })}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/45 border border-white/10 text-xs text-white font-mono-code"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-zinc-400">
                  <span>Speed</span>
                  <span className="font-mono-code text-white">{activeClip.speed || 1}x</span>
                </div>
                <input
                  type="range"
                  min={0.25}
                  max={4}
                  step={0.25}
                  value={activeClip.speed || 1}
                  onChange={(e) => updateSelectedClip({ speed: Number(e.target.value) })}
                  className="w-full studio-slider"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-zinc-400">
                  <span>Opacity</span>
                  <span className="font-mono-code text-white">{Math.round((activeClip.opacity ?? 1) * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.1}
                  max={1}
                  step={0.05}
                  value={activeClip.opacity ?? 1}
                  onChange={(e) => updateSelectedClip({ opacity: Number(e.target.value) })}
                  className="w-full studio-slider"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-zinc-400">
                  <span>Scale</span>
                  <span className="font-mono-code text-white">{Math.round((activeClip.scale ?? 1) * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={2}
                  step={0.05}
                  value={activeClip.scale ?? 1}
                  onChange={(e) => updateSelectedClip({ scale: Number(e.target.value) })}
                  className="w-full studio-slider"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-zinc-400">
                  <span>Rotation</span>
                  <span className="font-mono-code text-white">{activeClip.rotation || 0}°</span>
                </div>
                <input
                  type="range"
                  min={-180}
                  max={180}
                  step={1}
                  value={activeClip.rotation || 0}
                  onChange={(e) => updateSelectedClip({ rotation: Number(e.target.value) })}
                  className="w-full studio-slider"
                />
              </div>

              <button
                onClick={() => updateSelectedClip({ flipH: !activeClip.flipH })}
                className={`w-full py-2 rounded-lg border text-xs font-medium flex items-center justify-center gap-2 ${
                  activeClip.flipH ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-200' : 'bg-white/[0.04] border-white/10 text-zinc-300'
                }`}
              >
                <FlipHorizontal className="w-3.5 h-3.5" /> Flip Horizontal
              </button>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/[0.07]">
                <div>
                  <label className="text-[11px] text-zinc-400">Transition In</label>
                  <select
                    value={activeClip.transitionIn || 'none'}
                    onChange={(e) => updateSelectedClip({ transitionIn: e.target.value })}
                    className="mt-1 w-full px-2 py-1.5 rounded-lg bg-[#090A0F] border border-white/10 text-xs text-white"
                  >
                    {TRANSITIONS.map((t) => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] text-zinc-400">Transition Out</label>
                  <select
                    value={activeClip.transitionOut || 'none'}
                    onChange={(e) => updateSelectedClip({ transitionOut: e.target.value })}
                    className="mt-1 w-full px-2 py-1.5 rounded-lg bg-[#090A0F] border border-white/10 text-xs text-white"
                  >
                    {TRANSITIONS.map((t) => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {activeText && (
            <div className="space-y-3">
              <div>
                <label className="text-[11px] text-zinc-400">Text Content</label>
                <input
                  type="text"
                  value={activeText.text}
                  onChange={(e) => updateSelectedText({ text: e.target.value })}
                  className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/45 border border-white/10 text-xs text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] text-zinc-400">Start (s)</label>
                  <input
                    type="number"
                    min={0}
                    step={0.1}
                    value={activeText.start}
                    onChange={(e) => updateSelectedText({ start: Math.max(0, Number(e.target.value) || 0) })}
                    className="mt-1 w-full px-2 py-1.5 rounded-lg bg-black/45 border border-white/10 text-xs text-white font-mono-code"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-zinc-400">Duration (s)</label>
                  <input
                    type="number"
                    min={0.5}
                    step={0.1}
                    value={activeText.duration}
                    onChange={(e) => updateSelectedText({ duration: Math.max(0.5, Number(e.target.value) || 0.5) })}
                    className="mt-1 w-full px-2 py-1.5 rounded-lg bg-black/45 border border-white/10 text-xs text-white font-mono-code"
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-[11px] text-zinc-400">
                  <span>Font Size</span>
                  <span className="font-mono-code text-white">{activeText.fontSize}px</span>
                </div>
                <input
                  type="range"
                  min={18}
                  max={96}
                  value={activeText.fontSize}
                  onChange={(e) => updateSelectedText({ fontSize: Number(e.target.value) })}
                  className="w-full studio-slider"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] text-zinc-400">Text Color</label>
                  <input
                    type="color"
                    value={activeText.color}
                    onChange={(e) => updateSelectedText({ color: e.target.value })}
                    className="mt-1 w-full h-8 rounded bg-transparent border border-white/10 cursor-pointer"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-zinc-400">Animation</label>
                  <select
                    value={activeText.animation}
                    onChange={(e) => updateSelectedText({ animation: e.target.value })}
                    className="mt-1 w-full px-2 py-1.5 rounded-lg bg-[#090A0F] border border-white/10 text-xs text-white"
                  >
                    <option value="pop">Pop</option>
                    <option value="slideUp">Slide Up</option>
                    <option value="fade">Fade</option>
                    <option value="typewriter">Typewriter</option>
                  </select>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-[11px] text-zinc-400">
                  <span>Position X</span>
                  <span className="font-mono-code text-white">{activeText.x}%</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={90}
                  value={activeText.x}
                  onChange={(e) => updateSelectedText({ x: Number(e.target.value) })}
                  className="w-full studio-slider"
                />
              </div>
              <div>
                <div className="flex justify-between text-[11px] text-zinc-400">
                  <span>Position Y</span>
                  <span className="font-mono-code text-white">{activeText.y}%</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={90}
                  value={activeText.y}
                  onChange={(e) => updateSelectedText({ y: Number(e.target.value) })}
                  className="w-full studio-slider"
                />
              </div>
            </div>
          )}

          {activeAudio && (
            <div className="space-y-3">
              <div className="text-xs font-medium text-white">{activeAudio.label}</div>
              <div>
                <div className="flex justify-between text-[11px] text-zinc-400">
                  <span>Volume</span>
                  <span className="font-mono-code text-white">{Math.round((activeAudio.volume ?? 0.5) * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={activeAudio.volume ?? 0.5}
                  onChange={(e) => {
                    const vol = Number(e.target.value)
                    audioRef.current?.setVolume(vol)
                    commitTimeline((prev) => ({
                      ...prev,
                      audioTracks: prev.audioTracks.map((a) => (a.id === activeAudio.id ? { ...a, volume: vol } : a)),
                    }))
                  }}
                  className="w-full studio-slider"
                />
              </div>
              <button
                onClick={() =>
                  commitTimeline((prev) => ({
                    ...prev,
                    audioTracks: prev.audioTracks.map((a) => (a.id === activeAudio.id ? { ...a, muted: !a.muted } : a)),
                  }))
                }
                className="w-full py-2 rounded-lg bg-white/[0.06] border border-white/10 text-xs text-white"
              >
                {activeAudio.muted ? 'Unmute Track' : 'Mute Track'}
              </button>
            </div>
          )}

          {selected.kind === 'none' && (
            <div className="text-xs text-zinc-500 py-8 text-center">
              Click any video clip, text overlay, or audio track on the timeline to inspect and customize its properties.
            </div>
          )}
        </aside>
      </div>

      {/* Bottom Multi-Track Timeline */}
      <div className="h-56 border-t border-white/[0.08] bg-[#0B0D12] flex flex-col shrink-0">
        {/* Timeline Toolbar */}
        <div className="h-9 px-3 border-b border-white/[0.07] bg-[#0F1219] flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <button
              onClick={splitAtPlayhead}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md hover:bg-white/10 text-[11px] font-medium text-zinc-200"
              title="Split at playhead (S)"
            >
              <Scissors className="w-3.5 h-3.5 text-cyan-400" /> Split
            </button>
            <button
              onClick={duplicateSelected}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md hover:bg-white/10 text-[11px] font-medium text-zinc-200"
              title="Duplicate selected"
            >
              <Copy className="w-3.5 h-3.5" /> Duplicate
            </button>
            <button
              onClick={deleteSelected}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md hover:bg-rose-500/20 text-[11px] font-medium text-rose-300"
              title="Delete selected"
            >
              <Trash2 className="w-3.5 h-3.5" /> Delete
            </button>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-zinc-400">
            <span className="hidden sm:inline">Zoom</span>
            <input
              type="range"
              min={32}
              max={120}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="w-24 studio-slider"
            />
          </div>
        </div>

        {/* Scrollable Tracks */}
        <div className="flex-1 overflow-x-auto overflow-y-auto flex">
          {/* Track Labels */}
          <div className="w-16 shrink-0 border-r border-white/[0.08] bg-[#0D1016] sticky left-0 z-20">
            <div className="h-6 border-b border-white/[0.06]" />
            <div className="h-12 flex items-center justify-center text-[10px] font-mono-code text-violet-300 border-b border-white/[0.05]">V1</div>
            <div className="h-10 flex items-center justify-center text-[10px] font-mono-code text-emerald-300 border-b border-white/[0.05]">T1</div>
            <div className="h-10 flex items-center justify-center text-[10px] font-mono-code text-cyan-300">A1</div>
          </div>

          {/* Track Lanes */}
          <div
            className="relative flex-1 min-w-full cursor-pointer"
            style={{ width: `${Math.max(900, (totalDuration + 4) * zoom)}px` }}
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect()
              const x = e.clientX - rect.left
              setCurrentTime(Math.max(0, Math.min(totalDuration, Number((x / zoom).toFixed(2)))))
            }}
          >
            {/* Ruler */}
            <div className="h-6 border-b border-white/[0.08] bg-[#0F1219] relative">
              {Array.from({ length: Math.ceil(totalDuration + 4) }).map((_, sec) => (
                <div
                  key={sec}
                  className="absolute top-0 bottom-0 border-l border-white/10 pl-1 text-[9px] font-mono-code text-zinc-500 flex items-center"
                  style={{ left: `${sec * zoom}px` }}
                >
                  {sec}s
                </div>
              ))}
            </div>

            {/* V1 Video Track */}
            <div className="h-12 border-b border-white/[0.05] relative">
              {timeline.clips.map((c) => {
                const isSel = selected.kind === 'clip' && selected.id === c.id
                const styleClass = CLIP_COLORS[c.type === 'scene' ? c.scenePreset : c.type] || CLIP_COLORS.cyberpunk
                return (
                  <div
                    key={c.id}
                    onClick={(e) => {
                      e.stopPropagation()
                      setSelected({ kind: 'clip', id: c.id })
                    }}
                    style={{ left: `${c.start * zoom}px`, width: `${Math.max(36, c.duration * zoom - 2)}px` }}
                    className={`absolute top-1.5 bottom-1.5 rounded-lg bg-gradient-to-r border px-2 flex flex-col justify-center overflow-hidden transition-shadow ${styleClass} ${
                      isSel ? 'ring-2 ring-white shadow-lg shadow-violet-500/30 z-10' : 'opacity-90 hover:opacity-100'
                    }`}
                  >
                    <div className="text-[11px] font-semibold text-white truncate">{c.label}</div>
                    <div className="text-[9px] font-mono-code text-white/75">{c.duration.toFixed(1)}s • {c.speed || 1}x</div>
                  </div>
                )
              })}
            </div>

            {/* T1 Text Track */}
            <div className="h-10 border-b border-white/[0.05] relative">
              {timeline.textOverlays.map((t) => {
                const isSel = selected.kind === 'text' && selected.id === t.id
                return (
                  <div
                    key={t.id}
                    onClick={(e) => {
                      e.stopPropagation()
                      setSelected({ kind: 'text', id: t.id })
                    }}
                    style={{ left: `${t.start * zoom}px`, width: `${Math.max(40, t.duration * zoom - 2)}px` }}
                    className={`absolute top-1.5 bottom-1.5 rounded-md bg-emerald-500/25 border border-emerald-400/50 px-2 flex items-center text-[10px] font-medium text-emerald-100 truncate ${
                      isSel ? 'ring-2 ring-emerald-300 z-10' : ''
                    }`}
                  >
                    T: {t.text}
                  </div>
                )
              })}
            </div>

            {/* A1 Audio Track */}
            <div className="h-10 relative">
              {timeline.audioTracks.map((a) => {
                const isSel = selected.kind === 'audio' && selected.id === a.id
                return (
                  <div
                    key={a.id}
                    onClick={(e) => {
                      e.stopPropagation()
                      setSelected({ kind: 'audio', id: a.id })
                    }}
                    style={{ left: `${a.start * zoom}px`, width: `${Math.max(60, Math.min(a.duration, totalDuration) * zoom)}px` }}
                    className={`absolute top-1.5 bottom-1.5 rounded-md bg-cyan-500/20 border border-cyan-400/40 px-2 flex items-center justify-between text-[10px] text-cyan-100 overflow-hidden ${
                      isSel ? 'ring-2 ring-cyan-300 z-10' : ''
                    } ${a.muted ? 'opacity-40' : ''}`}
                  >
                    <span className="truncate relative z-10">{a.label}</span>
                  </div>
                )
              })}
            </div>

            {/* Playhead */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-cyan-400 z-30 pointer-events-none"
              style={{ left: `${currentTime * zoom}px` }}
            >
              <div className="w-3 h-3 -ml-[5px] -mt-0.5 bg-cyan-400 rounded-sm rotate-45 shadow" />
            </div>
          </div>
        </div>
      </div>

      {/* Export Modal */}
      {showExport && (
        <div className="fixed inset-0 z-[95] bg-black/75 backdrop-blur-md flex items-center justify-center p-4" onClick={() => !exporting && setShowExport(false)}>
          <div className="w-full max-w-md rounded-2xl bg-[#12141C] border border-white/10 p-6 space-y-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Download className="w-5 h-5 text-cyan-400" />
                <h3 className="font-display font-semibold text-base text-white">Export Video</h3>
              </div>
              {!exporting && (
                <button onClick={() => setShowExport(false)} className="text-zinc-400 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div>
              <label className="text-xs font-medium text-zinc-300">Resolution</label>
              <div className="grid grid-cols-3 gap-2 mt-1.5">
                {RESOLUTIONS.map((r) => (
                  <button
                    key={r.id}
                    disabled={exporting}
                    onClick={() => setExportRes(r.id)}
                    className={`p-2.5 rounded-xl border text-center transition-all ${
                      exportRes === r.id ? 'bg-violet-500/20 border-violet-500 text-white' : 'bg-black/30 border-white/10 text-zinc-400'
                    }`}
                  >
                    <div className="text-xs font-semibold font-mono-code">{r.id}p</div>
                    <div className="text-[10px] text-zinc-500">{r.desc.split(' ')[0]}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-zinc-300">Aspect Ratio</label>
              <div className="grid grid-cols-3 gap-2 mt-1.5">
                {ASPECT_RATIOS.map((r) => (
                  <button
                    key={r.id}
                    disabled={exporting}
                    onClick={() => setExportRatio(r.id)}
                    className={`p-2 rounded-xl border text-center transition-all ${
                      exportRatio === r.id ? 'bg-cyan-500/20 border-cyan-500 text-white' : 'bg-black/30 border-white/10 text-zinc-400'
                    }`}
                  >
                    <div className="text-xs font-semibold font-mono-code">{r.id}</div>
                    <div className="text-[10px] text-zinc-500">{r.sub.split('/')[0]}</div>
                  </button>
                ))}
              </div>
            </div>

            {exporting && (
              <div className="space-y-2">
                <div className="flex justify-between text-xs text-zinc-300">
                  <span>Rendering {exportRes}p ({exportRatio}) WebM...</span>
                  <span className="font-mono-code text-cyan-300">{exportProgress}%</span>
                </div>
                <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-all"
                    style={{ width: `${exportProgress}%` }}
                  />
                </div>
              </div>
            )}

            {exportedBlobInfo && !exporting && (
              <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
                  <CheckCircle2 className="w-4 h-4" />
                  Export Ready ({exportedBlobInfo.width}×{exportedBlobInfo.height} • {(exportedBlobInfo.blob.size / 1024 / 1024).toFixed(2)} MB)
                </div>
                <a
                  href={exportedBlobInfo.url}
                  download={`${title.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'vedit_export'}.webm`}
                  className="w-full py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs flex items-center justify-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" /> Download WebM File
                </a>
              </div>
            )}

            <button
              onClick={handleStartExport}
              disabled={exporting}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 text-sm font-semibold text-white disabled:opacity-50"
            >
              {exporting ? 'Rendering Video...' : 'Render & Export WebM'}
            </button>
          </div>
        </div>
      )}

      {/* Shortcuts Modal */}
      {showShortcuts && (
        <div className="fixed inset-0 z-[95] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowShortcuts(false)}>
          <div className="w-full max-w-sm rounded-2xl bg-[#12141C] border border-white/10 p-5 space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="font-display font-semibold text-white">Keyboard Shortcuts</h3>
              <button onClick={() => setShowShortcuts(false)} className="text-zinc-400 hover:text-white"><X className="w-4 h-4" /></button>
            </div>
            {[
              ['Space', 'Play / Pause'],
              ['S', 'Split clip at playhead'],
              ['Delete', 'Remove selected clip/text'],
              ['Ctrl + Z', 'Undo'],
              ['Ctrl + Y', 'Redo'],
            ].map(([k, d]) => (
              <div key={k} className="flex items-center justify-between text-xs py-1.5 border-b border-white/[0.06] last:border-0">
                <span className="text-zinc-300">{d}</span>
                <kbd className="px-2 py-0.5 rounded bg-white/10 font-mono-code text-cyan-300">{k}</kbd>
              </div>
            ))}
          </div>
        </div>
      )}

      <PublishVideoModal
        open={showPublish}
        onClose={() => setShowPublish(false)}
        initialData={{
          title,
          aspectRatio,
          resolution: `${exportRes}p`,
          duration: Math.round(totalDuration),
          projectId: savedProjectId,
        }}
      />
    </div>
  )
}
