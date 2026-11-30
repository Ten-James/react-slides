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

/**
 * Splits a type string so every identifier can become a popover trigger.
 * The popover script marks the ones that name a public API.
 */
function TypeText({ type }: { type: string }) {
  return (
    <>
      {type.split(/([A-Za-z_$][\w$]*)/).map((part, i) =>
        i % 2 === 1 && /^[A-Z]/.test(part) ? (
          <span key={i} data-api-maybe={part}>
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </>
  )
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
              <code className="api-type">
                <TypeText type={row.type} />
              </code>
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
