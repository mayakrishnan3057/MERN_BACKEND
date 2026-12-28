import { Link } from 'react-router-dom'
import { Star, BadgeCheck, MessageSquare, MapPin, Clock, ArrowUpRight } from 'lucide-react'
import { formatCompactNumber, getInitials } from '../lib/constants'

export default function EditorCard({ editor, onMessage }) {
  const statusColor =
    editor.availability === 'Available'
      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
      : editor.availability === 'Busy'
      ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
      : 'bg-zinc-500/15 text-zinc-300 border-zinc-500/30'

  return (
    <div className="group rounded-2xl bg-[#12141B] border border-white/[0.08] hover:border-violet-500/40 overflow-hidden transition-all duration-300 flex flex-col">
      {/* Cover banner */}
      <div className="h-20 relative" style={{ background: editor.coverGradient }}>
        <span className={`absolute top-3 right-3 px-2.5 py-0.5 rounded-full text-[11px] font-medium border backdrop-blur-md ${statusColor}`}>
          {editor.availability}
        </span>
        <span className="absolute top-3 left-3 px-2 py-0.5 rounded-md bg-black/45 backdrop-blur-md border border-white/10 text-[10px] font-mono-code text-cyan-200">
          {editor.editorId}
        </span>
      </div>

      <div className="px-5 pb-5 flex-1 flex flex-col">
        {/* Avatar overlapping banner */}
        <div className="-mt-8 flex items-end justify-between gap-3">
          <div
            className="w-16 h-16 rounded-2xl border-4 border-[#12141B] flex items-center justify-center text-lg font-bold text-white shadow-xl"
            style={{ backgroundColor: editor.avatarColor || '#8B5CF6' }}
          >
            {getInitials(editor.name)}
          </div>
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs font-semibold">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span>{editor.avgRating > 0 ? editor.avgRating.toFixed(1) : 'New'}</span>
            <span className="text-zinc-400 font-normal">({editor.reviewCount || 0})</span>
          </div>
        </div>

        <div className="mt-3">
          <div className="flex items-center gap-1.5">
            <Link
              to={`/editors/${editor.editorId}`}
              className="font-display font-semibold text-base text-white hover:text-cyan-300 transition-colors truncate"
            >
              {editor.name}
            </Link>
            {editor.verified && <BadgeCheck className="w-4 h-4 text-cyan-400 shrink-0" />}
          </div>
          <div className="text-xs text-violet-300 font-medium mt-0.5">{editor.specialty}</div>
          <p className="text-xs text-zinc-400 mt-2 line-clamp-2 leading-relaxed">{editor.headline || editor.bio}</p>
        </div>

        {/* Skills */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {(editor.skills || []).slice(0, 3).map((skill) => (
            <span
              key={skill}
              className="px-2 py-0.5 rounded-md bg-white/[0.05] border border-white/[0.07] text-[11px] text-zinc-300"
            >
              {skill}
            </span>
          ))}
        </div>

        {/* Meta row */}
        <div className="mt-4 pt-3 border-t border-white/[0.07] flex items-center justify-between text-xs text-zinc-400">
          <div className="flex items-center gap-3">
            {editor.location && (
              <span className="inline-flex items-center gap-1 truncate max-w-[115px]">
                <MapPin className="w-3 h-3 text-zinc-500" /> {editor.location.split(',')[0]}
              </span>
            )}
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3 h-3 text-zinc-500" /> {editor.turnaround || '48 hrs'}
            </span>
          </div>
          <span className="text-white font-semibold font-mono-code">
            ${editor.hourlyRate || 45}<span className="text-zinc-500 font-normal">/hr</span>
          </span>
        </div>

        <div className="mt-2 flex items-center justify-between text-[11px] text-zinc-500">
          <span>{editor.videoCount || 0} published edits</span>
          <span>{formatCompactNumber(editor.totalViews || 0)} views</span>
        </div>

        {/* Actions */}
        <div className="mt-4 flex items-center gap-2">
          <Link
            to={`/editors/${editor.editorId}`}
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-semibold text-white transition-all"
          >
            Portfolio <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
          <button
            onClick={() => onMessage?.(editor)}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 text-xs font-semibold text-white transition-all"
          >
            <MessageSquare className="w-3.5 h-3.5" /> Message
          </button>
        </div>
      </div>
    </div>
  )
}
