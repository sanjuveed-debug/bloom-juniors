import { DatabaseSync } from 'node:sqlite'
import { readFileSync } from 'node:fs'

export function emailLedger() {
  const sqlite = new DatabaseSync(':memory:')
  sqlite.exec(readFileSync(new URL('../../workers/email-ledger/schema.sql', import.meta.url), 'utf8'))
  return { sqlite, prepare(sql) {
    const statement = sqlite.prepare(sql)
    return { bind(...values) {
      return {
        first: async () => statement.get(...values) || null,
        run: async () => ({ success: true, meta: { changes: Number(statement.run(...values).changes) } }),
      }
    } }
  } }
}
