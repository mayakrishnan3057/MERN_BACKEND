import { useState } from 'react'
import { X, Upload, Film, Sparkles } from 'lucide-react'
import { CATEGORIES, ASPECT_RATIOS } from '../lib/constants'
import { api } from '../lib/api'
import { useToast } from '../context/ToastContext'

const THUMB_GRADIENTS = [
  'linear-gradient(135deg, #0F172A 0%, #581C87 48%, #0E7490 100%)',
  'linear-gradient(135deg, #431407 0%, #B45309 50%, #701A75 100%)',
  'linear-gradient(135deg, #083344 0%, #1D4ED8 50%, #7C3AED 100%)',
  'linear-gradient(135deg, #500724 0%, #DB2777 45%, #4F46E5 100%)',
  'linear-gradient(135deg, #064E3B 0%, #0F766E 45%, #0F172A 100%)',
  'linear-gradient(135deg, #020617 0%, #334155 55%, #06B6D4 100%)',
]

export default function PublishVideoModal({ open, onClose, onPublished, initialData = {} }) {
  const toast = useToast()
  const [title, setTitle] = useState(initialData.title || '')
  const [description, setDescription] = useState(initialData.description || '')
  const [category, setCategory] = useState(initialData.category || 'Cinematic')
  const [aspectRatio, setAspectRatio] = useState(initialData.aspectRatio || '16:9')
  const [resolution, setResolution] = useState(initialData.resolution || '1080p')
  const [duration, setDuration] = useState(initialData.duration || 30)
  const [tags, setTags] = useState(initialData.tags || '')
  const [visibility, setVisibility] = useState('public')
  const [referenceMatched, setReferenceMatched] = useState(Boolean(initialData.referenceMatched))
  const [thumbnailStyle, setThumbnailStyle] = useState(THUMB_GRADIENTS[0])
  const [file, setFile] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  if (!open) return null

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!title.trim()) return toast.error('Please enter a video title.')
    setSubmitting(true)
    try {
      let videoUrl = initialData.videoUrl || ''
      if (file) {
        const up = await api.uploadMedia(file)
        videoUrl = up.url
      }
      const res = await api.publishVideo({
        title: title.trim(),
        description: description.trim(),
        category,
        aspectRatio,
        resolution,
        duration: Number(duration) || 30,
        tags,
        visibility,
        referenceMatched,
        thumbnailStyle,
        videoUrl,
        projectId: initialData.projectId || null,
        colorPalette: initialData.colorPalette || ['#8B5CF6', '#06B6D4', '#0F172A', '#F4F4F5'],
      })
      toast.success('Video published to your portfolio!')
      onPublished?.(res.video)
      onClose()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[95] bg-black/75 backdrop-blur-md flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="w-full max-w-xl rounded-2xl bg-[#12141B] border border-white/10 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-white/[0.08] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Film className="w-5 h-5 text-cyan-400" />
            <h3 className="font-display font-semibold text-base text-white">Publish Video to Portfolio</h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto">
          <div>
            <label className="text-xs font-medium text-zinc-300">Video Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Tokyo Midnight Launch Reel"
              className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-zinc-300">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your pacing, color grade, tools, or reference inspiration..."
              className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500 resize-none"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="col-span-2">
              <label className="text-xs font-medium text-zinc-300">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1.5 w-full px-3 py-2.5 rounded-xl bg-[#0B0C10] border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
              >
                {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-zinc-300">Aspect Ratio</label>
              <select
                value={aspectRatio}
                onChange={(e) => setAspectRatio(e.target.value)}
                className="mt-1.5 w-full px-3 py-2.5 rounded-xl bg-[#0B0C10] border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
              >
                {ASPECT_RATIOS.map((r) => (
                  <option key={r.id} value={r.id}>{r.id}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-zinc-300">Resolution</label>
              <select
                value={resolution}
                onChange={(e) => setResolution(e.target.value)}
                className="mt-1.5 w-full px-3 py-2.5 rounded-xl bg-[#0B0C10] border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
              >
                <option value="480p">480p</option>
                <option value="720p">720p</option>
                <option value="1080p">1080p</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-zinc-300">Tags (comma separated)</label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="travel, cinematic, reel"
                className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-medium text-zinc-300">Duration (s)</label>
                <input
                  type="number"
                  min={1}
                  max={600}
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="mt-1.5 w-full px-3 py-2.5 rounded-xl bg-black/40 border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-300">Visibility</label>
                <select
                  value={visibility}
                  onChange={(e) => setVisibility(e.target.value)}
                  className="mt-1.5 w-full px-3 py-2.5 rounded-xl bg-[#0B0C10] border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
                >
                  <option value="public">Public</option>
                  <option value="unlisted">Unlisted</option>
                </select>
              </div>
            </div>
          </div>

          {/* Optional File Upload */}
          <div>
            <label className="text-xs font-medium text-zinc-300">Upload Video File (optional — MP4 / WebM)</label>
            <label className="mt-1.5 flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl border border-dashed border-white/15 bg-white/[0.02] hover:bg-white/[0.05] cursor-pointer text-xs text-zinc-300 transition-colors">
              <Upload className="w-4 h-4 text-cyan-400" />
              <span>{file ? `${file.name} (${(file.size / 1024 / 1024).toFixed(1)} MB)` : 'Choose video file or leave empty for showcase poster'}</span>
              <input
                type="file"
                accept="video/*"
                className="hidden"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          {/* Cover Theme Picker */}
          <div>
            <label className="text-xs font-medium text-zinc-300">Poster Theme</label>
            <div className="mt-1.5 grid grid-cols-6 gap-2">
              {THUMB_GRADIENTS.map((g) => (
                <button
                  type="button"
                  key={g}
                  onClick={() => setThumbnailStyle(g)}
                  className={`h-8 rounded-lg border-2 transition-all ${thumbnailStyle === g ? 'border-cyan-400 scale-105' : 'border-transparent'}`}
                  style={{ background: g }}
                />
              ))}
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
            <input
              type="checkbox"
              checked={referenceMatched}
              onChange={(e) => setReferenceMatched(e.target.checked)}
              className="rounded accent-violet-500"
            />
            <Sparkles className="w-3.5 h-3.5 text-violet-400" />
            Mark as created using Reference-Video AI Match
          </label>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-white/10 text-sm text-zinc-300 hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 text-sm font-semibold text-white disabled:opacity-50"
            >
              {submitting ? 'Publishing...' : 'Publish Now'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
