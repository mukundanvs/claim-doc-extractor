import { useEffect, useState } from 'react'
import './App.css'
import UploadBox from './components/UploadBox'
import ResultTable from './components/ResultTable'

const prefersDark = () => window.matchMedia('(prefers-color-scheme: dark)').matches

function useTheme() {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('theme')
    } catch {
      return null
    }
  })

  useEffect(() => {
    if (!theme) return
    document.documentElement.setAttribute('data-theme', theme)
    try {
      localStorage.setItem('theme', theme)
    } catch {
      // Storage can be unavailable (private mode); the theme still applies.
    }
  }, [theme])

  const isDark = theme ? theme === 'dark' : prefersDark()
  return [isDark, () => setTheme(isDark ? 'light' : 'dark')]
}

function Specimen() {
  return (
    <div className="specimen" aria-hidden="true">
      <div className="spec-title" />
      <div className="spec-line w90" />
      <div className="spec-line hit w55" style={{ '--i': 0 }} />
      <div className="spec-line w80" />
      <div className="spec-line hit w40" style={{ '--i': 1 }} />
      <div className="spec-line w70" />
      <div className="spec-line hit w60" style={{ '--i': 2 }} />
      <div className="spec-line w90" />
      <div className="spec-line hit w35" style={{ '--i': 3 }} />
      <div className="spec-line w50" />
    </div>
  )
}

function EmptySheet({ loading }) {
  return (
    <div className="empty">
      <h2>{loading ? 'Reading the document' : 'Nothing extracted yet'}</h2>
      <p>
        {loading
          ? 'This usually takes a second or two.'
          : 'Choose a claim PDF and select Extract fields. Results appear here, with the text taken from the document highlighted.'}
      </p>
    </div>
  )
}

export default function App() {
  const [isDark, toggleTheme] = useTheme()
  const [file, setFile] = useState(null)
  const [fields, setFields] = useState(null)
  const [allFields, setAllFields] = useState({})
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function handleSelect(selected) {
    setFields(null)
    setAllFields({})
    setError('')
    if (!selected) return
    if (selected.type !== 'application/pdf') {
      setFile(null)
      setError('That file is not a PDF. Choose a file ending in .pdf.')
      return
    }
    setFile(selected)
  }

  async function loadSample() {
    try {
      const res = await fetch('/sample_claim.pdf')
      if (!res.ok) throw new Error('missing')
      const blob = await res.blob()
      handleSelect(new File([blob], 'sample_claim.pdf', { type: 'application/pdf' }))
    } catch {
      setError('The sample claim could not be loaded.')
    }
  }

  async function handleExtract() {
    setLoading(true)
    setError('')
    setFields(null)
    setAllFields({})
    try {
      const body = new FormData()
      body.append('file', file)
      const res = await fetch('/extract', { method: 'POST', body })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || 'The server could not read this file.')
      setFields(data.fields)
      setAllFields(data.all_fields)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="shell">
      <header className="topbar">
        <span className="brand">
          <span className="brand-mark" aria-hidden="true" />
          Claim Extractor
        </span>
        <button className="ghost" onClick={toggleTheme}>
          {isDark ? 'Light mode' : 'Dark mode'}
        </button>
      </header>

      <section className="masthead">
        <div>
          <h1>Claim Document Extractor</h1>
          <p>
            Drop in a claim PDF to pull out the claim number, policy number, date and amount.
          </p>
        </div>
        <Specimen />
      </section>

      <div className="workspace">
        <section aria-label="Upload">
          <UploadBox file={file} onSelect={handleSelect} disabled={loading} />
          <button className="primary" onClick={handleExtract} disabled={!file || loading}>
            {loading ? 'Reading document...' : 'Extract fields'}
          </button>
          <button className="link" onClick={loadSample} disabled={loading}>
            Try the sample claim
          </button>
          {error && (
            <p className="alert" role="alert">
              {error}
            </p>
          )}
        </section>

        <section className="sheet" aria-live="polite">
          {fields ? (
            <ResultTable fields={fields} allFields={allFields} />
          ) : (
            <EmptySheet loading={loading} />
          )}
        </section>
      </div>
    </div>
  )
}