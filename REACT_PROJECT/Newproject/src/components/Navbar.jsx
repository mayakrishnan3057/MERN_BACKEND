import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  Film,
  Sparkles,
  Compass,
  LayoutDashboard,
  MessageSquare,
  Menu,
  X,
  LogOut,
  User as UserIcon,
  Copy,
  Check,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { getInitials } from '../lib/constants'

const NAV_ITEMS = [
  { to: '/studio', label: 'Studio', icon: Film },
  { to: '/reference-edit', label: 'Reference AI', icon: Sparkles },
  { to: '/discover', label: 'Discover', icon: Compass },
]

export default function Navbar() {
  const { user, logout } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [copied, setCopied] = useState(false)

  const copyId = async (e) => {
    e.stopPropagation()
    if (!user?.editorId) return
    await navigator.clipboard.writeText(user.editorId)
    setCopied(true)
    toast.success(`Copied ID ${user.editorId}`)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.08] bg-[#09090B]/85 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 via-indigo-500 to-cyan-400 p-[1.5px] shadow-lg shadow-violet-500/20">
            <div className="w-full h-full rounded-[10px] bg-[#09090B] flex items-center justify-center">
              <Film className="w-4.5 h-4.5 text-cyan-300 group-hover:scale-110 transition-transform" />
            </div>
          </div>
          <div className="leading-none">
            <div className="font-display font-bold tracking-tight text-base text-white">
              VEDIT <span className="gradient-text">STUDIO</span>
            </div>
            <div className="text-[10px] font-mono-code tracking-widest text-zinc-500 uppercase mt-0.5">
              Edit • Match • Publish
            </div>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-white/10 text-white shadow-inner'
                      : 'text-zinc-400 hover:text-white hover:bg-white/[0.05]'
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </NavLink>
            )
          })}
          {user && (
            <>
              <NavLink
                to="/dashboard"
                className={({ isActive }) =>
                  `flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-white/10 text-white'
                      : 'text-zinc-400 hover:text-white hover:bg-white/[0.05]'
                  }`
                }
              >
                <LayoutDashboard className="w-4 h-4" />
                Dashboard
              </NavLink>
              <NavLink
                to="/messages"
                className={({ isActive }) =>
                  `relative flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-white/10 text-white'
                      : 'text-zinc-400 hover:text-white hover:bg-white/[0.05]'
                  }`
                }
              >
                <MessageSquare className="w-4 h-4" />
                Messages
                {user.unreadMessages > 0 && (
                  <span className="ml-0.5 px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-violet-500 text-white leading-none">
                    {user.unreadMessages}
                  </span>
                )}
              </NavLink>
            </>
          )}
        </nav>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          {user ? (
            <div className="relative">
              <button
                onClick={() => setProfileOpen((v) => !v)}
                className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-full bg-white/[0.05] hover:bg-white/[0.09] border border-white/10 transition-all"
              >
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white"
                  style={{ backgroundColor: user.avatarColor || '#8B5CF6' }}
                >
                  {getInitials(user.name)}
                </div>
                <div className="text-left leading-tight">
                  <div className="text-xs font-semibold text-white max-w-[110px] truncate">{user.name}</div>
                  <div className="text-[10px] font-mono-code text-cyan-300">{user.editorId}</div>
                </div>
              </button>

              {profileOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setProfileOpen(false)} />
                  <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-[#13151C] border border-white/10 shadow-2xl p-2 z-50">
                    <div className="px-3 py-2 border-b border-white/[0.07] mb-1">
                      <div className="text-sm font-semibold text-white">{user.name}</div>
                      <div className="text-xs text-zinc-400 truncate">{user.email}</div>
                      <button
                        onClick={copyId}
                        className="mt-2 inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-violet-500/15 border border-violet-500/30 text-[11px] font-mono-code text-violet-200 hover:bg-violet-500/25"
                      >
                        {user.editorId}
                        {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      </button>
                    </div>
                    <Link
                      to={`/editors/${user.editorId}`}
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-zinc-300 hover:text-white hover:bg-white/[0.06]"
                    >
                      <UserIcon className="w-4 h-4" /> Public Portfolio
                    </Link>
                    <Link
                      to="/dashboard"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-zinc-300 hover:text-white hover:bg-white/[0.06]"
                    >
                      <LayoutDashboard className="w-4 h-4" /> Studio Dashboard
                    </Link>
                    <button
                      onClick={() => {
                        setProfileOpen(false)
                        logout()
                        toast.info('Signed out successfully.')
                        navigate('/')
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-rose-300 hover:bg-rose-500/10 mt-1"
                    >
                      <LogOut className="w-4 h-4" /> Sign Out
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-2 rounded-lg text-sm font-medium text-zinc-300 hover:text-white transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 shadow-lg shadow-violet-600/25 transition-all"
              >
                Start Free
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          onClick={() => setMenuOpen((v) => !v)}
          className="md:hidden p-2 rounded-lg text-zinc-300 hover:bg-white/10"
          aria-label="Toggle Menu"
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="md:hidden border-t border-white/[0.08] bg-[#0D0F14] px-4 py-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-zinc-200 hover:bg-white/10"
              >
                <Icon className="w-4 h-4 text-cyan-400" />
                {item.label}
              </Link>
            )
          })}
          {user ? (
            <>
              <Link
                to="/dashboard"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-zinc-200 hover:bg-white/10"
              >
                <LayoutDashboard className="w-4 h-4 text-violet-400" />
                Dashboard
              </Link>
              <Link
                to="/messages"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-zinc-200 hover:bg-white/10"
              >
                <MessageSquare className="w-4 h-4 text-violet-400" />
                Messages {user.unreadMessages > 0 && `(${user.unreadMessages})`}
              </Link>
              <Link
                to={`/editors/${user.editorId}`}
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-zinc-200 hover:bg-white/10"
              >
                <UserIcon className="w-4 h-4 text-emerald-400" />
                My Portfolio ({user.editorId})
              </Link>
              <button
                onClick={() => {
                  setMenuOpen(false)
                  logout()
                  navigate('/')
                }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-rose-300 hover:bg-rose-500/10"
              >
                <LogOut className="w-4 h-4" /> Sign Out
              </button>
            </>
          ) : (
            <div className="pt-2 flex gap-2">
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="flex-1 text-center py-2.5 rounded-lg border border-white/15 text-sm font-medium text-white"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                onClick={() => setMenuOpen(false)}
                className="flex-1 text-center py-2.5 rounded-lg bg-gradient-to-r from-violet-600 to-cyan-500 text-sm font-semibold text-white"
              >
                Start Free
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  )
}
