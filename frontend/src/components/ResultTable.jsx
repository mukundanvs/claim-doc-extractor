function Table({ rows, showMissing }) {
    return (
        <table>
            <tbody>
                {Object.entries(rows).map(([name, value]) => (
                    <tr key={name}>
                        <th>{name.replaceAll('_', ' ')}</th>
                        <td className={value === null ? 'missing' : ''}>
                            {value ?? (showMissing ? 'not found' : '')}
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    )
}

export default function ResultTable({ fields, allFields }) {
    const found = Object.values(fields).filter(Boolean)
    const extra = Object.entries(allFields || {}).filter(
        ([, value]) => !found.some((v) => value.includes(v)),
    )

    return (
        <>
            <h2>Key fields</h2>
            <Table rows={fields} showMissing />
            {extra.length > 0 && (
                <>
                    <h2>Other details found</h2>
                    <Table rows={Object.fromEntries(extra)} />
                </>
            )}
        </>
    )
}