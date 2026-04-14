import type { ReactNode } from 'react'

export interface ApiRow {
  name: string
  type: string
  required?: boolean
  default?: string
  description: ReactNode
}

export interface ApiTableProps {
  rows: ApiRow[]
}

/** Renders a typed prop / option table. */
export function ApiTable({ rows }: ApiTableProps) {
  return (
    <table className="rs-api-table">
      <thead>
        <tr>
          <th>Name</th>
          <th>Type</th>
          <th>Default</th>
          <th>Description</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.name}>
            <td>
              <code>
                {row.name}
                {row.required ? '' : '?'}
              </code>
            </td>
            <td>
              <code>{row.type}</code>
            </td>
            <td>{row.default != null ? <code>{row.default}</code> : '—'}</td>
            <td>{row.description}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
