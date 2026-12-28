export const CATEGORIES = [
  'All',
  'Cinematic',
  'Reels & Shorts',
  'Color Grading',
  'Music Video',
  'Commercial',
  'Motion Graphics',
  'Wedding',
  'YouTube',
]

export const ASPECT_RATIOS = [
  { id: '16:9', label: '16:9 Landscape', sub: 'YouTube / Cinema', width: 16, height: 9 },
  { id: '9:16', label: '9:16 Vertical', sub: 'Reels / Shorts / TikTok', width: 9, height: 16 },
  { id: '1:1', label: '1:1 Square', sub: 'Feed / Social Ads', width: 1, height: 1 },
]

export const RESOLUTIONS = [
  { id: '480', label: '480p SD', desc: 'Fast draft export', bitrate: 2500000 },
  { id: '720', label: '720p HD', desc: 'Balanced web delivery', bitrate: 5000000 },
  { id: '1080', label: '1080p Full HD', desc: 'Crisp studio master', bitrate: 9000000 },
]

export const COLOR_PRESETS = [
  { id: 'none', name: 'Original', brightness: 100, contrast: 100, saturation: 100, hue: 0, sepia: 0, blur: 0, vignette: 0, temperature: 0 },
  { id: 'cinematic', name: 'Cinematic', brightness: 104, contrast: 114, saturation: 116, hue: -2, sepia: 8, blur: 0, vignette: 36, temperature: 8 },
  { id: 'tealOrange', name: 'Teal & Orange', brightness: 103, contrast: 122, saturation: 128, hue: -6, sepia: 12, blur: 0, vignette: 42, temperature: -12 },
  { id: 'noir', name: 'Noir B&W', brightness: 106, contrast: 138, saturation: 0, hue: 0, sepia: 0, blur: 0, vignette: 58, temperature: 0 },
  { id: 'vintage', name: 'Vintage 35mm', brightness: 106, contrast: 96, saturation: 82, hue: 4, sepia: 32, blur: 0, vignette: 45, temperature: 22 },
  { id: 'cyberpunk', name: 'Neon Cyber', brightness: 108, contrast: 126, saturation: 148, hue: -18, sepia: 0, blur: 0, vignette: 30, temperature: -24 },
  { id: 'goldenHour', name: 'Golden Hour', brightness: 110, contrast: 108, saturation: 122, hue: 6, sepia: 18, blur: 0, vignette: 24, temperature: 28 },
  { id: 'matteFade', name: 'Matte Fade', brightness: 108, contrast: 88, saturation: 86, hue: 0, sepia: 10, blur: 0, vignette: 20, temperature: 6 },
]

export const TRANSITIONS = [
  { id: 'none', name: 'Cut' },
  { id: 'fade', name: 'Fade' },
  { id: 'dissolve', name: 'Dissolve' },
  { id: 'zoom', name: 'Zoom In' },
  { id: 'slide', name: 'Slide' },
  { id: 'flash', name: 'Flash' },
]

export const SCENE_PRESETS = [
  {
    id: 'cyberpunk',
    label: 'Neon Skyline',
    colors: ['#0F172A', '#581C87', '#06B6D4'],
    accent: '#22D3EE',
    mood: 'Electronic / Fast',
    duration: 4.5,
  },
  {
    id: 'sunset',
    label: 'Golden Horizon',
    colors: ['#1C1917', '#B45309', '#F59E0B'],
    accent: '#FDE68A',
    mood: 'Warm / Cinematic',
    duration: 4.5,
  },
  {
    id: 'ocean',
    label: 'Midnight Tide',
    colors: ['#020617', '#0E7490', '#1D4ED8'],
    accent: '#38BDF8',
    mood: 'Calm / Atmospheric',
    duration: 5,
  },
  {
    id: 'forest',
    label: 'Emerald Mist',
    colors: ['#052E16', '#047857', '#0F172A'],
    accent: '#34D399',
    mood: 'Natural / Story',
    duration: 4,
  },
  {
    id: 'crimson',
    label: 'Stage Pulse',
    colors: ['#18181B', '#9D174D', '#6D28D9'],
    accent: '#F472B6',
    mood: 'Energy / Music',
    duration: 3.5,
  },
  {
    id: 'arctic',
    label: 'Monolith Minimal',
    colors: ['#09090B', '#334155', '#94A3B8'],
    accent: '#E2E8F0',
    mood: 'Tech / Keynote',
    duration: 4,
  },
]

export const AUDIO_PRESETS = [
  { id: 'synthwave', label: 'Cinematic Synth Pulse', bpm: 120, mood: 'Epic / Tech', freq: 110 },
  { id: 'lofi', label: 'Warm Lo-Fi Drift', bpm: 84, mood: 'Vlog / Chill', freq: 146.8 },
  { id: 'trap', label: 'High-Energy Reel Beat', bpm: 140, mood: 'Shorts / Promo', freq: 82.4 },
  { id: 'ambient', label: 'Ethereal Documentary Pad', bpm: 72, mood: 'Wedding / Film', freq: 130.8 },
]

export const REFERENCE_PRESETS = [
  {
    id: 'ref-travel',
    title: 'Fast Travel Montage',
    subtitle: '128 BPM • Whip Cuts • Teal & Amber',
    category: 'Cinematic',
    aspectRatio: '9:16',
    avgShotDuration: 1.8,
    bpm: 128,
    cuts: [0, 1.8, 3.6, 5.2, 7.0, 9.0, 11.0],
    energyCurve: [45, 78, 62, 92, 85, 70, 96, 65, 88, 94],
    palette: ['#0E7490', '#581C87', '#F59E0B', '#0F172A'],
    colorGrade: { preset: 'tealOrange', brightness: 105, contrast: 122, saturation: 128, hue: -6, sepia: 10, blur: 0, vignette: 38, temperature: -10 },
    transition: 'zoom',
    hookTitle: 'UNFORGETTABLE JOURNEY',
    gradient: 'linear-gradient(135deg, #0F172A 0%, #581C87 48%, #0E7490 100%)',
  },
  {
    id: 'ref-trailer',
    title: 'Moody Film Trailer',
    subtitle: '86 BPM • Slow Burn • High Contrast',
    category: 'Color Grading',
    aspectRatio: '16:9',
    avgShotDuration: 3.2,
    bpm: 86,
    cuts: [0, 3.2, 6.4, 9.6, 12.8],
    energyCurve: [22, 34, 48, 52, 74, 80, 95, 60, 42, 30],
    palette: ['#09090B', '#334155', '#D97706', '#94A3B8'],
    colorGrade: { preset: 'cinematic', brightness: 98, contrast: 130, saturation: 88, hue: 0, sepia: 14, blur: 0, vignette: 52, temperature: 12 },
    transition: 'fade',
    hookTitle: 'COMING SOON',
    gradient: 'linear-gradient(135deg, #09090B 0%, #3F3F46 48%, #92400E 100%)',
  },
  {
    id: 'ref-product',
    title: 'Keynote Product Launch',
    subtitle: '112 BPM • Crisp Flash • Clean Minimal',
    category: 'Commercial',
    aspectRatio: '1:1',
    avgShotDuration: 2.1,
    bpm: 112,
    cuts: [0, 2.1, 4.2, 6.3, 8.4, 10.5],
    energyCurve: [50, 68, 82, 75, 90, 88, 72, 95, 86, 91],
    palette: ['#020617', '#1D4ED8', '#06B6D4', '#E2E8F0'],
    colorGrade: { preset: 'cyberpunk', brightness: 108, contrast: 124, saturation: 120, hue: -8, sepia: 0, blur: 0, vignette: 24, temperature: -16 },
    transition: 'flash',
    hookTitle: 'MEET THE FUTURE',
    gradient: 'linear-gradient(135deg, #020617 0%, #1D4ED8 52%, #06B6D4 100%)',
  },
  {
    id: 'ref-vlog',
    title: 'Warm Golden-Hour Vlog',
    subtitle: '94 BPM • Soft Dissolve • 35mm Grain',
    category: 'YouTube',
    aspectRatio: '16:9',
    avgShotDuration: 2.8,
    bpm: 94,
    cuts: [0, 2.8, 5.6, 8.4, 11.2],
    energyCurve: [38, 44, 56, 52, 62, 58, 49, 66, 54, 46],
    palette: ['#451A03', '#B45309', '#FDE68A', '#1E293B'],
    colorGrade: { preset: 'goldenHour', brightness: 110, contrast: 104, saturation: 118, hue: 5, sepia: 22, blur: 0, vignette: 26, temperature: 24 },
    transition: 'dissolve',
    hookTitle: 'A DAY IN THE CITY',
    gradient: 'linear-gradient(135deg, #451A03 0%, #B45309 50%, #FDE68A 100%)',
  },
]

export function formatTimecode(seconds) {
  const s = Math.max(0, Number(seconds) || 0)
  const mins = Math.floor(s / 60)
  const secs = Math.floor(s % 60)
  const frames = Math.floor((s % 1) * 30)
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}:${String(frames).padStart(2, '0')}`
}

export function formatDurationShort(seconds) {
  const s = Math.max(0, Math.round(Number(seconds) || 0))
  const m = Math.floor(s / 60)
  const r = s % 60
  return `${m}:${String(r).padStart(2, '0')}`
}

export function formatCompactNumber(n) {
  const v = Number(n) || 0
  if (v >= 1000000) return `${(v / 1000000).toFixed(1)}M`
  if (v >= 1000) return `${(v / 1000).toFixed(1)}K`
  return String(v)
}

export function getInitials(name = '') {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('') || 'VS'
}
