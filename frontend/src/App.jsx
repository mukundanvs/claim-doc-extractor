import { useState } from 'react'
import './App.css'
import UploadBox from './components/UploadBox'
import ResultTable from './components/ResultTable'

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
      <header className="masthead">
        <h1>Claim Document Extractor</h1>
        <p>
          Drop in a claim PDF to pull out the claim number, policy number, date and amount.
        </p>
      </header>

      <div className="workspace">
        <section aria-label="Upload">
          <UploadBox file={file} onSelect={handleSelect} disabled={loading} />
          <button className="primary" onClick={handleExtract} disabled={!file || loading}>
            {loading ? 'Reading document...' : 'Extract fields'}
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