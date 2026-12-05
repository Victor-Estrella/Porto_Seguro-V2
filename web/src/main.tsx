import { Car, LogOut, MapPin, Tags } from 'lucide-react'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, Navigate, NavLink, Outlet, Route, Routes, useNavigate } from 'react-router-dom'

import { api, session } from './api'
import Carro from './pages/Carro'
import Carros from './pages/Carros'
import Entrar from './pages/Entrar'
import Inicio from './pages/Inicio'
import Oficinas from './pages/Oficinas'
import Pecas from './pages/Pecas'
import './styles.css'
import { Logo } from './ui'

function Area() {
  const navigate = useNavigate()
  if (!session.get()) return <Navigate to="/entrar" replace />

  async function sair() {
    await api('/logout', 'POST').catch(() => {})
    session.clear()
    navigate('/')
  }

  const link = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-1.5 rounded-full px-2.5 py-2 text-sm font-bold transition sm:gap-2 sm:px-3.5 ${isActive ? 'bg-white text-brand-900' : 'text-white/85 hover:bg-white/10'}`

  return (
    <>
      <header className="bg-brand-900 text-white">
        <nav className="wrap flex items-center gap-1 py-3 sm:gap-2">
          <Link to="/" className="sm:mr-3 max-md:[&>span>span]:hidden" aria-label="Início"><Logo claro /></Link>
          <NavLink to="/carros" className={link}><Car className="size-4" />Carros</NavLink>
          <NavLink to="/pecas" className={link}><Tags className="size-4" />Peças</NavLink>
          <NavLink to="/oficinas" className={link}><MapPin className="size-4" />Oficinas</NavLink>
          <button onClick={sair} className="btn-ghost ml-auto px-2.5 sm:px-5" aria-label="Sair"><LogOut className="size-4" /><span className="hidden sm:inline">Sair</span></button>
        </nav>
      </header>
      <main className="wrap py-8"><Outlet /></main>
    </>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/entrar" element={<Entrar />} />
        <Route element={<Area />}>
          <Route path="/carros" element={<Carros />} />
          <Route path="/carros/:id" element={<Carro />} />
          <Route path="/pecas" element={<Pecas />} />
          <Route path="/oficinas" element={<Oficinas />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>
)
