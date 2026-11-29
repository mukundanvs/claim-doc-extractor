import { useState } from 'react'

function formatSize(bytes) {
    if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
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