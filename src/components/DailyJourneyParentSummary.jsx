import React from 'react'
import { getDailyJourneyWeek } from '../utils/dailyJourney.js'
import { getChildJourney } from '../utils/childJourney.js'
import { getActivityHomeIdea } from '../utils/activityHomeIdeas.js'

export default function DailyJourneyParentSummary({ progress = {}, profileName = 'Your child', ageGroup = 'early', now = Date.now() }) {
  const trail = getChildJourney(progress, ageGroup)
  const week = getDailyJourneyWeek(progress, now)
  return <section className="mx-4 mb-4 overflow-hidden rounded-lg border border-emerald-900/15 bg-white shadow-sm" data-testid="parent-daily-journey">
    <div className="bg-[#123f36] p-4 text-white">
      <p className="font-round text-[10px] font-black uppercase tracking-[.16em] text-emerald-200">{trail.chapter||'Adventure trail'}</p>
      <h2 className="mt-1 font-bubble text-xl">{profileName}&apos;s place on the trail</h2>
      <p className="mt-1 font-round text-sm text-white/80">{trail.completed} of {trail.total} stops explored. One short activity is enough for this visit.</p>
    </div>
    <div className="grid gap-4 p-4 sm:grid-cols-2">
      <div><p className="font-round text-xs font-black uppercase text-slate-500">Next together</p><h3 className="mt-1 font-bubble text-lg text-slate-900">{trail.current?.name || 'Trail explored'}</h3><p className="mt-1 font-round text-sm text-slate-700">{trail.current?.note || 'Take a break, or explore a favourite again.'}</p></div>
      <div><p className="font-round text-xs font-black uppercase text-slate-500">Try it away from the screen</p><p className="mt-1 font-round text-sm font-bold text-slate-800">{getActivityHomeIdea(trail.current?.id)}</p><p className="mt-2 font-round text-xs text-slate-600">{week.activeDays} active days in the last seven. Completed stops stay saved when you take a day off.</p></div>
    </div>
  </section>
}
