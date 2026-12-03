import { authenticateBilling as authenticateAccount } from './_billing-auth.js'
import { EmailLimitError, emailRequestKey, sendEmailOnce } from './_email-delivery.js'
import { STORY_BEATS } from '../../src/utils/storyAdventure.js'

function escapeHtml(v) {
  return String(v || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  })
}

const accuracyText = value => typeof value === 'number' && Number.isFinite(value) ? `${Math.max(0, Math.min(100, value))}%` : 'Not scored'

export function buildDigestHtml({ parentName, childName, period, stats, modules, topModule, streakDays, story }) {
  // Cached clients used page counts, game points or exercise timers as answers.
  // shortcut: old clients call Junior science Wonder Lab too; refresh to retain quiz accuracy.
  const unscored = module => ['Story Room', 'Game Arena', 'Fun Exercise', 'Wonder Lab'].includes(module?.label)
  modules = modules.map(module => unscored(module) ? { ...module, accuracy: null } : module)
  if (unscored(topModule)) topModule = { ...topModule, accuracy: null }
  const moduleRows = modules.map(m => `
    <tr>
      <td style="padding:10px 12px;border-bottom:1px solid #f1f5f9">
        <span style="font-size:18px">${escapeHtml(m.emoji)}</span>
        <strong style="margin-left:8px;color:#1e293b">${escapeHtml(m.label)}</strong>
      </td>
      <td style="padding:10px 12px;border-bottom:1px solid #f1f5f9;text-align:center;color:#64748b">${m.sessions}</td>
      <td style="padding:10px 12px;border-bottom:1px solid #f1f5f9;text-align:center">
        <span style="color:${m.accuracy == null ? '#64748b' : m.accuracy >= 80 ? '#22c55e' : m.accuracy >= 60 ? '#f59e0b' : '#ef4444'};font-weight:700">${accuracyText(m.accuracy)}</span>
      </td>
      <td style="padding:10px 12px;border-bottom:1px solid #f1f5f9;text-align:center;color:#64748b">${m.stars}⭐</td>
    </tr>
  `).join('')

  return `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#FFF7ED;border-radius:20px;overflow:hidden;box-shadow:0 4px 20px rgba(66,32,6,0.10)">
      <div style="background:linear-gradient(135deg,#C2410C,#EA580C);padding:32px 28px;text-align:center">
        <p style="color:rgba(255,255,255,0.8);font-size:12px;margin:0 0 8px;text-transform:uppercase;letter-spacing:2px">Weekly Progress Report</p>
        <h1 style="color:white;font-size:28px;margin:0 0 4px">${escapeHtml(childName)}'s week</h1>
        <p style="color:rgba(255,255,255,0.8);font-size:13px;margin:0">${escapeHtml(period)}</p>
      </div>
      ${!story || stats.sessions > 0 ? `<div style="display:flex;gap:0;border-bottom:1px solid #f1f5f9">
        ${[
          { label: 'Stars earned', value: stats.stars + ' ⭐' },
          { label: 'Recorded minutes', value: stats.minutes + 'm' },
          { label: story ? 'Other sessions' : 'Sessions', value: stats.sessions },
          { label: 'Day streak', value: streakDays + ' 🔥' },
        ].map(p => `
          <div style="flex:1;text-align:center;padding:16px 8px;border-right:1px solid #f1f5f9">
            <p style="font-size:22px;font-weight:900;color:#1e293b;margin:0">${p.value}</p>
            <p style="font-size:11px;color:#94a3b8;margin:4px 0 0">${p.label}</p>
          </div>
        `).join('')}
      </div>` : ''}
      ${story ? `<div style="margin:20px;padding:16px;border:1px solid #cbd5e1;border-radius:16px">
        <h2 style="font-size:18px;margin:0 0 8px">Bumi and the Giant Shadow</h2>
        <p>${story.mode === 'watch' ? 'Watch &amp; listen mode' : 'Play along mode'} · ${story.complete ? 'Reached the ending' : `In progress: scene ${escapeHtml(story.scene)} of ${STORY_BEATS.length}`}.</p>
        <p style="font-size:12px;color:#64748b">Saved story activity, not reading accuracy or a scored session.</p>
      </div>` : ''}
      ${topModule ? `
      <div style="margin:20px;background:linear-gradient(135deg,${topModule.color}18,white);border:1.5px solid ${topModule.color}35;border-radius:16px;padding:16px">
        <p style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1.5px;color:#64748b;margin:0 0 6px">This week's star module</p>
        <p style="font-size:20px;margin:0;font-weight:900;color:#1e293b">${escapeHtml(topModule.emoji)} ${escapeHtml(topModule.label)}</p>
        <p style="font-size:13px;color:#64748b;margin:4px 0 0">${topModule.sessions} sessions · ${topModule.accuracy == null ? 'No answer accuracy recorded' : `${accuracyText(topModule.accuracy)} accuracy`} · ${topModule.stars} stars</p>
      </div>
      ` : ''}
      ${modules.length ? `<div style="padding:0 20px 20px">
        <p style="font-weight:700;color:#1e293b;margin:0 0 12px">Module breakdown</p>
        <table style="width:100%;border-collapse:collapse;font-size:13px">
          <thead>
            <tr style="background:#f8fafc">
              <th style="padding:8px 12px;text-align:left;color:#64748b;font-weight:600">Module</th>
              <th style="padding:8px 12px;text-align:center;color:#64748b;font-weight:600">Sessions</th>
              <th style="padding:8px 12px;text-align:center;color:#64748b;font-weight:600">Accuracy</th>
              <th style="padding:8px 12px;text-align:center;color:#64748b;font-weight:600">Stars</th>
            </tr>
          </thead>
          <tbody>${moduleRows}</tbody>
        </table>
      </div>` : ''}
      <div style="background:#f8fafc;padding:24px;text-align:center">
        <a href="https://bloomjuniors.com?app=1"
          style="display:inline-block;background:#C2410C;color:white;text-decoration:none;padding:12px 28px;border-radius:50px;font-weight:900;font-size:14px;box-shadow:0 6px 20px rgba(194,65,12,0.28)">
          View full progress →
        </a>
        <p style="font-size:11px;color:#94a3b8;margin:16px 0 0">
          Bloom Juniors · You're receiving this because you requested a progress report.
        </p>
      </div>
    </div>
  `
}


export async function onRequest(context) {
  const { request, env } = context

  if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405)

  const auth = await authenticateAccount(request, env)
  if (!auth.user) return json({ error: auth.error }, auth.status)
  const recipient = auth.user.email?.trim()
  if (!recipient || !auth.user.email_confirmed_at) return json({ error: 'Verify your account email before sending reports' }, 403)

  let body
  try {
    const raw = await request.text()
    if (raw.length > 32768) return json({ error: 'Report is too large' }, 413)
    body = JSON.parse(raw)
  } catch { return json({ error: 'Invalid report' }, 400) }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return json({ error: 'Invalid report' }, 400)
  const { parentEmail, parentName, childName, period, stats, modules, topModule, streakDays, type, story } = body
  if (type === 'nudge') return json({ ok: false, skipped: true, reason: 'activity_not_confirmed' }, 202)

  if (typeof parentEmail !== 'string' || parentEmail.trim().toLowerCase() !== recipient.toLowerCase()) {
    return json({ error: 'Reports can only be sent to your account email' }, 403)
  }
  const text = (value, max) => typeof value === 'string' && value.length > 0 && value.length <= max && !/[\r\n]/.test(value)
  const count = value => typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 1000000
  const validModule = m => m && text(m.label, 80) && text(m.emoji, 32) && /^#[\da-f]{6}$/i.test(m.color)
    && count(m.sessions) && count(m.stars) && (m.accuracy === null || (count(m.accuracy) && m.accuracy <= 100))
  if (!text(childName, 120) || type != null || (
    !text(period, 100) || !stats || !count(stats.stars) || !count(stats.minutes) || !count(stats.sessions)
    || !count(streakDays) || !Array.isArray(modules) || modules.length > 32 || !modules.every(validModule)
    || (topModule != null && !validModule(topModule))
    || (story != null && (!['watch', 'play'].includes(story.mode) || typeof story.complete !== 'boolean' || !Number.isInteger(story.scene) || story.scene < 1 || story.scene > STORY_BEATS.length))
  )) return json({ error: 'Invalid report fields' }, 400)

  const apiKey = String(env.RESEND_API_KEY || '').trim()
  const from = String(env.USAGE_NOTIFY_FROM || '').trim()

  if (!apiKey || !from) {
    return json({ error: 'Email delivery is unavailable. Try again later.' }, 503)
  }

  const html = buildDigestHtml({ parentName, childName, period, stats, modules: modules || [], topModule, streakDays: streakDays || 0, story })

  const subject = `${escapeHtml(childName)}'s weekly learning report ⭐`

  try {
    const email = { from, to: [recipient], subject, html }
    const key = await emailRequestKey('weekly-report', [auth.user.id, email])
    await sendEmailOnce(apiKey, email, key, { db: env.EMAIL_LEDGER, accountId: auth.user.id, kind: 'report' })
  } catch (error) {
    if (error instanceof EmailLimitError) return json({ error: 'Report email limit reached. Try again tomorrow, or view progress in Parent Zone.' }, 429)
    return json({ error: 'Email delivery failed. Try again later.' }, 502)
  }
  return json({ ok: true })
}
