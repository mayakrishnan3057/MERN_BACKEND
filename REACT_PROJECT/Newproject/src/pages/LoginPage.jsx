import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Film, Eye, EyeOff, ArrowRight, Sparkles } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

export default function LoginPage() {
  const { login } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const redirect = params.get('redirect') || '/dashboard'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const user = await login(email, password)
      toast.success(`Welcome back, ${user.name}! (${user.editorId})`)
      navigate(redirect)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const fillDemo = (demoEmail, demoPw) => {
    setEmail(demoEmail)
    setPassword(demoPw)
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 rounded-3xl overflow-hidden border border-white/10 bg-[#111319] shadow-2xl">
        {/* Left Visual */}
        <div className="hidden md:flex flex-col justify-between p-8 bg-gradient-to-br from-violet-950 via-[#121324] to-cyan-950 relative overflow-hidden">
          <div className="absolute inset-0 bg-cinema-grid opacity-30" />
          <div className="relative flex items-center gap-2">
            <Film className="w-6 h-6 text-cyan-300" />
            <span className="font-display font-bold text-lg text-white">VEDIT STUDIO</span>
          </div>
          <div className="relative space-y-4">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-xs text-cyan-200">
              <Sparkles className="w-3 h-3" /> Cloud Projects • Portfolios • Inbox
            </div>
            <h2 className="font-display font-bold text-3xl text-white leading-tight">
              Pick up your timeline right where you left off.
            </h2>
            <p className="text-sm text-zinc-300">
              Sign in to access saved studio drafts, publish portfolio cuts, rate editors, and reply to client briefs.
            </p>
          </div>
          <div className="relative text-xs font-mono-code text-zinc-400">
            Unique ID Format: VD-10482
          </div>
        </div>

        {/* Form */}
        <div className="p-8 sm:p-10">
          <h1 className="font-display font-bold text-2xl text-white">Sign In</h1>
          <p className="text-sm text-zinc-400 mt-1">
            New to VEDIT STUDIO?{' '}
            <Link to="/register" className="text-cyan-300 hover:underline font-medium">
              Create an account
            </Link>
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="text-xs font-medium text-zinc-300">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl bg-black/45 border border-white/10 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-zinc-300">Password</label>
              <div className="relative mt-1.5">
                <input
                  type={showPw ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full px-3.5 py-2.5 pr-10 rounded-xl bg-black/45 border border-white/10 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {submitting ? 'Signing in...' : 'Sign In'} <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Demo Accounts */}
          <div className="mt-6 pt-5 border-t border-white/[0.08]">
            <div className="text-[11px] font-medium text-zinc-400 uppercase tracking-wider mb-2.5">
              Quick Demo Credentials
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => fillDemo('maya@vedit.studio', 'vedit123')}
                className="p-2.5 rounded-xl bg-white/[0.04] hover:bg-violet-500/15 border border-white/10 text-left transition-colors"
              >
                <div className="text-xs font-semibold text-white">Maya (Editor)</div>
                <div className="text-[10px] font-mono-code text-cyan-300 mt-0.5">VD-10482</div>
              </button>
              <button
                type="button"
                onClick={() => fillDemo('alex@brand.co', 'client123')}
                className="p-2.5 rounded-xl bg-white/[0.04] hover:bg-cyan-500/15 border border-white/10 text-left transition-colors"
              >
                <div className="text-xs font-semibold text-white">Alex (Client)</div>
                <div className="text-[10px] font-mono-code text-violet-300 mt-0.5">VD-20914</div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
