import { useAuth0 } from '@auth0/auth0-react'
import LogoutButton from './LogoutButton'

export default function Home({ onNavigate }) {
  const { user } = useAuth0()
  return (
    <main className="app-shell">
      <header className="page-header">
        <div><p className="eyebrow">Gerencia</p><h1>Olá, {user?.name || user?.email || 'usuário'}</h1></div>
        <LogoutButton />
      </header>
      <section className="panel">
        <h2>Seus gerenciamentos em um só lugar</h2>
        <p className="muted">Consulte os gerenciamentos cadastrados e registre novos gerenciamentos.</p>
        <p>Conectado como <strong>{user?.email || user?.name}</strong></p>
        <button type="button" onClick={() => onNavigate('Gerencia')}>Acessar gerenciamentos</button>
      </section>
    </main>
  )
}
