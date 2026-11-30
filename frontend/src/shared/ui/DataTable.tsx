import type { ReactNode } from "react"
export function DataTable<T>({
  caption,
  rows,
  columns,
  rowKey,
}: {
  caption: string
  rows: T[]
  columns: { key: string; label: string; render: (row: T) => ReactNode }[]
  rowKey: (row: T) => string
}) {
  return (
    <div className="max-w-full overflow-x-auto" tabIndex={0} role="region" aria-label={caption}>
      <table className="w-full text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {columns.map((c) => (
              <th scope="col" key={c.key} className="border-b p-3">
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)}>
              {columns.map((c) => (
                <td key={c.key} className="border-b p-3">
                  {c.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
