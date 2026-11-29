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

/** Renders a typed prop / option table. Collapses into cards on phones. */
export function ApiTable({ rows }: ApiTableProps) {
  return (
    <table className="api-table not-prose">
      <thead>
        <tr>
          <th scope="col">Name</th>
          <th scope="col">Type</th>
          <th scope="col">Default</th>
          <th scope="col">Description</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.name}>
            <td>
              <span className="api-name">
                {row.name}
                {row.required ? '' : <span className="api-optional">?</span>}
              </span>
            </td>
            <td>
              <span className="api-label">Type</span>
              <code className="api-type">{row.type}</code>
            </td>
            <td>
              <span className="api-label">Default</span>
              {row.default != null ? (
                <code className="api-default">{row.default}</code>
              ) : (
                <span className="api-none" aria-label="none">
                  -
                </span>
              )}
            </td>
            <td className="api-desc">{row.description}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
