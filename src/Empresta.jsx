import { useAuth0 } from '@auth0/auth0-react'
import { useEffect, useRef, useState } from 'react'
import LogoutButton from './LogoutButton'

const defaultApiUrl = import.meta.env.DEV ? 'http://localhost:8080' : '/api'
const apiUrl = (import.meta.env.VITE_API_URL || defaultApiUrl).replace(/\/+$/, '')
const path = import.meta.env.VITE_GERENCIAS_PATH || import.meta.env.VITE_AVALIAS_PATH || '/gerencias'
const endpoint = `${apiUrl}/${path.replace(/^\/+/, '')}`
const emptyForm = { titulo: '', prioridade: '', avliadoEmail: '', descricao: '', dataGerenciação: '' }
const priorities = [
  { value: 'BAIXA', label: 'Baixa' },
  { value: 'MEDIA', label: 'Média' },
  { value: 'ALTA', label: 'Alta' },
]
const tabs = [
  { id: 'gerenciamentos', label: 'Gerenciamentos' },
  { id: 'registrar-sprint', label: 'Registrar gerenciamento' },
]

function requestError(response) {
  if (response.status === 401) return 'Sessão não autorizada. Entre novamente e confira a audience do Auth0.'
  if (response.status === 403) return 'Você não tem permissão para esta operação.'
  return `Não foi possível concluir a solicitação (HTTP ${response.status}).`
}

function formatDate(value) {
  if (!value) return 'Não informada'
  const [year, month, day] = String(value).split('-')
  return year && month && day ? `${day}/${month}/${year}` : value
}

export default function Gerencia({ onNavigate }) {
  const { getAccessTokenSilently } = useAuth0()
  const [activeTab, setActiveTab] = useState(tabs[0].id)
  const listTab = useRef(null)
  const [gerenciamentos, setGerenciamentos] = useState([])
  const [refreshCount, setRefreshCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [listError, setListError] = useState('')
  const [formError, setFormError] = useState('')
  const [success, setSuccess] = useState('')
  const [formData, setFormData] = useState(emptyForm)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (activeTab !== tabs[0].id) return
    const controller = new AbortController()
    const { signal } = controller

    async function carregarGerenciamentos() {
      setLoading(true)
      setListError('')
      try {
        const token = await getAccessTokenSilently()
        if (signal.aborted) return
        const response = await fetch(endpoint, { signal, headers: { Authorization: `Bearer ${token}` } })
        if (!response.ok) throw new Error(requestError(response))
        const data = await response.json()
        const items = Array.isArray(data) ? data : data?.content
        if (!Array.isArray(items)) throw new Error('A API retornou uma lista em formato inesperado.')
        if (!signal.aborted) setGerenciamentos(items)
      } catch (err) {
        if (!signal.aborted) setListError(err.message || 'Erro ao carregar gerenciamentos.')
      } finally {
        if (!signal.aborted) setLoading(false)
      }
    }

    carregarGerenciamentos()
    return () => controller.abort()
  }, [activeTab, getAccessTokenSilently, refreshCount])

  function handleTabKeyDown(event) {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
    event.preventDefault()
    const currentIndex = tabs.findIndex(({ id }) => id === activeTab)
    let nextIndex
    if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = tabs.length - 1
    else {
      const direction = event.key === 'ArrowRight' ? 1 : -1
      nextIndex = (currentIndex + direction + tabs.length) % tabs.length
    }
    setActiveTab(tabs[nextIndex].id)
    event.currentTarget.children[nextIndex].focus()
  }

  function handleInputChange(event) {
    const { name, value } = event.target
    setFormData((previous) => ({ ...previous, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitting) return
    setFormError('')
    setSuccess('')
    const payload = {
      ...formData,
      titulo: formData.titulo.trim(),
      avliadoEmail: formData.avliadoEmail.trim(),
      descricao: formData.descricao.trim(),
    }
    if (Object.values(payload).some((value) => !value)) {
      setFormError('Preencha todos os campos.')
      return
    }
    setSubmitting(true)
    try {
      const token = await getAccessTokenSilently()
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      })
      if (!response.ok) throw new Error(requestError(response))
      setFormData(emptyForm)
      setSuccess('Sprint registrada com sucesso.')
      setRefreshCount((count) => count + 1)
      setActiveTab(tabs[0].id)
      listTab.current?.focus()
    } catch (err) {
      setFormError(err.message || 'Erro ao registrar sprint.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="app-shell">
      <header className="page-header">
        <div><p className="eyebrow">Gerencia</p><h1>Gerenciamentos</h1></div>
        <nav aria-label="Navegação principal">
          <button className="secondary" onClick={() => onNavigate('home')}>Início</button>
          <LogoutButton />
        </nav>
      </header>
      <div className="management-tabs" role="tablist" aria-label="Gerenciamentos" onKeyDown={handleTabKeyDown}>
        {tabs.map(({ id, label }, index) => (
          <button
            key={id}
            ref={index === 0 ? listTab : undefined}
            type="button"
            role="tab"
            id={`tab-${id}`}
            aria-controls={`panel-${id}`}
            aria-selected={activeTab === id}
            tabIndex={activeTab === id ? 0 : -1}
            className={activeTab === id ? undefined : 'secondary'}
            onClick={() => setActiveTab(id)}
          >
            {label}
          </button>
        ))}
      </div>
      {success && <p role="status" className="success">{success}</p>}
      <section className="panel" role="tabpanel" id="panel-registrar-sprint" aria-labelledby="tab-registrar-sprint" hidden={activeTab !== 'registrar-sprint'}>
        <h2>Nova sprint</h2>
        <form onSubmit={handleSubmit}>
          <fieldset disabled={submitting} className="form-grid">
            <label>Título
              <input type="text" name="titulo" value={formData.titulo} onChange={handleInputChange} required />
            </label>
            <label>Prioridade
              <select name="prioridade" value={formData.prioridade} onChange={handleInputChange} required>
                <option value="" disabled>Selecione a prioridade</option>
                {priorities.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
            <label>E-mail do avaliado
              <input type="email" name="avliadoEmail" value={formData.avliadoEmail} onChange={handleInputChange} required />
            </label>
            <label>Data da sprint
              <input type="date" name="dataGerenciação" value={formData.dataGerenciação} onChange={handleInputChange} required />
            </label>
            <label className="full-width">Descrição
              <textarea name="descricao" rows="4" value={formData.descricao} onChange={handleInputChange} required />
            </label>
            <div className="full-width">
              <button type="submit" disabled={submitting}>{submitting ? 'Salvando…' : 'Registrar sprint'}</button>
            </div>
          </fieldset>
          {formError && <p role="alert" className="error">{formError}</p>}
        </form>
      </section>
      <section className="panel" role="tabpanel" id="panel-gerenciamentos" aria-labelledby="tab-gerenciamentos" aria-busy={loading} tabIndex={0} hidden={activeTab !== 'gerenciamentos'}>
        <div className="section-header">
          <h2>Gerenciamentos cadastrados</h2>
          <button type="button" className="secondary" disabled={loading || submitting} onClick={() => setRefreshCount((count) => count + 1)}>Atualizar</button>
        </div>
        {loading ? <p role="status">Carregando gerenciamentos...</p> : listError ? <p role="alert" className="error">{listError}</p> : gerenciamentos.length === 0 ? <p className="muted">Nenhum gerenciamento cadastrado.</p> : (
          <div className="table-scroll">
            <table>
              <thead><tr><th scope="col">ID</th><th scope="col">Título</th><th scope="col">Prioridade</th><th scope="col">Avaliado</th><th scope="col">Descrição</th><th scope="col">Data</th></tr></thead>
              <tbody>{gerenciamentos.map((gerenciamento) => (
                <tr key={gerenciamento.id}>
                  <td>{gerenciamento.id}</td>
                  <td>{gerenciamento.titulo || '—'}</td>
                  <td>{priorities.find(({ value }) => value === gerenciamento.prioridade)?.label ?? (gerenciamento.prioridade || '—')}</td>
                  <td>{gerenciamento.avliadoEmail}</td>
                  <td className="comments">{gerenciamento.descricao ?? gerenciamento.comentarios}</td>
                  <td className="date-cell">{formatDate(gerenciamento.dataGerenciação ?? gerenciamento.dataAvaliação)}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  )
}
