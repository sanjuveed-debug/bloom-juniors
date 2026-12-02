import { useEffect, useRef } from 'react'
import BloomLogo from './BloomLogo.jsx'
import { isValidReturnTarget } from '../utils/returnDeepLink.js'

export default function ReturnProfileChoice({ profiles, request, classroomMode, onChoose, onCancel, onLogout }) {
  const heading = useRef(null)
  useEffect(() => { heading.current?.focus() }, [])
  const choices = classroomMode ? [] : profiles.filter(profile =>
    (request.profileId === null || profile.id === request.profileId) && isValidReturnTarget(profile.ageGroup, request.target))
  return <main className="bloom-account min-h-screen bg-[#f8f6ee] px-5 py-12 text-[#243f35]">
    <section className="mx-auto max-w-md rounded-3xl border border-[#d2dfcf] bg-white p-6 shadow-sm">
      <div className="mb-7 w-28"><BloomLogo/></div>
      <p className="font-round text-xs font-black uppercase tracking-wide">A return to Bloom</p>
      <h1 ref={heading} tabIndex={-1} className="mt-3 font-bubble text-2xl">{classroomMode ? 'Return through your class roster' : choices.length ? 'Whose adventure shall we open?' : 'Find this child’s adventure'}</h1>
      <p className="mt-4 font-round leading-relaxed">{classroomMode
        ? 'Use the class roster to choose a pupil. This reminder will not switch pupils for you.'
        : request.profileId === null
          ? 'This older link does not name a child. Choose who it is for.'
          : choices.length
            ? 'This reminder is for the child below. Their own progress will be used.'
            : 'We cannot open this reminder with the profiles currently available here. Open Bloom normally, or sign in with the parent account that received it.'}</p>
      <div className="mt-6 flex flex-col gap-3">
        {choices.map(profile => <button key={profile.id} type="button" onClick={() => onChoose(profile.id)} className="min-h-12 rounded-xl bg-[#285541] px-4 py-3 font-round font-black text-white">Continue for {profile.name}</button>)}
        <button type="button" onClick={onCancel} className="min-h-12 rounded-xl border border-[#b6c9b0] px-4 py-3 font-round font-black">{classroomMode ? 'Return to Bloom' : 'Open Bloom without this reminder'}</button>
        {!classroomMode && request.profileId !== null && !choices.length && <button type="button" onClick={onLogout} className="min-h-12 px-3 py-2 font-round font-bold underline">Use another parent account</button>}
      </div>
    </section>
  </main>
}
