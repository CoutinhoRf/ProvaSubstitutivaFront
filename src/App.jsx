import './App.css'
import { useState } from 'react'
import { useAuth0 } from '@auth0/auth0-react'
import Home from './Home'
import Gerencia from './Empresta'
import LoginButton from './LoginButton'

export default function App() {
  const [currentPage, setCurrentPage] = useState('home')
  const { isLoading, isAuthenticated, error } = useAuth0()

  if (isLoading) return <main className="app-shell"><p role="status">Carregando autenticação…</p></main>
  if (error) return <main className="app-shell"><section className="panel"><h1>Falha na autenticação</h1><p role="alert" className="error">{error.message}</p><LoginButton /></section></main>
  if (!isAuthenticated) return (
    <main className="app-shell"><section className="panel login-panel">
      <p className="eyebrow">Gerencia</p><h1>Bem-vindo</h1>
      <p className="muted">Entre para consultar e registrar gerenciamentos.</p><LoginButton />
    </section></main>
  )
  return currentPage === 'Gerencia' ? <Gerencia onNavigate={setCurrentPage} /> : <Home onNavigate={setCurrentPage} />
}
