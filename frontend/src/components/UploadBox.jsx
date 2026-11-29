import { useState } from 'react'

function formatSize(bytes) {
    if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function DocIcon() {
    return (
        <svg
            className="slot-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
            <path d="M14 3v5h5" />
            <path d="M9 13h6M9 17h4" />
        </svg>
    )
}

export default function UploadBox({ file, onSelect, disabled }) {
    const [dragging, setDragging] = useState(false)

    return (
        <label
            className={`slot ${dragging ? 'is-over' : ''} ${file ? 'has-file' : ''}`}
            onDragOver={(e) => {
                e.preventDefault()
                setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
                e.preventDefault()
                setDragging(false)
                if (!disabled) onSelect(e.dataTransfer.files[0])
            }}
        >
            <input
                className="sr-only"
                type="file"
                accept="application/pdf"
                disabled={disabled}
                onChange={(e) => {
                    const selected = e.target.files[0]
                    onSelect(selected)
                    e.target.value = ''
                }}
            />
            <DocIcon />
            {file ? (
                <>
                    <span className="slot-name">{file.name}</span>
                    <span className="slot-meta">{formatSize(file.size)}</span>
                    <span className="slot-hint">Choose a different file</span>
                </>
            ) : (
                <>
                    <span className="slot-title">Choose a PDF</span>
                    <span className="slot-hint">or drag it onto this panel</span>
                </>
            )}
        </label>
    )
}