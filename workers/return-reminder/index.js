export async function runReminders(env) {
  if (!env.REMINDER_CURSOR) throw new Error('Reminder cursor storage is not configured')
  let cursor = await env.REMINDER_CURSOR.get('cursor') || ''
  let pages = 0, failed = 0, sent = 0
  const started = Date.now()
  try {
    do {
      const url = new URL('https://bloomjuniors.com/api/daily-reminders')
      if (cursor) url.searchParams.set('cursor', cursor)
      const response = await fetch(url, {
        method: 'POST',
        headers: { Authorization: `Bearer ${env.CRON_SECRET}` },
        signal: AbortSignal.timeout(300000),
      })
      if (!response.ok) throw new Error(`Reminder endpoint failed: ${response.status}`)
      const result = await response.json()
      if (result.ok !== true || !Number.isInteger(result.failed) || !Number.isInteger(result.sent)
        || result.failed < 0 || result.sent < 0
        || !(result.nextCursor === null || (typeof result.nextCursor === 'string' && result.nextCursor && result.nextCursor !== cursor))) throw new Error('Invalid reminder response')
      cursor = result.nextCursor || ''
      failed += result.failed
      sent += result.sent
      pages += 1
    } while (cursor && pages < 40 && Date.now() - started < 120000)
  } finally {
    // shortcut: KV is eventually consistent; progress/provider keys still handle repeated pages.
    await env.REMINDER_CURSOR.put('cursor', cursor)
    console.log(JSON.stringify({ job: 'return-reminders', pages, sent, failed, continued: Boolean(cursor) }))
  }
  if (failed) throw new Error(`Reminder delivery failed for ${failed} profiles`)
}

export default {
  async scheduled(_event, env, ctx) {
    ctx.waitUntil(runReminders(env))
  },
}
