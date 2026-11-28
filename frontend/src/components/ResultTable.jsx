export default function ResultTable({ fields }) {
    return (
        <table>
            <tbody>
                {Object.entries(fields).map(([name, value]) => (
                    <tr key={name}>
                        <th>{name.replace('_', ' ')}</th>
                        <td className={value === null ? 'missing' : ''}>
                            {value ?? 'not found'}
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    )
}