import { DownloadIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { StatsPanel } from '@/components/StatsPanel'
import { api } from '@/services/api'

export function StatsPage() {
  const handleExport = () => {
    window.open(api.getExportCsvUrl(), '_blank')
  }

  return (
    <div className="page-container">
      <header className="page-header">
        <div>
          <h1 className="page-title">Estatísticas</h1>
          <p className="page-subtitle">
            Visão geral da sua watchlist
          </p>
        </div>
        <Button variant="outline" onClick={handleExport} className="gap-2">
          <DownloadIcon className="size-4" />
          Exportar CSV
        </Button>
      </header>

      <div className="max-w-2xl">
        <StatsPanel />
      </div>
    </div>
  )
}
