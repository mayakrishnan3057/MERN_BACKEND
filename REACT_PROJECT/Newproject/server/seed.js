import bcrypt from 'bcryptjs'

export function seedDatabase(db) {
  const count = db.prepare('SELECT COUNT(*) as c FROM users').get().c
  if (count > 0) return

  const mayaHash = bcrypt.hashSync('vedit123', 10)
  const clientHash = bcrypt.hashSync('client123', 10)
  const defaultHash = bcrypt.hashSync('demo1234', 10)

  const insertUser = db.prepare(`
    INSERT INTO users (
      editor_id, name, email, password_hash, role, specialty, headline, bio, location,
      avatar_color, cover_gradient, hourly_rate, turnaround, availability,
      skills, software, packages, verified, response_time, profile_views
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)

  const users = [
    [
      'VD-10482',
      'Maya Lin',
      'maya@vedit.studio',
      mayaHash,
      'editor',
      'Cinematic',
      'Cinematic Film Editor & Reference-Match Specialist',
      'I craft high-retention brand films, travel reels, and commercial cuts with frame-accurate pacing and rich teal-and-orange grading. Upload any reference video and I will match its rhythm and mood.',
      'Los Angeles, USA',
      '#8B5CF6',
      'linear-gradient(135deg, #2E1065 0%, #1E1B4B 45%, #083344 100%)',
      75,
      '24-48 hrs',
      'Available',
      JSON.stringify(['Reference Style Match', 'Color Grading', 'Sound Design', 'Speed Ramping', 'Storytelling']),
      JSON.stringify(['VEDIT Studio', 'DaVinci Resolve', 'Premiere Pro', 'After Effects']),
      JSON.stringify([
        { name: 'Social Reel', price: 95, delivery: '24 hrs', revisions: 2, details: 'Up to 60s 9:16 edit, beat sync, captions, color LUT' },
        { name: 'YouTube / Brand Cut', price: 240, delivery: '48 hrs', revisions: 3, details: 'Up to 10 min 16:9 edit, motion titles, SFX mix' },
        { name: 'Signature Reference Match', price: 420, delivery: '3 days', revisions: 4, details: 'Full frame-matched edit modeled on your reference video' },
      ]),
      1,
      'Under 1 hr',
      1840,
    ],
    [
      'VD-11294',
      'Arjun Mehta',
      'arjun@vedit.studio',
      defaultHash,
      'editor',
      'Reels & Shorts',
      'Viral Reels, TikTok & Short-Form Retention Editor',
      'Helping creators and SaaS founders turn raw talking-head footage into thumb-stopping vertical edits. Kinetic subtitles, snappy jump cuts, and proven hook architecture.',
      'Mumbai, India',
      '#06B6D4',
      'linear-gradient(135deg, #083344 0%, #0F172A 50%, #312E81 100%)',
      50,
      '12-24 hrs',
      'Available',
      JSON.stringify(['Kinetic Captions', 'Hook Pacing', 'Vertical 9:16', 'Motion Graphics', 'SFX Layering']),
      JSON.stringify(['VEDIT Studio', 'Premiere Pro', 'After Effects', 'CapCut Pro']),
      JSON.stringify([
        { name: 'Single Reel', price: 60, delivery: '24 hrs', revisions: 2, details: 'Up to 60s, dynamic captions, SFX & zoom cuts' },
        { name: 'Creator Pack (5 Reels)', price: 250, delivery: '4 days', revisions: 3, details: 'Consistent brand template + hook A/B variants' },
      ]),
      1,
      'Under 30 min',
      1420,
    ],
    [
      'VD-12840',
      'Sofia Alvarez',
      'sofia@vedit.studio',
      defaultHash,
      'editor',
      'Color Grading',
      'Senior Colorist & Commercial Finishing Artist',
      'From flat LOG profiles to theatrical film emulation. Specializing in skin-tone precision, halation, custom 3D LUTs, and mood-matching directly against reference stills or reels.',
      'Madrid, Spain',
      '#F59E0B',
      'linear-gradient(135deg, #451A03 0%, #1C1917 50%, #1E293B 100%)',
      90,
      '48 hrs',
      'Available',
      JSON.stringify(['Film Emulation', 'LOG to Rec.709', 'Custom LUTs', 'Commercial Grade', 'HDR Finishing']),
      JSON.stringify(['DaVinci Resolve', 'VEDIT Studio', 'Frame.io']),
      JSON.stringify([
        { name: 'Grade Only (Under 3 min)', price: 140, delivery: '24 hrs', revisions: 2, details: 'Scene-balanced grade + custom LUT export' },
        { name: 'Full Commercial Finish', price: 390, delivery: '3 days', revisions: 3, details: 'Shot matching, skin tones, grain & delivery formats' },
      ]),
      1,
      'Under 2 hrs',
      980,
    ],
    [
      'VD-13507',
      'Marcus Cole',
      'marcus@vedit.studio',
      defaultHash,
      'editor',
      'Music Video',
      'Music Video Director & High-Energy VFX Editor',
      'Beat-locked cuts, whip-pan transitions, CRT overlays, and psychedelic match cuts for independent artists, festivals, and streetwear campaigns.',
      'London, UK',
      '#EC4899',
      'linear-gradient(135deg, #500724 0%, #1E1B4B 55%, #09090B 100%)',
      85,
      '3-5 days',
      'Busy',
      JSON.stringify(['Beat-Sync Cuts', 'VFX Compositing', 'Match Cuts', 'Glitch & CRT', 'Performance Edits']),
      JSON.stringify(['After Effects', 'Premiere Pro', 'VEDIT Studio', 'Blender']),
      JSON.stringify([
        { name: 'Visualizer / Teaser', price: 180, delivery: '48 hrs', revisions: 2, details: '60s looping or teaser cut with audio reactivity' },
        { name: 'Full Music Video', price: 650, delivery: '5 days', revisions: 3, details: 'Full track edit, VFX transitions & final master' },
      ]),
      1,
      'Under 4 hrs',
      1150,
    ],
    [
      'VD-14912',
      'Elena Rossi',
      'elena@vedit.studio',
      defaultHash,
      'editor',
      'Wedding',
      'Luxury Wedding Film & Documentary Storyteller',
      'Emotional pacing, clean vow audio mastering, and timeless film-grain aesthetics that turn full wedding days into heirloom cinema.',
      'Milan, Italy',
      '#10B981',
      'linear-gradient(135deg, #064E3B 0%, #0F172A 55%, #1E1B4B 100%)',
      65,
      '4-7 days',
      'Available',
      JSON.stringify(['Vow Audio Mix', 'Multicam Sync', 'Emotional Pacing', 'Warm Film Grade', 'Highlight Reels']),
      JSON.stringify(['Premiere Pro', 'DaVinci Resolve', 'VEDIT Studio']),
      JSON.stringify([
        { name: 'Social Teaser (60s)', price: 120, delivery: '48 hrs', revisions: 2, details: 'Fast-turnaround highlight reel for couples' },
        { name: 'Feature Highlight (5–8 min)', price: 380, delivery: '6 days', revisions: 3, details: 'Licensed music, vows, speeches & color grade' },
      ]),
      0,
      'Under 3 hrs',
      760,
    ],
    [
      'VD-15678',
      'Kenji Sato',
      'kenji@vedit.studio',
      defaultHash,
      'editor',
      'Motion Graphics',
      'Product Launch & Tech Commercial Motion Designer',
      'Clean Apple-style launch films, kinetic typography, UI mockups, and 3D-inspired product transitions built for startups and hardware brands.',
      'Tokyo, Japan',
      '#3B82F6',
      'linear-gradient(135deg, #172554 0%, #09090B 50%, #164E63 100%)',
      95,
      '2-4 days',
      'Available',
      JSON.stringify(['Product Launch', 'Kinetic Type', 'UI Animation', 'Clean Transitions', 'Commercial Sound']),
      JSON.stringify(['After Effects', 'VEDIT Studio', 'Figma', 'DaVinci Resolve']),
      JSON.stringify([
        { name: 'SaaS Teaser (45s)', price: 290, delivery: '3 days', revisions: 3, details: 'Crisp UI reveals, custom typography & sound design' },
        { name: 'Keynote Launch Film', price: 780, delivery: '5 days', revisions: 4, details: 'Multi-aspect deliverables (16:9, 9:16, 1:1)' },
      ]),
      1,
      'Under 2 hrs',
      1630,
    ],
    [
      'VD-20914',
      'Alex Rivera',
      'alex@brand.co',
      clientHash,
      'client',
      'Brand & Marketing',
      'Creative Director at Northstar Gear',
      'Looking for reliable cinematic and short-form video editors for seasonal product drops, creator campaigns, and YouTube documentary series.',
      'Austin, USA',
      '#6366F1',
      'linear-gradient(135deg, #1E1B4B 0%, #18181B 100%)',
      0,
      'Flexible',
      'Available',
      JSON.stringify(['Campaign Direction', 'Creative Briefs']),
      JSON.stringify(['VEDIT Studio']),
      JSON.stringify([]),
      0,
      'Under 2 hrs',
      210,
    ],
  ]

  const userIds = users.map((u) => Number(insertUser.run(...u).lastInsertRowid))
  const [mayaId, arjunId, sofiaId, marcusId, elenaId, kenjiId, alexId] = userIds

  const insertVideo = db.prepare(`
    INSERT INTO videos (
      user_id, title, description, category, tags, aspect_ratio, resolution, duration,
      thumbnail_style, reference_matched, color_palette, views, visibility
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'public')
  `)

  const videos = [
    [
      mayaId,
      'Kyoto After Rain — Cinematic Travel Reel',
      'Fast-paced travel montage matching a 128 BPM reference reel with teal-amber shadows, whip zooms, and layered rain foley.',
      'Cinematic',
      JSON.stringify(['travel', 'kyoto', 'reference-match', 'teal-orange']),
      '16:9',
      '1080p',
      48,
      'linear-gradient(135deg, #0F172A 0%, #581C87 48%, #0E7490 100%)',
      1,
      JSON.stringify(['#0E7490', '#581C87', '#F59E0B', '#0F172A']),
      14280,
    ],
    [
      mayaId,
      'Apex Audio — 30s Launch Cut',
      'Sharp rhythmic commercial cut synced tightly to bass hits. Built using our Reference AI pacing analyzer and graded in VEDIT Studio.',
      'Commercial',
      JSON.stringify(['commercial', 'product', 'audio', 'fast-cut']),
      '1:1',
      '1080p',
      30,
      'linear-gradient(135deg, #18181B 0%, #4C1D95 55%, #06B6D4 100%)',
      1,
      JSON.stringify(['#8B5CF6', '#06B6D4', '#18181B', '#E4E4E7']),
      9420,
    ],
    [
      arjunId,
      '60-Second Founder Story Hook Pack',
      'High-retention vertical edit with animated kinetic captions, subtle push-in zooms every 2.4s, and crisp pop SFX.',
      'Reels & Shorts',
      JSON.stringify(['reels', 'captions', 'retention', 'founder']),
      '9:16',
      '1080p',
      54,
      'linear-gradient(135deg, #083344 0%, #1D4ED8 50%, #7C3AED 100%)',
      0,
      JSON.stringify(['#06B6D4', '#1D4ED8', '#7C3AED', '#F8FAFC']),
      22150,
    ],
    [
      arjunId,
      'Street Food Night Run — Viral Cut',
      'Speed-ramped street visuals cut to a punchy percussion stem. Designed for Instagram Reels and YouTube Shorts.',
      'Reels & Shorts',
      JSON.stringify(['shorts', 'speed-ramp', 'food', 'viral']),
      '9:16',
      '1080p',
      38,
      'linear-gradient(135deg, #431407 0%, #B45309 50%, #701A75 100%)',
      1,
      JSON.stringify(['#F59E0B', '#EA580C', '#701A75', '#1C1917']),
      18900,
    ],
    [
      sofiaId,
      'Golden Hour — 35mm Film Emulation Study',
      'Before-and-after S-Log3 transformation featuring soft halation, creamy highlights, and calibrated skin tones.',
      'Color Grading',
      JSON.stringify(['grading', '35mm', 'halation', 'lut']),
      '16:9',
      '1080p',
      62,
      'linear-gradient(135deg, #451A03 0%, #D97706 45%, #1E293B 100%)',
      1,
      JSON.stringify(['#D97706', '#78350F', '#FDE68A', '#1E293B']),
      8340,
    ],
    [
      marcusId,
      'Neon Pulse — Official Music Teaser',
      'High-energy underground club visualizer with strobe transitions, chromatic aberration, and beat-locked flash frames.',
      'Music Video',
      JSON.stringify(['music-video', 'neon', 'vfx', 'beat-sync']),
      '16:9',
      '1080p',
      45,
      'linear-gradient(135deg, #500724 0%, #DB2777 45%, #4F46E5 100%)',
      0,
      JSON.stringify(['#DB2777', '#4F46E5', '#22D3EE', '#09090B']),
      16700,
    ],
    [
      elenaId,
      'Lake Como — Timeless Wedding Teaser',
      'Delicate piano crescendo paired with intimate vow audio and warm Kodak-inspired tonal curves.',
      'Wedding',
      JSON.stringify(['wedding', 'romance', 'film', 'italy']),
      '16:9',
      '1080p',
      74,
      'linear-gradient(135deg, #064E3B 0%, #0F766E 45%, #D6D3D1 100%)',
      0,
      JSON.stringify(['#065F46', '#14B8A6', '#D6D3D1', '#1C1917']),
      6120,
    ],
    [
      kenjiId,
      'Pulse OS — Product Launch Film',
      'Sleek monochrome-and-cyan keynote reveal film with razor-sharp kinetic type and minimal sound design.',
      'Motion Graphics',
      JSON.stringify(['saas', 'launch', 'motion', 'kinetic-type']),
      '16:9',
      '1080p',
      60,
      'linear-gradient(135deg, #020617 0%, #1D4ED8 55%, #06B6D4 100%)',
      1,
      JSON.stringify(['#020617', '#1D4ED8', '#06B6D4', '#E2E8F0']),
      19840,
    ],
    [
      kenjiId,
      'Studio Morph — Square Ad Variant',
      'Social feed-ready 1:1 ad variation generated from the master launch timeline with repositioned safe-zone titles.',
      'Commercial',
      JSON.stringify(['ad', 'square', 'typography', 'brand']),
      '1:1',
      '720p',
      22,
      'linear-gradient(135deg, #172554 0%, #6D28D9 50%, #0EA5E9 100%)',
      0,
      JSON.stringify(['#6D28D9', '#0EA5E9', '#172554', '#F1F5F9']),
      7450,
    ],
    [
      mayaId,
      'Desert Horizon — Documentary Intro',
      'Slow-burn cinematic opener blending atmospheric wind design, letterbox framing, and warm contrast grading.',
      'YouTube',
      JSON.stringify(['youtube', 'documentary', 'intro', 'cinematic']),
      '16:9',
      '1080p',
      52,
      'linear-gradient(135deg, #431407 0%, #9A3412 40%, #0C4A6E 100%)',
      0,
      JSON.stringify(['#9A3412', '#FDBA74', '#0C4A6E', '#18181B']),
      11200,
    ],
  ]

  const videoIds = videos.map((v) => Number(insertVideo.run(...v).lastInsertRowid))

  // Reviews
  const insertReview = db.prepare(`
    INSERT INTO reviews (editor_id, author_id, rating, title, comment, project_type)
    VALUES (?, ?, ?, ?, ?, ?)
  `)

  const reviews = [
    [mayaId, alexId, 5, 'Matched our reference reel frame-for-frame', 'Sent Maya a high-energy travel reference and our raw clips. Her cut nailed the pacing, color temperature, and bass drops on the very first draft.', 'Reference Match'],
    [mayaId, arjunId, 5, 'Unreal sound design & pacing', 'Collaborated with Maya on a hybrid campaign. Super responsive communication and clean timeline handoff.', 'Commercial'],
    [mayaId, sofiaId, 5, 'Crisp storytelling eye', 'Every cut feels intentional. Zero wasted frames and balanced dynamic range throughout.', 'Cinematic'],
    [arjunId, alexId, 5, 'Doubled our average reel watch time', 'Arjun delivered 5 vertical reels in 3 days. Clean captions, great hook structure, zero back-and-forth drama.', 'Reels & Shorts'],
    [arjunId, kenjiId, 4, 'Fast turnaround and sharp hooks', 'Very quick delivery and super responsive in messages. One minor caption tweak and it was ready to post.', 'Reels & Shorts'],
    [sofiaId, alexId, 5, 'Saved our flat camera footage', 'Transformed washed-out outdoor LOG clips into a cohesive warm film look that matched our brand palette perfectly.', 'Color Grading'],
    [marcusId, alexId, 5, 'Electric festival teaser', 'The beat sync and flash transitions gave our event launch trailer massive momentum.', 'Music Video'],
    [elenaId, alexId, 5, 'Deeply emotional storytelling', 'Elena weaves audio and visuals seamlessly. Clients were genuinely moved by the first cut.', 'Wedding'],
    [kenjiId, alexId, 5, 'Keynote-level launch polish', 'Cleanest kinetic typography we have commissioned. Delivered 16:9, 9:16, and 1:1 masters ahead of schedule.', 'Motion Graphics'],
    [kenjiId, mayaId, 5, 'Precision motion work', 'Every easing curve and transition hits on the exact frame. A joy to collaborate with.', 'Motion Graphics'],
  ]
  reviews.forEach((r) => insertReview.run(...r))

  // Sample Likes & Bookmarks for Alex
  const insertLike = db.prepare('INSERT OR IGNORE INTO video_likes (user_id, video_id) VALUES (?, ?)')
  const insertBookmark = db.prepare('INSERT OR IGNORE INTO bookmarks (user_id, video_id) VALUES (?, ?)')
  ;[videoIds[0], videoIds[2], videoIds[7], videoIds[4]].forEach((vid) => insertLike.run(alexId, vid))
  ;[videoIds[0], videoIds[7]].forEach((vid) => insertBookmark.run(alexId, vid))
  ;[videoIds[0], videoIds[1], videoIds[2], videoIds[5]].forEach((vid) => insertLike.run(mayaId, vid))

  // Sample Studio Projects for Maya
  const insertProject = db.prepare(`
    INSERT INTO projects (user_id, title, description, aspect_ratio, resolution, duration, thumbnail_style, source_type, timeline_data, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)

  const sampleTimeline = {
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
        scale: 1.05,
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
        label: 'Ocean Midnight Pulse',
        scenePreset: 'ocean',
        start: 9,
        duration: 5,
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
        text: 'CRAFTED IN MOTION',
        start: 5.2,
        duration: 3.5,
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
        duration: 14,
        volume: 0.65,
        muted: false,
      },
    ],
    colorGrade: {
      preset: 'cinematic',
      brightness: 105,
      contrast: 112,
      saturation: 118,
      hue: 0,
      sepia: 6,
      blur: 0,
      vignette: 35,
      temperature: 8,
    },
  }

  insertProject.run(
    mayaId,
    'Kyoto Neon Teaser v2',
    'Multi-scene cinematic draft with custom title animations and warm contrast grade.',
    '16:9',
    '1080',
    14,
    'linear-gradient(135deg, #2E1065 0%, #0E7490 100%)',
    'studio',
    JSON.stringify(sampleTimeline),
    'draft'
  )

  insertProject.run(
    mayaId,
    'Reference Reel — Fast Travel Cut',
    'Auto-matched pacing (128 BPM) and teal-amber palette from uploaded travel reference.',
    '9:16',
    '1080',
    12,
    'linear-gradient(135deg, #431407 0%, #0E7490 100%)',
    'reference',
    JSON.stringify({
      ...sampleTimeline,
      colorGrade: { preset: 'tealOrange', brightness: 104, contrast: 120, saturation: 126, hue: -4, sepia: 0, blur: 0, vignette: 40, temperature: -10 },
    }),
    'ready'
  )

  // Sample Conversations
  const insertConv = db.prepare('INSERT INTO conversations (user1_id, user2_id, last_message_at) VALUES (?, ?, CURRENT_TIMESTAMP)')
  const insertMsg = db.prepare('INSERT INTO messages (conversation_id, sender_id, body, brief_data, read_at) VALUES (?, ?, ?, ?, ?)')

  const c1 = Number(insertConv.run(Math.min(mayaId, alexId), Math.max(mayaId, alexId)).lastInsertRowid)
  insertMsg.run(
    c1,
    alexId,
    'Hey Maya! Love your Kyoto After Rain cut. Are you open to editing our upcoming autumn product launch reel using a reference style we picked out?',
    JSON.stringify({ title: 'Autumn Drop Launch Reel', budget: '$350', aspectRatio: '9:16', deadline: '5 days' }),
    '2026-12-28T10:00:00Z'
  )
  insertMsg.run(
    c1,
    mayaId,
    'Hi Alex! Yes, I have an opening tomorrow morning. Send over the reference video link or raw footage clips and I will run a quick pacing & grade breakdown for you.',
    null,
    '2026-12-28T10:15:00Z'
  )
  insertMsg.run(
    c1,
    alexId,
    'Awesome — uploading the clips now. We would love a 16:9 hero cut plus a 9:16 reel variant.',
    null,
    null
  )

  const c2 = Number(insertConv.run(Math.min(mayaId, kenjiId), Math.max(mayaId, kenjiId)).lastInsertRowid)
  insertMsg.run(
    c2,
    kenjiId,
    'Maya, sent over the kinetic intro titles for the Pulse OS collaboration. Feel free to drop them onto Track V2!',
    null,
    '2026-12-27T18:00:00Z'
  )
}
