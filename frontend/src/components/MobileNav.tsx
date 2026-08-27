import { useState, useEffect } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useMovies } from '@/contexts/MoviesContext'
import { Button } from '@/components/ui/button'
import { MenuIcon, XIcon } from 'lucide-react'

export function MobileNav() {
  const [isOpen, setIsOpen] = useState(false)
  const { unwatchedMovies, watchedMovies } = useMovies()
  const location = useLocation()

  // Fecha menu ao navegar
  useEffect(() => {
    setIsOpen(false)
  }, [location.pathname])

  // Previne scroll quando menu está aberto
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  return (
    <>
      {/* Hamburger button */}
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => setIsOpen(true)}
        className="md:hidden"
        aria-label="Abrir menu"
      >
        <MenuIcon className="size-5" />
      </Button>

      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Drawer */}
      <div
        className={`
          fixed top-0 right-0 z-50 h-full w-72 
          bg-[var(--card)] border-l border-[var(--border)] shadow-2xl
          transform transition-transform duration-300 ease-out md:hidden
          ${isOpen ? 'translate-x-0' : 'translate-x-full'}
        `}
        style={{ backgroundColor: 'var(--card)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-[var(--border)]">
          <span className="font-semibold">Menu</span>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setIsOpen(false)}
            aria-label="Fechar menu"
          >
            <XIcon className="size-5" />
          </Button>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-2">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `
              flex items-center gap-3 px-4 py-3 rounded-lg text-base font-medium transition-colors
              ${isActive 
                ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' 
                : 'text-[var(--foreground)] hover:bg-[var(--muted)]'
              }
            `}
          >
            🎲 Sortear
          </NavLink>
          
          <NavLink
            to="/queue"
            className={({ isActive }) => `
              flex items-center justify-between px-4 py-3 rounded-lg text-base font-medium transition-colors
              ${isActive 
                ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' 
                : 'text-[var(--foreground)] hover:bg-[var(--muted)]'
              }
            `}
          >
            <span>📋 Fila</span>
            <span className={`
              text-sm px-2 py-0.5 rounded-full
              ${location.pathname === '/queue' 
                ? 'bg-[var(--primary-foreground)]/20' 
                : 'bg-[var(--muted)]'
              }
            `}>
              {unwatchedMovies.length}
            </span>
          </NavLink>
          
          <NavLink
            to="/watched"
            className={({ isActive }) => `
              flex items-center justify-between px-4 py-3 rounded-lg text-base font-medium transition-colors
              ${isActive 
                ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' 
                : 'text-[var(--foreground)] hover:bg-[var(--muted)]'
              }
            `}
          >
            <span>✓ Vistos</span>
            <span className={`
              text-sm px-2 py-0.5 rounded-full
              ${location.pathname === '/watched' 
                ? 'bg-[var(--primary-foreground)]/20' 
                : 'bg-[var(--muted)]'
              }
            `}>
              {watchedMovies.length}
            </span>
          </NavLink>
          
          <NavLink
            to="/history"
            className={({ isActive }) => `
              flex items-center gap-3 px-4 py-3 rounded-lg text-base font-medium transition-colors
              ${isActive 
                ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' 
                : 'text-[var(--foreground)] hover:bg-[var(--muted)]'
              }
            `}
          >
            🕐 Histórico
          </NavLink>
          
          <NavLink
            to="/stats"
            className={({ isActive }) => `
              flex items-center gap-3 px-4 py-3 rounded-lg text-base font-medium transition-colors
              ${isActive 
                ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' 
                : 'text-[var(--foreground)] hover:bg-[var(--muted)]'
              }
            `}
          >
            📊 Estatísticas
          </NavLink>
        </nav>
      </div>
    </>
  )
}
