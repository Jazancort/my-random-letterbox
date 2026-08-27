import { NavLink, Outlet } from 'react-router-dom'
import { useMovies } from '@/contexts/MoviesContext'
import { useTheme } from '@/contexts/ThemeContext'
import { SyncButton } from '@/components/SyncButton'
import { ThemeToggle } from '@/components/ThemeToggle'
import { MobileNav } from '@/components/MobileNav'

export function Layout() {
  const { unwatchedMovies, watchedMovies, loadMovies } = useMovies()
  const { resolvedTheme } = useTheme()

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background)]">
      {/* Header */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-[var(--background)]/80 border-b border-[var(--border)]">
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-14 md:h-16 flex items-center justify-between">
          {/* Logo */}
          <NavLink to="/" className="flex items-center gap-2 md:gap-3 group relative z-10">
            <img 
              src={resolvedTheme === 'dark' ? '/logo-white.png' : '/logo-transparent.png'} 
              alt="Logo" 
              className="w-8 h-8 md:w-9 md:h-9 group-hover:scale-105 transition-transform"
            />
            <span className="font-semibold text-base md:text-lg tracking-tight group-hover:text-[var(--primary)] transition-colors">Watchlist</span>
          </NavLink>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            <NavLink
              to="/"
              end
              className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}
            >
              Sortear
            </NavLink>
            <NavLink
              to="/queue"
              className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}
            >
              Fila
              <span className="nav-badge">{unwatchedMovies.length}</span>
            </NavLink>
            <NavLink
              to="/watched"
              className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}
            >
              Vistos
              <span className="nav-badge">{watchedMovies.length}</span>
            </NavLink>
            <NavLink
              to="/history"
              className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}
            >
              Histórico
            </NavLink>
            <NavLink
              to="/stats"
              className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}
            >
              Stats
            </NavLink>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-1 md:gap-2">
            <SyncButton onSyncComplete={loadMovies} />
            <ThemeToggle />
            <MobileNav />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  )
}
