import { Play, Heart, Bookmark, Eye, Sparkles, BadgeCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatCompactNumber, formatDurationShort, getInitials } from '../lib/constants'

export default function VideoCard({ video, onPlay, onLike, onBookmark }) {
  return (
    <div className="group rounded-2xl bg-[#12141B] border border-white/[0.08] hover:border-cyan-500/40 overflow-hidden transition-all duration-300 flex flex-col">
      {/* Thumbnail */}
      <button
        onClick={() => onPlay?.(video)}
        className="relative aspect-video w-full overflow-hidden text-left cursor-pointer"
        style={{ background: video.thumbnailStyle || 'linear-gradient(135deg,#2E1065,#0E7490)' }}
      >
        {video.thumbnailUrl ? (
          <img src={video.thumbnailUrl} alt={video.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full relative animate-film-shimmer" style={{ background: video.thumbnailStyle }}>
            {/* Cinema decorative rings */}
            <div className="absolute -right-8 -top-8 w-40 h-40 rounded-full bg-white/10 blur-2xl" />
            <div className="absolute -left-6 -bottom-10 w-36 h-36 rounded-full bg-cyan-300/15 blur-2xl" />
            <div className="absolute inset-0 bg-cinema-grid opacity-30" />
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />

        {/* Badges top */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span className="px-2 py-0.5 rounded-md bg-black/55 backdrop-blur-md border border-white/10 text-[10px] font-mono-code text-white">
            {video.aspectRatio}
          </span>
          <span className="px-2 py-0.5 rounded-md bg-black/55 backdrop-blur-md border border-white/10 text-[10px] font-mono-code text-cyan-200">
            {video.resolution}
          </span>
          {video.referenceMatched && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-violet-600/80 backdrop-blur-md text-[10px] font-semibold text-white">
              <Sparkles className="w-2.5 h-2.5" /> AI Match
            </span>
          )}
        </div>

        {/* Center Play */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-12 h-12 rounded-full bg-white/15 backdrop-blur-md border border-white/30 flex items-center justify-center group-hover:scale-110 group-hover:bg-violet-500/80 transition-all shadow-2xl">
            <Play className="w-5 h-5 text-white fill-white ml-0.5" />
          </div>
        </div>

        {/* Bottom row */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
          <div className="flex gap-1">
            {(video.colorPalette || []).slice(0, 4).map((c, idx) => (
              <span
                key={idx}
                className="w-3 h-3 rounded-full border border-white/30"
                style={{ backgroundColor: c }}
                title={`Extracted palette ${c}`}
              />
            ))}
          </div>
          <span className="px-1.5 py-0.5 rounded bg-black/70 text-[10px] font-mono-code text-white">
            {formatDurationShort(video.duration)}
          </span>
        </div>
      </button>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2">
          <button
            onClick={() => onPlay?.(video)}
            className="text-left font-display font-semibold text-sm text-white hover:text-cyan-300 transition-colors line-clamp-1"
          >
            {video.title}
          </button>
          <span className="shrink-0 text-[10px] px-2 py-0.5 rounded-full bg-white/[0.06] text-zinc-400">
            {video.category}
          </span>
        </div>

        <p className="text-xs text-zinc-400 mt-1.5 line-clamp-2 flex-1">{video.description}</p>

        {/* Footer */}
        <div className="mt-4 pt-3 border-t border-white/[0.07] flex items-center justify-between gap-2">
          {video.editor ? (
            <Link
              to={`/editors/${video.editor.editorId}`}
              className="flex items-center gap-2 min-w-0 group/ed"
            >
              <div
                className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0"
                style={{ backgroundColor: video.editor.avatarColor || '#8B5CF6' }}
              >
                {getInitials(video.editor.name)}
              </div>
              <span className="text-xs text-zinc-300 group-hover/ed:text-white truncate">{video.editor.name}</span>
              {video.editor.verified && <BadgeCheck className="w-3.5 h-3.5 text-cyan-400 shrink-0" />}
            </Link>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-2.5 text-xs text-zinc-400 shrink-0">
            <span className="inline-flex items-center gap-1" title="Views">
              <Eye className="w-3.5 h-3.5" /> {formatCompactNumber(video.views)}
            </span>
            <button
              onClick={() => onLike?.(video)}
              className={`inline-flex items-center gap-1 transition-colors ${
                video.isLiked ? 'text-rose-400' : 'hover:text-rose-300'
              }`}
              title="Like"
            >
              <Heart className={`w-3.5 h-3.5 ${video.isLiked ? 'fill-rose-400' : ''}`} />
              {video.likesCount || 0}
            </button>
            <button
              onClick={() => onBookmark?.(video)}
              className={`transition-colors ${video.isBookmarked ? 'text-cyan-400' : 'hover:text-cyan-300'}`}
              title="Save"
            >
              <Bookmark className={`w-3.5 h-3.5 ${video.isBookmarked ? 'fill-cyan-400' : ''}`} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
