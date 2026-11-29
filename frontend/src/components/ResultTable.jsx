import { useState } from 'react'

const LABELS = {
    claim_number: 'Claim number',
    policy_number: 'Policy number',
    date: 'Date',
    amount: 'Amount',
}

export default function ResultTable({ fields, allFields }) {
    const [copied, setCopied] = useState(false)

    const found = Object.values(fields).filter(Boolean)
    const total = Object.keys(fields).length
    const extra = Object.entries(allFields || {}).filter(
        ([, value]) => !found.some((v) => value.includes(v)),
    )

    async function copyJson() {
        try {
            await navigator.clipboard.writeText(
                JSON.stringify({ fields, details: allFields }, null, 2),
            )
            setCopied(true)
            setTimeout(() => setCopied(false), 1800)
        } catch {
            // Clipboard access can be blocked by the browser; nothing to do.
        }
    }

    return (
        <>
            <div className="sheet-head">
                <h2>Extracted fields</h2>
                <p className="tally">
                    {found.length} of {total} key fields found
                </p>
                <button className="ghost" onClick={copyJson}>
                    {copied ? 'Copied' : 'Copy as JSON'}
                </button>
            </div>

            <div
                className="meter"
                role="img"
                aria-label={`${found.length} of ${total} key fields found`}
            >
                {Object.entries(fields).map(([name, value]) => (
                    <span key={name} className={value ? 'on' : ''} />
                ))}
            </div>

            <dl className="fields">
                {Object.entries(fields).map(([name, value], i) => (
                    <div className="row" key={name}>
                        <dt>{LABELS[name] ?? name.replaceAll('_', ' ')}</dt>
                        <dd>
                            {value ? (
                                <mark style={{ '--i': i }}>{value}</mark>
                            ) : (
                                <span className="absent">Not found in this document</span>
                            )}
                        </dd>
                    </div>
                ))}
            </dl>

            {extra.length > 0 && (
                <>
                    <h3>Other details in the document</h3>
                    <dl className="fields quiet">
                        {extra.map(([label, value]) => (
                            <div className="row" key={label}>
                                <dt>{label}</dt>
                                <dd>{value}</dd>
                            </div>
                        ))}
                    </dl>
                </>
            )}
        </>
    )
}