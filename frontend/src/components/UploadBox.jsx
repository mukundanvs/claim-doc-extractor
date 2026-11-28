import { useState } from 'react'

export default function UploadBox({ file, onSelect }) {
    const [dragging, setDragging] = useState(false)

    return (
        <label
            className={`drop ${dragging ? 'over' : ''}`}
            onDragOver={(e) => {
                e.preventDefault()
                setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
                e.preventDefault()
                setDragging(false)
                onSelect(e.dataTransfer.files[0])
            }}
        >
            <input
                type="file"
                accept="application/pdf"
                hidden
                onChange={(e) => onSelect(e.target.files[0])}
            />
            {file ? file.name : 'Drag a PDF here or click to choose one'}
        </label>
    )
}