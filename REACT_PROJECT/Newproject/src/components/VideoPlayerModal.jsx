import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { X, Play, Pause, Heart, Bookmark, Eye, Sparkles, MessageSquare, BadgeCheck } from 'lucide-react'
import { drawProceduralScene } from '../lib/videoEngine'
import { formatCompactNumber, formatTimecode, getInitials } from '../lib/constants'

export default function VideoPlayerModal({ video, onClose, onLike, onBookmark, onMessage }) {
  const canvasRef = useRef(null)
  const [playing, setPlaying] = useState(true)
  const [time, setTime] = useState(0)

  useEffect(() => {
    if (!video || video.videoUrl) return
    let raf
    let last = performance.now()
    const presetMap = {
      Cinematic: 'cyberpunk',
      'Reels & Shorts': 'crimson',
      'Color Grading': 'sunset',
      'Music Video': 'crimson',
      Wedding: 'forest',
      'Motion Graphics': 'arctic',
      Commercial: 'ocean',
      YouTube: 'sunset',
    }
    const preset = presetMap[video.category] || 'cyberpunk'

    const loop = (now) => {
      const dt = (now - last) / 1000
      last = now
      setTime((prev) => {
        const next = playing ? (prev + dt) % Math.max(8, video.duration || 30) : prev
        const canvas = canvasRef.current
        if (canvas) {
          const ctx = canvas.getContext('2d')
          drawProceduralScene(ctx, canvas.width, canvas.height, preset, next, video.title)
          // Overlay title on cinematic preview
          ctx.save()
          ctx.fillStyle = 'rgba(255,255,255,0.92)'
          ctx.font = '700 32px "Space Grotesk", sans-serif'
          ctx.textAlign = 'center'
          ctx.shadowColor = 'rgba(0,0,0,0.65)'
          ctx.shadowBlur = 18
          ctx.fillText(video.title, canvas.width / 2, canvas.height / 2)
          ctx.font = '500 14px "JetBrains Mono", monospace'
          ctx.fillStyle = '#22D3EE'
          ctx.fillText(
            `VEDIT STUDIO SHOWCASE • ${video.aspectRatio} • ${video.resolution}`,
            canvas.width / 2,
            canvas.height / 2 + 34
          )
          ctx.restore()
        }
        return next
      })
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [video, playing])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  if (!video) return null

  return (
    <div className="fixed inset-0 z-[90] bg-black/80 backdrop-blur-md flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="w-full max-w-4xl rounded-2xl bg-[#111319] border border-white/10 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="px-5 py-3.5 border-b border-white/[0.08] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-display font-semibold text-base text-white truncate">{video.title}</h3>
            <div className="flex items-center gap-2 text-[11px] text-zinc-400 mt-0.5">
              <span>{video.category}</span>
              <span>•</span>
              <span className="font-mono-code">{video.aspectRatio}</span>
              <span>•</span>
              <span className="font-mono-code">{video.resolution}</span>
              {video.referenceMatched && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-violet-500/20 text-violet-300">
                  <Sparkles className="w-2.5 h-2.5" /> Reference AI Matched
                </span>
              )}
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Player Surface */}
        <div className="relative bg-black flex-shrink-0">
          {video.videoUrl ? (
            <video src={video.videoUrl} controls autoPlay className="w-full max-h-[52vh] bg-black" />
          ) : (
            <div className="relative">
              <canvas ref={canvasRef} width={960} height={540} className="w-full max-h-[52vh] object-contain block" />
              <div className="absolute bottom-3 left-4 right-4 flex items-center gap-3 px-3.5 py-2 rounded-xl bg-black/65 backdrop-blur-md border border-white/10">
                <button onClick={() => setPlaying((p) => !p)} className="text-white hover:text-cyan-300">
                  {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-white" />}
                </button>
                <div className="flex-1 h-1.5 rounded-full bg-white/15 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-violet-500 to-cyan-400"
                    style={{ width: `${Math.min(100, (time / Math.max(8, video.duration || 30)) * 100)}%` }}
                  />
                </div>
                <span className="text-[11px] font-mono-code text-zinc-300">{formatTimecode(time)}</span>
              </div>
            </div>
          )}
        </div>

        {/* Details & Actions */}
        <div className="p-5 overflow-y-auto space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {video.editor && (
              <Link to={`/editors/${video.editor.editorId}`} onClick={onClose} className="flex items-center gap-3 group">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white"
                  style={{ backgroundColor: video.editor.avatarColor || '#8B5CF6' }}
                >
                  {getInitials(video.editor.name)}
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-white group-hover:text-cyan-300">
                    {video.editor.name}
                    {video.editor.verified && <BadgeCheck className="w-4 h-4 text-cyan-400" />}
                  </div>
                  <div className="text-[11px] font-mono-code text-zinc-400">{video.editor.editorId}</div>
                </div>
              </Link>
            )}

            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.05] text-xs text-zinc-300">
                <Eye className="w-3.5 h-3.5" /> {formatCompactNumber(video.views)} views
              </span>
              <button
                onClick={() => onLike?.(video)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                  video.isLiked
                    ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                    : 'bg-white/[0.05] border-white/10 text-zinc-200 hover:bg-white/10'
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${video.isLiked ? 'fill-rose-400' : ''}`} />
                {video.likesCount || 0}
              </button>
              <button
                onClick={() => onBookmark?.(video)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                  video.isBookmarked
                    ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300'
                    : 'bg-white/[0.05] border-white/10 text-zinc-200 hover:bg-white/10'
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 ${video.isBookmarked ? 'fill-cyan-400' : ''}`} />
                {video.isBookmarked ? 'Saved' : 'Save'}
              </button>
              {video.editor && onMessage && (
                <button
                  onClick={() => {
                    onClose()
                    onMessage(video.editor)
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-violet-600 to-cyan-600 text-xs font-semibold text-white"
                >
                  <MessageSquare className="w-3.5 h-3.5" /> Hire / Message
                </button>
              )}
            </div>
          </div>

          <p className="text-sm text-zinc-300 leading-relaxed">{video.description}</p>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/[0.07]">
            <div className="flex flex-wrap gap-1.5">
              {(video.tags || []).map((tag) => (
                <span key={tag} className="px-2 py-0.5 rounded-md bg-white/[0.05] text-[11px] text-zinc-400">
                  #{tag}
                </span>
              ))}
            </div>
            {(video.colorPalette || []).length > 0 && (
              <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
                <span>Grade palette:</span>
                {video.colorPalette.map((c, i) => (
                  <span key={i} className="w-4 h-4 rounded-md border border-white/20" style={{ backgroundColor: c }} title={c} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
