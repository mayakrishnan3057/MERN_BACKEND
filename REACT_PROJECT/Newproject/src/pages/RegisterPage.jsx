import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Film, Eye, EyeOff, ArrowRight, Clapperboard, Briefcase } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { CATEGORIES } from '../lib/constants'

export default function RegisterPage() {
  const { register } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('editor')
  const [specialty, setSpecialty] = useState('Cinematic')
  const [location, setLocation] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (password.length < 6) {
      return toast.error('Password must be at least 6 characters.')
    }
    setSubmitting(true)
    try {
      const user = await register({ name, email, password, role, specialty, location })
      toast.success(`Account created! Your unique ID is ${user.editorId}`)
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-5 rounded-3xl overflow-hidden border border-white/10 bg-[#111319] shadow-2xl">
        {/* Left Visual */}
        <div className="hidden md:flex md:col-span-2 flex-col justify-between p-8 bg-gradient-to-br from-cyan-950 via-[#121324] to-violet-950 relative overflow-hidden">
          <div className="absolute inset-0 bg-cinema-grid opacity-30" />
          <div className="relative flex items-center gap-2">
            <Film className="w-6 h-6 text-violet-300" />
            <span className="font-display font-bold text-lg text-white">VEDIT STUDIO</span>
          </div>
          <div className="relative space-y-3">
            <h2 className="font-display font-bold text-2xl text-white leading-tight">
              Get your unique Editor ID instantly.
            </h2>
            <p className="text-sm text-zinc-300 leading-relaxed">
              Every member receives a permanent shareable ID (<span className="font-mono-code text-cyan-300">VD-XXXXX</span>) so clients can look you up, review your portfolio, and send project briefs directly.
            </p>
          </div>
          <div className="relative space-y-1.5 text-xs text-zinc-300">
            <div>✓ Unlimited browser studio projects</div>
            <div>✓ Reference-video style matching</div>
            <div>✓ Public portfolio & direct inbox</div>
          </div>
        </div>

        {/* Form */}
        <div className="md:col-span-3 p-8 sm:p-10">
          <h1 className="font-display font-bold text-2xl text-white">Create Your Account</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Already registered?{' '}
            <Link to="/login" className="text-cyan-300 hover:underline font-medium">
              Sign in
            </Link>
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {/* Role Picker */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setRole('editor')}
                className={`p-3 rounded-xl border text-left transition-all ${
                  role === 'editor'
                    ? 'bg-violet-500/15 border-violet-500/60 text-white'
                    : 'bg-black/30 border-white/10 text-zinc-400 hover:border-white/20'
                }`}
              >
                <Clapperboard className="w-4 h-4 text-violet-400 mb-1" />
                <div className="text-xs font-semibold">Video Editor</div>
                <div className="text-[10px] text-zinc-400">Edit, publish & get hired</div>
              </button>
              <button
                type="button"
                onClick={() => setRole('client')}
                className={`p-3 rounded-xl border text-left transition-all ${
                  role === 'client'
                    ? 'bg-cyan-500/15 border-cyan-500/60 text-white'
                    : 'bg-black/30 border-white/10 text-zinc-400 hover:border-white/20'
                }`}
              >
                <Briefcase className="w-4 h-4 text-cyan-400 mb-1" />
                <div className="text-xs font-semibold">Creator / Client</div>
                <div className="text-[10px] text-zinc-400">Find, rate & hire editors</div>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-zinc-300">Full Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jordan Vance"
                  className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl bg-black/45 border border-white/10 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-300">Location</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Mumbai, India"
                  className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl bg-black/45 border border-white/10 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-zinc-300">Email Address *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl bg-black/45 border border-white/10 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-zinc-300">Password * (min 6 chars)</label>
                <div className="relative mt-1.5">
                  <input
                    type={showPw ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create password"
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

              <div>
                <label className="text-xs font-medium text-zinc-300">Primary Specialty</label>
                <select
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl bg-[#0B0C10] border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
                >
                  {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {submitting ? 'Creating Account...' : 'Create Account & Generate ID'} <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
