import { useState } from 'react'
import './App.css'
import UploadBox from './components/UploadBox'
import ResultTable from './components/ResultTable'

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
    if (!selected || selected.type !== 'application/pdf') {
      setFile(null)
      setError('Please choose a PDF file.')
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
      if (!res.ok) throw new Error(data.detail || 'Request failed')
      setFields(data.fields)
      setAllFields(data.all_fields)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main>
      <h1>Claim Document Extractor</h1>
      <p>Upload a claim PDF to extract its key fields.</p>
      <UploadBox file={file} onSelect={handleSelect} />
      <button onClick={handleExtract} disabled={!file || loading}>
        {loading ? 'Extracting...' : 'Extract'}
      </button>
      {error && <p className="error">{error}</p>}
      {fields && <ResultTable fields={fields} allFields={allFields} />}
    </main>
  )
}