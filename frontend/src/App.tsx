import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { TooltipProvider } from '@/components/ui/tooltip'
import { Toaster } from '@/components/ui/sonner'
import { ThemeProvider } from '@/contexts/ThemeContext'
import { MoviesProvider } from '@/contexts/MoviesContext'
import { Layout } from '@/components/Layout'
import { PickPage } from '@/pages/PickPage'
import { QueuePage } from '@/pages/QueuePage'
import { WatchedPage } from '@/pages/WatchedPage'
import { StatsPage } from '@/pages/StatsPage'
import { HistoryPage } from '@/pages/HistoryPage'

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <TooltipProvider>
          <MoviesProvider>
            <Routes>
              <Route element={<Layout />}>
                <Route path="/" element={<PickPage />} />
                <Route path="/queue" element={<QueuePage />} />
                <Route path="/watched" element={<WatchedPage />} />
                <Route path="/stats" element={<StatsPage />} />
                <Route path="/history" element={<HistoryPage />} />
              </Route>
            </Routes>
            <Toaster position="bottom-right" />
          </MoviesProvider>
        </TooltipProvider>
      </ThemeProvider>
    </BrowserRouter>
  )
}

export default App
