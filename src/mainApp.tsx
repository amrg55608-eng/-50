import React from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './auth'
import { ThemeProvider } from './theme'
import { RoleGate } from './components/RoleGate'
import { AssistantView } from './components/AssistantView'
import { DoctorView } from './components/DoctorView'
import { ArchiveView } from './components/ArchiveView'
import { PWAProvider } from './pwa'

function App() {
  const today = new Date().toISOString().split('T')[0]
  return (
    <AuthProvider>
      <ThemeProvider>
        <PWAProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<RoleGate />} />
              <Route path="/assistant" element={<AssistantView dayKey={today} />} />
              <Route path="/doctor" element={<DoctorView dayKey={today} />} />
              <Route path="/archive" element={<ArchiveView onClose={() => {}} />} />
              <Route path="/" element={<RoleGate />} />
            </Routes>
          </BrowserRouter>
        </PWAProvider>
      </ThemeProvider>
    </AuthProvider>
  )
}

export default App