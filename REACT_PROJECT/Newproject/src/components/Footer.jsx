import { Link } from 'react-router-dom'
import { Film, Sparkles, ShieldCheck, Globe } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="border-t border-white/[0.08] bg-[#070709]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center">
                <Film className="w-4 h-4 text-white" />
              </div>
              <span className="font-display font-bold text-lg text-white">
                VEDIT <span className="gradient-text">STUDIO</span>
              </span>
            </div>
            <p className="mt-3 text-sm text-zinc-400 max-w-md leading-relaxed">
              The all-in-one browser video editing studio, reference-video style matching engine, and verified creator marketplace built for modern filmmakers and brands.
            </p>
            <div className="mt-4 flex flex-wrap gap-3 text-xs text-zinc-500">
              <span className="inline-flex items-center gap-1.5"><Sparkles className="w-3.5 h-3.5 text-cyan-400" /> AI Reference Match</span>
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Verified Editor IDs</span>
              <span className="inline-flex items-center gap-1.5"><Globe className="w-3.5 h-3.5 text-violet-400" /> 16:9 • 9:16 • 1:1 Exports</span>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-3">Platform</h4>
            <ul className="space-y-2 text-sm text-zinc-400">
              <li><Link to="/studio" className="hover:text-white transition-colors">Video Editing Studio</Link></li>
              <li><Link to="/reference-edit" className="hover:text-white transition-colors">Reference-Video AI Edit</Link></li>
              <li><Link to="/discover" className="hover:text-white transition-colors">Discover Editors</Link></li>
              <li><Link to="/discover?tab=videos" className="hover:text-white transition-colors">Published Showcase</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-3">Account</h4>
            <ul className="space-y-2 text-sm text-zinc-400">
              <li><Link to="/dashboard" className="hover:text-white transition-colors">Creator Dashboard</Link></li>
              <li><Link to="/messages" className="hover:text-white transition-colors">Direct Messages</Link></li>
              <li><Link to="/register" className="hover:text-white transition-colors">Claim Unique Editor ID</Link></li>
              <li><Link to="/login" className="hover:text-white transition-colors">Sign In</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-zinc-500">
          <span>© 2026 VEDIT STUDIO. Built with React, Tailwind CSS, Express & SQLite.</span>
          <span className="font-mono-code">Exports: 480p • 720p • 1080p WebM</span>
        </div>
      </div>
    </footer>
  )
}
