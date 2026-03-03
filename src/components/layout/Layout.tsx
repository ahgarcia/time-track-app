import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Header } from './Header'
import { ToastContainer } from '@/components/ui/Toast'
import { TimeTrackingProvider } from '@/contexts/TimeTrackingContext'
import { supabaseConfigured } from '@/lib/supabase'
import { AlertTriangle } from 'lucide-react'

export function Layout() {
  return (
    <TimeTrackingProvider>
      <div className="flex h-screen overflow-hidden bg-bg-sidebar">
        <Sidebar />
        <div className="flex flex-1 flex-col overflow-hidden bg-canvas rounded-tl-2xl rounded-bl-2xl">
          {!supabaseConfigured && (
            <div className="flex items-center gap-3 bg-warning/10 border-b border-warning/20 px-6 py-2.5">
              <AlertTriangle className="h-4 w-4 text-warning shrink-0" />
              <p className="text-xs text-warning">
                <strong>Configuración pendiente:</strong> Crea un archivo{' '}
                <code className="font-mono bg-warning/10 px-1 rounded">.env</code> con tus
                credenciales de Supabase. Ver{' '}
                <code className="font-mono bg-warning/10 px-1 rounded">.env.example</code>
              </p>
            </div>
          )}
          <Header />
          <main className="flex-1 overflow-auto p-6 animate-fade-in">
            <Outlet />
          </main>
        </div>
        <ToastContainer />
      </div>
    </TimeTrackingProvider>
  )
}
