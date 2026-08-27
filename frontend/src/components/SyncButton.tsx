import { useState, useEffect, useRef } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { syncWatchlist } from '@/services/api'
import { RefreshCwIcon, SettingsIcon } from 'lucide-react'

interface SyncButtonProps {
  onSyncComplete: () => void
}

interface SyncStatus {
  in_progress: boolean
  current: number
  total: number
  current_movie: string
}

export function SyncButton({ onSyncComplete }: SyncButtonProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [username, setUsername] = useState(() => {
    return localStorage.getItem('letterboxd_username') || ''
  })
  const [isSyncing, setIsSyncing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const toastIdRef = useRef<string | number | null>(null)
  const lastProgressRef = useRef(0)

  // Polling do status enquanto sincroniza
  useEffect(() => {
    if (!isSyncing) return

    const interval = setInterval(async () => {
      try {
        const res = await fetch('/api/sync/status')
        const data: SyncStatus = await res.json()

        if (data.in_progress) {
          if (data.total === 0) {
            // Ainda buscando a lista — total desconhecido
            if (toastIdRef.current) {
              toast.loading(
                <div className="flex flex-col gap-1">
                  <span className="font-medium">Sincronizando watchlist...</span>
                  <span className="text-xs text-[var(--muted-foreground)]">
                    Buscando lista de filmes…
                  </span>
                </div>,
                { id: toastIdRef.current, duration: Infinity }
              )
            }
          } else {
            const progress = Math.round((data.current / data.total) * 100)
            
            // Atualiza toast apenas se progresso mudou
            if (progress !== lastProgressRef.current && toastIdRef.current) {
              lastProgressRef.current = progress
              toast.loading(
                <div className="flex flex-col gap-1">
                  <span className="font-medium">Sincronizando watchlist...</span>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-[var(--surface-2)] rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-[var(--primary)] transition-all duration-300"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <span className="text-xs tabular-nums text-[var(--muted-foreground)]">
                      {data.current}/{data.total}
                    </span>
                  </div>
                  {data.current_movie && (
                    <span className="text-xs text-[var(--muted-foreground)] truncate max-w-[200px]">
                      {data.current_movie}
                    </span>
                  )}
                </div>,
                { id: toastIdRef.current, duration: Infinity }
              )
            }
          }
        }

        if (!data.in_progress && isSyncing) {
          // Terminou
          setIsSyncing(false)
          if (toastIdRef.current) {
            toast.success('Watchlist sincronizada!', { 
              id: toastIdRef.current,
              duration: 3000 
            })
            toastIdRef.current = null
          }
          onSyncComplete()
        }
      } catch (err) {
        console.error('Erro ao verificar status:', err)
      }
    }, 500)

    return () => clearInterval(interval)
  }, [isSyncing, onSyncComplete])

  async function handleSync() {
    if (!username.trim()) {
      setError('Digite seu username do Letterboxd')
      return
    }

    setError(null)
    setIsOpen(false)
    setIsSyncing(true)
    lastProgressRef.current = 0
    localStorage.setItem('letterboxd_username', username.trim())

    // Mostra toast inicial
    toastIdRef.current = toast.loading(
      <div className="flex flex-col gap-1">
        <span className="font-medium">Iniciando sincronização...</span>
        <span className="text-xs text-[var(--muted-foreground)]">
          Buscando watchlist de @{username.trim()}
        </span>
      </div>,
      { duration: Infinity }
    )

    try {
      await syncWatchlist(username.trim())
    } catch (err) {
      setIsSyncing(false)
      if (toastIdRef.current) {
        toast.error('Erro ao sincronizar', { 
          id: toastIdRef.current,
          description: 'Verifique o username e tente novamente',
          duration: 5000
        })
        toastIdRef.current = null
      }
    }
  }

  // Quick sync se já tem username salvo
  function handleQuickSync() {
    if (username.trim()) {
      handleSync()
    } else {
      setIsOpen(true)
    }
  }

  return (
    <div className="relative flex items-center gap-1">
      {/* Botão principal de sync */}
      <Button
        variant="ghost"
        size="sm"
        onClick={handleQuickSync}
        disabled={isSyncing}
        className="gap-2"
      >
        <RefreshCwIcon className={`size-4 ${isSyncing ? 'animate-spin' : ''}`} />
        {isSyncing ? 'Sincronizando...' : 'Sync'}
      </Button>

      {/* Botão de configuração (para trocar username) */}
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => setIsOpen(!isOpen)}
        disabled={isSyncing}
        className="text-[var(--muted-foreground)]"
      >
        <SettingsIcon className="size-3.5" />
      </Button>

      {/* Dropdown de configuração */}
      {isOpen && !isSyncing && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div
            className="absolute top-full mt-2 right-0 z-50 w-80 p-4 rounded-lg
                       bg-[var(--popover)] border border-[var(--border)]
                       shadow-xl"
            style={{ animation: 'fadeInUp 0.2s var(--ease-out)' }}
          >
            <h3 className="font-medium mb-1">Configurar Letterboxd</h3>
            <p className="text-sm text-[var(--muted-foreground)] mb-4">
              Sincroniza sua watchlist do Letterboxd.
            </p>

            <div className="mb-4">
              <label className="text-sm text-[var(--muted-foreground)] block mb-1.5">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="seu_username"
                className="w-full h-9 px-3 rounded-md text-sm
                           bg-[var(--input)] border border-[var(--border)]
                           text-[var(--foreground)]
                           placeholder:text-[var(--muted-foreground)]
                           focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
                onKeyDown={(e) => e.key === 'Enter' && handleSync()}
              />
            </div>

            {error && (
              <p className="text-sm text-[var(--destructive)] mb-4">{error}</p>
            )}

            <Button onClick={handleSync} className="w-full">
              Sincronizar agora
            </Button>

            <p className="text-xs text-[var(--muted-foreground)] mt-3">
              A sincronização roda em segundo plano. Você pode continuar navegando.
            </p>
          </div>
        </>
      )}
    </div>
  )
}
