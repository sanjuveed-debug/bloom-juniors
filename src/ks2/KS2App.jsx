import MarketMission, { MarketHome } from './MarketMission.jsx'
import { applyMarketAction } from '../utils/marketMission.js'
import React, { useState, useCallback, useMemo, useEffect, useRef } from 'react'
const BumiMission = React.lazy(() => import('../modules/BumiMission.jsx'))
import { isBumiMission } from '../utils/bumiMissionContent.js'
import { motion, AnimatePresence } from 'framer-motion'
import confetti from '../lib/celebrate.js'
import { useProgress } from '../hooks/useProgress'
import JarvisOrb from '../components/JarvisOrb'
import ScreenEnter from '../components/ScreenEnter'
import MoodCheckIn from '../components/MoodCheckIn'
import ParentZone from '../components/ParentZone'
import HeroAvatar from './HeroAvatar'
import { formatLocalDate } from '../utils/date.js'
import { sendAutoDigest } from '../utils/weeklyDigest.js'
import { getClassroomLesson } from '../utils/classroomLesson.js'
import { trackActivityComplete, trackEvent, trackRetentionOpen } from '../utils/analytics.js'
import { recordActivationTelemetry, recordRetentionOpen } from '../utils/retentionTelemetry.js'

import TimesTablesModule from './modules/TimesTablesModule'
import FractionsModule   from './modules/FractionsModule'
import ReadingModule     from './modules/ReadingModule'
import SpellingModule    from './modules/SpellingModule'
import WordProblemsModule from './modules/WordProblemsModule'
import GrammarModule     from './modules/GrammarModule'
import ScienceModule     from './modules/ScienceModule'
import WorldMapModule    from './modules/WorldMapModule'
import SpiritualityModule from './modules/SpiritualityModule'
import GamesModule       from './modules/GamesModule'
import PiggyBankGame     from '../modules/PiggyBankGame'
import { VoiceContext }  from '../contexts/VoiceContext'
import ActivityLibrary from '../components/ActivityLibrary.jsx'
import ActivityReady from '../components/ActivityReady.jsx'
import { useFirstSessionFunnel } from '../hooks/useFirstSessionFunnel.js'
import { PREMIUM_GATING_ENABLED, PREMIUM_KS2_MODULES } from '../config/premiumContent.js'
import { usePremium } from '../hooks/usePremium'
import PremiumLockModal from '../components/PremiumLockModal'
import { hasCompletedFirstMission } from '../utils/returnReminder.js'
import { getChildJourneyCompletion } from '../utils/childJourney.js'
import { questionSignature, recordAdaptiveSession } from '../utils/adaptiveLearning.js'
import { buildGameResult } from '../utils/gameArena.js'
import ModuleArrival from '../components/ModuleArrival'
import AdventureModuleFrame from '../components/AdventureModuleFrame'
import { pickNextJuniorModule } from './juniorContent.js'
import LivingAdventure from '../components/LivingAdventure'
import { TreasureChestReward, TreasureShelf } from '../components/TreasureCollection'
import OneDailyJourney from '../components/OneDailyJourney'
import NeverFinishedAdventure from '../components/NeverFinishedAdventure'
import WonderWorld from '../components/WonderWorld'
import { grantWonderSeed } from '../utils/wonderWorld.js'
import { claimTreasureReward, equipTreasureReward } from '../utils/treasureRewards.js'
import { stopAllSpeech } from '../lib/speechController.js'
import HighFiveDelivery from '../components/HighFiveDelivery.jsx'
import BloomAdventureHome from '../components/BloomAdventureHome.jsx'
import { recordInterestComplete, recordInterestExit, recordInterestStart } from '../utils/childInterest.js'
import { consumeReturnDeepLinkTarget, getReturnDeepLinkTarget } from '../utils/returnDeepLink.js'
import { getFoundationDailyPath } from '../utils/foundationRecommendations.js'
import { isFaithContentAvailable } from '../utils/foundationProfile.js'
import WonderWhy from '../modules/WonderWhy.jsx'
import HomeToWorld from '../modules/HomeToWorld.jsx'
import AvatarWorkshop, { AvatarWorkshopButton } from '../components/AvatarWorkshop.jsx'
import { awardBloomCoin, canEarnBloomCoin } from '../utils/avatarWorkshop.js'

// ── Themes ────────────────────────────────────────────────────────────────────
const KS2_THEMES = {
  axel: {
    name: 'Axel', key: 'axel',
    bg: 'linear-gradient(160deg, #050e2a 0%, #1a3fa8 50%, #0a1860 100%)',
    card: 'rgba(255,255,255,0.07)', primary: '#4488ff', accent: '#ffe566',
    glow: '#4488ff', headerBg: 'rgba(10,30,120,0.7)',
    particles: ['⚡','⭐','💡','🔵','✨'],
    tagline: 'Every lesson is your superpower!',
  },
  blaze: {
    name: 'Blaze', key: 'blaze',
    bg: 'linear-gradient(160deg, #1a0500 0%, #7a1a00 50%, #3D1800 100%)',
    card: 'rgba(255,255,255,0.07)', primary: '#FF6600', accent: '#FFE566',
    glow: '#FF6600', headerBg: 'rgba(100,20,0,0.7)',
    particles: ['🔥','⚡','💡','🌟','⭐'],
    tagline: 'Build your brain, build your future!',
  },
  nova: {
    name: 'Nova', key: 'nova',
    bg: 'linear-gradient(160deg, #080018 0%, #2e0050 50%, #1a0040 100%)',
    card: 'rgba(255,255,255,0.07)', primary: '#a855f7', accent: '#e8b4ff',
    glow: '#a855f7', headerBg: 'rgba(40,0,80,0.7)',
    particles: ['⭐','🌟','💫','✨','🔮'],
    tagline: 'Stars are made from hard work and heart!',
  },
  zoom: {
    name: 'Zoom', key: 'zoom',
    bg: 'linear-gradient(160deg, #001a00 0%, #004d00 50%, #002200 100%)',
    card: 'rgba(255,255,255,0.07)', primary: '#22c55e', accent: '#fde68a',
    glow: '#22c55e', headerBg: 'rgba(0,60,0,0.7)',
    particles: ['💨','⭐','🌿','🟢','⚡'],
    tagline: 'Fast fingers, faster brain — let\'s go!',
  },
}

// ── Module registry ───────────────────────────────────────────────────────────
const SECTIONS = [
  {
    id: 'maths', label: 'Maths', emoji: '🔢',
    modules: [
      { id: 'timestables',  label: 'Times Tables',   emoji: '✖️',  desc: 'Master 2–12 times tables',    bg: '#E21C1C' },
      { id: 'fractions',    label: 'Fractions',      emoji: '½',   desc: 'Halves, thirds, quarters',    bg: '#8B00FF' },
      { id: 'wordproblems', label: 'Word Problems',  emoji: '🧩',  desc: 'Multi-step challenges',       bg: '#FF6B35' },
      { id: 'piggybank',    label: 'Piggy Bank',     emoji: '🐷', desc: 'Saving, budgets, smart spending', bg: '#EC4899' },
    ],
  },
  {
    id: 'english', label: 'English', emoji: '📖',
    modules: [
      { id: 'reading',   label: 'Reading',     emoji: '📖', desc: '9 graded passages + questions', bg: '#00B4FF' },
      { id: 'spelling',  label: 'Spelling',    emoji: '✏️', desc: 'Y3–6 statutory word list',     bg: '#22C55E' },
      { id: 'grammar',   label: 'Grammar',     emoji: '🔤', desc: 'Nouns, verbs & adjectives',    bg: '#FF1D8E' },
    ],
  },
  {
    id: 'explore', label: 'Explore', emoji: '🌍',
    modules: [
      { id: 'science',      label: 'Science Quest', emoji: '🔬', desc: 'Plants, forces, light & more', bg: '#00C9A7' },
      { id: 'worldmap',     label: 'Home to World', emoji: '🌍', desc: 'Maps, places & family stories', bg: '#1B5FE2' },
      { id: 'spirituality', label: 'World Faiths',  emoji: '🕉️', desc: '5 religions explored',        bg: '#F59E0B' },
    ],
  },
  {
    id: 'games', label: 'Games', emoji: '🎮',
    modules: [
      { id: 'games', label: 'Game Zone', emoji: '🎮', desc: 'Complete 2 modules to unlock!', bg: '#7C3AED' },
    ],
  },
]

// ── XP helpers ────────────────────────────────────────────────────────────────
const XP_PER_LEVEL = 100
const getLevel = (xp = 0) => Math.floor(xp / XP_PER_LEVEL) + 1
const getLevelPct = (xp = 0) => xp % XP_PER_LEVEL

// Study modules that count toward the daily games unlock (must complete 2+)
const DAILY_STUDY_MODULES = [
  'timestables','fractions','wordproblems','piggybank',
  'reading','spelling','grammar',
  'science','worldmap','spirituality',
]
const DAILY_UNLOCK_TARGET = 2

function getKS2DailyMission(progress = {}, todayKey, classroomLesson = null, fullAccess = true) {
  const allModules = SECTIONS.flatMap(section => section.modules).filter(module => module.id !== 'games')
  const path = getFoundationDailyPath(progress, 'junior', {
    premium: fullAccess,
    classroomLesson,
    date: todayKey,
  })
  const picks = path.modules
    .map(item => allModules.find(module => module.id === item.id) || item)
    .filter(module => module && (fullAccess || !PREMIUM_KS2_MODULES.has(module.id)))

  const steps = picks.slice(0, DAILY_UNLOCK_TARGET).map(module => ({
    module,
    done: progress[module.id]?.lastPlayedDate === todayKey,
  }))

  return {
    steps,
    next: steps.find(step => !step.done) || steps[steps.length - 1] || allModules[0],
    doneCount: steps.filter(step => step.done).length,
  }
}

// ── Adventure map location definitions ───────────────────────────────────────
const MAP_LOCATIONS = [
  { id: 'timestables',  name: 'Number Castle',  emoji: '🏰', color: '#E21C1C' },
  { id: 'fractions',    name: 'Crystal Cave',   emoji: '💎', color: '#8B00FF' },
  { id: 'wordproblems', name: 'Puzzle Tower',   emoji: '🧩', color: '#FF6B35' },
  { id: 'piggybank',    name: 'Money Bank',     emoji: '🐷', color: '#EC4899' },
  { id: 'reading',      name: 'Book Kingdom',   emoji: '📖', color: '#00B4FF' },
  { id: 'spelling',     name: 'Spell Academy',  emoji: '✨', color: '#22C55E' },
  { id: 'grammar',      name: 'Grammar Grove',  emoji: '🌳', color: '#FF1D8E' },
  { id: 'science',      name: 'Science Lab',    emoji: '🔬', color: '#00C9A7' },
  { id: 'worldmap',     name: 'Place Journey',  emoji: '🌍', color: '#1B5FE2' },
  { id: 'spirituality', name: 'Temple Isle',    emoji: '🕉️', color: '#F59E0B' },
  { id: 'games',        name: 'Game Arena',     emoji: '🎮', color: '#7C3AED' },
  { id: 'exercise',     name: 'Training Zone',  emoji: '🏃', color: '#22C55E' },
].map(loc => ({
  ...loc,
  treasure: loc.id === 'games' ? 20 : loc.id === 'exercise' ? 5 : 10,
}))

const getKS2Treasure = (moduleId) =>
  MAP_LOCATIONS.find(loc => loc.id === moduleId)?.treasure || 10

// ── Adventure Map component ───────────────────────────────────────────────────
function AdventureMap({ progress, todayKey, gamesUnlocked, onNavigate }) {
  const enriched = MAP_LOCATIONS.map(loc => {
    const mp = progress[loc.id] || {}
    const locked = loc.id === 'games' && !gamesUnlocked
    const playedToday =
      DAILY_STUDY_MODULES.includes(loc.id) ? mp.lastPlayedDate === todayKey
      : loc.id === 'exercise' ? progress.ks2ExerciseDate === todayKey
      : false
    return { ...loc, locked, playedToday, stars: mp.stars || 0 }
  })

  const activeIdx = enriched.findIndex(loc => !loc.locked && !loc.playedToday)

  return (
    <div className="relative px-4 py-4 flex flex-col">
      <div
        className="pointer-events-none absolute left-1/2 top-10 bottom-10 w-1 -translate-x-1/2 rounded-full opacity-70"
        style={{ background: 'repeating-linear-gradient(to bottom, rgba(255,255,255,0.46) 0 8px, transparent 8px 18px)' }}
      />
      {enriched.map((loc, idx) => {
        const isLeft = idx % 2 === 0
        const isActive = idx === activeIdx
        const sz = isActive ? 76 : 68

        return (
          <div key={loc.id} className="relative">
            <div
              className="pointer-events-none absolute top-9 h-1 rounded-full opacity-75"
              style={{
                left: isLeft ? 68 : '50%',
                right: isLeft ? '50%' : 68,
                background: `repeating-linear-gradient(to right, ${loc.color}cc 0 8px, transparent 8px 16px)`,
              }}
            />
            {/* Node row */}
            <div className="flex" style={{ justifyContent: isLeft ? 'flex-start' : 'flex-end' }}>
              <motion.button
                whileTap={{ scale: 0.88 }}
                onClick={() => !loc.locked && onNavigate(loc.id)}
                animate={isActive ? { y: [0, -5, 0] } : {}}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                className="relative z-10 flex flex-col items-center"
                style={{ minWidth: 100, opacity: loc.locked ? 0.45 : 1 }}>

                {/* Circle node */}
                <div style={{
                  width: sz, height: sz, borderRadius: isActive ? 24 : 20,
                  background: loc.locked ? 'rgba(255,255,255,0.06)' : loc.playedToday ? 'rgba(34,197,94,0.18)' : `${loc.color}22`,
                  border: `3px solid ${loc.locked ? 'rgba(255,255,255,0.12)' : loc.playedToday ? '#22C55E' : isActive ? loc.color : `${loc.color}50`}`,
                  boxShadow: isActive ? `0 0 22px ${loc.color}90, 0 4px 16px rgba(0,0,0,0.5)` : loc.playedToday ? '0 0 10px rgba(34,197,94,0.4)' : '0 2px 8px rgba(0,0,0,0.3)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: isActive ? 30 : 26, position: 'relative', transition: 'all 0.2s',
                }}>
                  {loc.locked ? '🔒' : loc.emoji}

                  {loc.playedToday && (
                    <div style={{ position: 'absolute', top: -10, right: -18, borderRadius: 12, background: '#FDE68A', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, border: '2px solid rgba(0,0,0,0.5)', color: '#78350F', fontFamily: 'Fredoka One, cursive', padding: '3px 7px', boxShadow: '0 3px 10px rgba(0,0,0,0.25)' }}>+{loc.treasure}</div>
                  )}
                  {!loc.playedToday && !loc.locked && (
                    <div style={{ position: 'absolute', top: -10, right: -18, background: '#F59E0B', borderRadius: 12, padding: '3px 7px', fontSize: 11, color: '#1F1147', fontWeight: 900, border: '2px solid rgba(255,255,255,0.45)', fontFamily: 'Fredoka One, cursive', boxShadow: '0 3px 10px rgba(0,0,0,0.25)' }}>+{loc.treasure}</div>
                  )}
                  {isActive && (
                    <motion.div animate={{ opacity: [1, 0.5, 1] }} transition={{ duration: 1, repeat: Infinity }}
                      style={{ position: 'absolute', bottom: -11, background: loc.color, borderRadius: 8, padding: '2px 8px', fontSize: 10, color: 'white', fontFamily: 'Fredoka One, cursive', fontWeight: 700, boxShadow: `0 2px 8px ${loc.color}80`, whiteSpace: 'nowrap' }}>
                      ▶ GO!
                    </motion.div>
                  )}
                </div>

                {/* Name label */}
                <p style={{ fontFamily: 'Fredoka One, cursive', color: isActive ? 'white' : 'rgba(255,255,255,0.55)', fontSize: 11, textAlign: 'center', maxWidth: 90, marginTop: isActive ? 18 : 10, lineHeight: 1.2 }}>
                  {loc.name}
                </p>
              </motion.button>
            </div>

            {idx < enriched.length - 1 && <div style={{ height: 30 }} />}
          </div>
        )
      })}
    </div>
  )
}

// ── Exercise module (fitness activity — separate from games gate) ─────────────
function ExerciseModule({ theme, onDone, onBack }) {
  const exercises = [
    { name: '20 Star Jumps', emoji: '⭐' },
    { name: '10 Push-ups',   emoji: '💪' },
    { name: '15 Squats',     emoji: '🦵' },
    { name: 'Run on spot 30s', emoji: '🏃' },
  ]
  const [checked, setChecked] = useState(Array(exercises.length).fill(false))

  const toggle = (i) => setChecked(c => { const n = [...c]; n[i] = !n[i]; return n })
  const doneCount = checked.filter(Boolean).length
  const allDone = checked.every(Boolean)

  const finish = () => {
    confetti({ particleCount: 120, spread: 140 })
    onDone()
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: theme.bg }}>
      <div className="flex items-center gap-3 px-5 pt-safe pt-4 pb-4" style={{ background: theme.headerBg }}>
        <motion.button whileTap={{ scale: 0.9 }} onClick={onBack} className="font-round text-white/60 text-sm">← Back</motion.button>
        <p className="font-bubble text-white text-lg">🏃 Daily Exercise</p>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center px-6 gap-5">
        <div className="text-center">
          <p className="font-bubble text-white text-xl mb-1">Stay Active, Stay Strong! 💪</p>
          <p className="font-round text-white/50 text-sm">Tick each one as you go</p>
        </div>
        <div className="w-full max-w-sm flex flex-col gap-3">
          {exercises.map((ex, i) => (
            <motion.button key={i} whileTap={{ scale: 0.96 }} onClick={() => toggle(i)}
              className="flex items-center gap-4 p-4 rounded-2xl"
              style={{
                background: checked[i] ? '#22C55E30' : theme.card,
                border: checked[i] ? '2px solid #22C55E' : `2px solid ${theme.primary}30`,
              }}>
              <span className="text-3xl">{ex.emoji}</span>
              <span className="font-round text-white text-base flex-1 text-left">{ex.name}</span>
              <span className="text-2xl">{checked[i] ? '✅' : '⬜'}</span>
            </motion.button>
          ))}
        </div>
        <motion.button whileTap={{ scale: 0.95 }} onClick={finish}
          disabled={doneCount === 0}
          className="w-full max-w-sm py-4 rounded-2xl font-bubble text-white text-xl"
          style={{
            background: allDone ? '#22C55E' : doneCount > 0 ? theme.primary : 'rgba(255,255,255,0.1)',
            opacity: doneCount === 0 ? 0.4 : 1,
            boxShadow: allDone ? '0 6px 20px #22C55E60' : 'none',
          }}>
          {allDone ? '🏆 All done — amazing!' : doneCount > 0 ? `✓ Done for today (${doneCount}/${exercises.length})` : 'Tick exercises above'}
        </motion.button>
      </div>
    </div>
  )
}

// ── Hero avatar selector ──────────────────────────────────────────────────────
function KS2AvatarSelector({ onSelect }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4"
      style={{ background: 'linear-gradient(160deg, #0a0a1a 0%, #1a0533 50%, #0a1a3d 100%)' }}>
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
        <div className="text-5xl mb-3">🚀</div>
        <h1 className="font-bubble text-white text-3xl" style={{ textShadow: '0 0 30px rgba(255,215,0,0.8)' }}>
          Choose your hero!
        </h1>
        <p className="font-round text-white/50 text-sm mt-2">Your learning companion awaits</p>
      </motion.div>
      <div className="grid grid-cols-2 gap-5 w-full max-w-sm">
        {Object.entries(KS2_THEMES).map(([key, theme], idx) => (
          <motion.button key={key}
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1, type: 'spring', stiffness: 260 }}
            whileTap={{ scale: 0.93 }} onClick={() => onSelect(key)}
            className="relative overflow-hidden flex flex-col items-center gap-3 p-4 rounded-3xl"
            style={{ background: theme.bg, boxShadow: `0 8px 28px ${theme.glow}40`, border: `2px solid ${theme.primary}50` }}>
            <HeroAvatar hero={key} size={90} />
            <span className="font-bubble text-white text-base">{theme.name}</span>
          </motion.button>
        ))}
      </div>
    </div>
  )
}

// ── Dashboard ─────────────────────────────────────────────────────────────────
function LegacyKS2Dashboard({ theme, profileName, progress, todayKey, gamesUnlocked, studyDoneCount, onNavigate, onSwitchProfiles, profileId, onParent, classroomLesson, fullAccess = true }) {
  const xp = progress.ks2Xp || 0
  const level = getLevel(xp)
  const levelPct = getLevelPct(xp)
  const dailyMission = getKS2DailyMission(progress, todayKey, classroomLesson, fullAccess)

  return (
    <div className="min-h-screen pb-32 overflow-y-auto" style={{ background: theme.bg }}>
      {/* Floating particles */}
      {theme.particles.map((p, i) => (
        <motion.span key={i} className="fixed pointer-events-none select-none text-lg"
          style={{ left: `${(i * 19 + 7) % 88}%`, bottom: '-5%', opacity: 0.18 }}
          animate={{ y: [0, -(window.innerHeight + 50)], opacity: [0.18, 0.4, 0] }}
          transition={{ duration: 7 + i * 1.2, repeat: Infinity, delay: i * 1.1 }}>
          {p}
        </motion.span>
      ))}

      {/* HUD header */}
      <div className="pt-safe px-4 pt-4 pb-4 flex items-center gap-3"
        style={{ background: theme.headerBg, backdropFilter: 'blur(12px)' }}>
        <div className="flex-shrink-0">
          <HeroAvatar hero={theme.key} size={48} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-bubble text-white text-base truncate">{profileName}</p>
          <div className="flex items-center gap-2 mt-1">
            <span className="font-round text-white/50 text-xs">Lv.{level}</span>
            <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
              <motion.div className="h-full rounded-full" initial={{ width: 0 }}
                animate={{ width: `${levelPct}%` }} style={{ background: theme.accent }} />
            </div>
            <span className="font-round text-white/30 text-xs">{levelPct}/100 XP</span>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <motion.button whileTap={{ scale: 0.9 }} onClick={onSwitchProfiles}
            className="rounded-full px-4 py-2.5 font-bubble text-xs text-[#2b1458] shadow-lg ring-2 ring-white/70"
            style={{ background: 'linear-gradient(135deg, #FFE45E, #FFB347, #FF5E7E)' }}>
            ↩ Switch
          </motion.button>
          {onParent && (
            <motion.button whileTap={{ scale: 0.9 }} onClick={onParent}
              className="rounded-full px-3 py-2.5 font-round text-xs text-white/50 border border-white/20 bg-white/10">
              🔒
            </motion.button>
          )}
        </div>
      </div>

      {/* Daily mission */}
      <div className="mx-4 mt-4 rounded-[28px] p-4"
        style={{ background: `linear-gradient(135deg, ${theme.primary}55, ${theme.accent}30)`, border: `1px solid ${theme.accent}55`, boxShadow: `0 14px 34px ${theme.primary}24` }}>
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="font-round text-white/55 text-xs font-black uppercase tracking-[0.18em]">Power Mission</p>
            <p className="font-bubble text-white text-2xl leading-tight mt-1">{profileName}, start here</p>
            <p className="font-round text-white/65 text-sm font-bold mt-1">Finish 2 study stops to open today&apos;s Game Zone.</p>
          </div>
          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={() => dailyMission.next?.module && onNavigate(dailyMission.next.module.id)}
            className="shrink-0 rounded-[24px] bg-white px-4 py-3 text-left shadow-xl"
          >
            <span className="block text-4xl">{dailyMission.next?.module?.emoji || '▶'}</span>
            <span className="font-bubble block text-sm leading-tight" style={{ color: theme.primary }}>
              {dailyMission.next?.module?.label || 'Begin'}
            </span>
          </motion.button>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {dailyMission.steps.map((step, idx) => (
            <motion.button
              key={step.module.id}
              whileTap={{ scale: 0.94 }}
              onClick={() => onNavigate(step.module.id)}
              className="min-h-[96px] rounded-[22px] p-3 text-left"
              style={{ background: step.done ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.12)', border: step.done ? '2px solid #22C55E' : '1px solid rgba(255,255,255,0.18)' }}
            >
              <div className="flex items-center justify-between">
                <span className="text-3xl">{step.done ? '✅' : step.module.emoji}</span>
                <span className="font-round text-white/50 text-xs">{idx + 1}</span>
              </div>
              <p className="font-bubble mt-2 text-sm leading-tight" style={{ color: step.done ? theme.primary : 'white' }}>{step.module.label}</p>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Daily progress banner */}
      <div className="mx-4 mt-4">
        {!gamesUnlocked ? (
          <div className="flex items-center gap-3 px-4 py-3 rounded-2xl"
            style={{ background: '#7C3AED20', border: '1px dashed #7C3AED60' }}>
            <span className="text-xl">🎮</span>
            <div className="flex-1">
              <p className="font-round text-white/80 text-sm font-bold">
                Complete {DAILY_UNLOCK_TARGET} modules to unlock Games
              </p>
              <div className="flex items-center gap-2 mt-1.5">
                <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
                  <motion.div className="h-full rounded-full"
                    animate={{ width: `${(studyDoneCount / DAILY_UNLOCK_TARGET) * 100}%` }}
                    style={{ background: '#7C3AED' }} />
                </div>
                <span className="font-round text-white/50 text-xs">{studyDoneCount}/{DAILY_UNLOCK_TARGET}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 px-4 py-2 rounded-2xl"
            style={{ background: '#22C55E20', border: '1px solid #22C55E40' }}>
            <span>🎮</span>
            <p className="font-round text-green-400 text-sm font-bold">Game Zone unlocked — great work! 🏆</p>
          </div>
        )}
      </div>


      {/* Adventure Map */}
      <div className="mt-4 mx-4 rounded-[28px] overflow-hidden"
        style={{ background: `linear-gradient(160deg, rgba(0,0,0,0.45) 0%, ${theme.primary}18 50%, rgba(0,0,0,0.45) 100%)`, border: `1px solid ${theme.primary}30`, boxShadow: `0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 ${theme.primary}20` }}>
        <div className="px-4 pt-4 pb-1 flex items-center gap-2">
          <span className="text-lg">🗺️</span>
          <p className="font-bubble text-white/70 text-xs uppercase tracking-widest">Your Adventure</p>
          <div className="flex-1 h-px ml-2" style={{ background: `linear-gradient(to right, ${theme.primary}50, transparent)` }} />
        </div>
        <AdventureMap
          progress={progress}
          todayKey={todayKey}
          gamesUnlocked={gamesUnlocked}
          onNavigate={onNavigate}
        />
      </div>

      {/* ── PARENT ZONE CTA ───────────────────────────────────────────────────── */}
      {onParent && (
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          whileTap={{ scale: 0.95 }}
          onClick={onParent}
          className="mx-auto mt-6 flex w-[calc(100%-2rem)] max-w-6xl items-center gap-4 rounded-[24px] p-4"
          style={{
            background: `linear-gradient(135deg, ${theme.primary}18, ${theme.accent}18)`,
            border: `1.5px solid ${theme.primary}30`,
          }}
        >
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0"
            style={{ background: `${theme.primary}20` }}>
            👨‍👩‍👧
          </div>
          <div className="flex-1 text-left">
            <p className="font-bubble text-base leading-none" style={{ color: theme.text }}>Parent Zone</p>
            <p className="font-round text-xs mt-0.5 opacity-60" style={{ color: theme.text }}>
              Progress reports · Daily goals · Settings
            </p>
          </div>
          <span className="font-bold text-xl opacity-40" style={{ color: theme.text }}>›</span>
        </motion.button>
      )}

      <JarvisOrb
        assistantOverride={{
          name: 'Yaagvi',
          title: 'Power coach',
          sample: 'Pick the next mission and I will keep you moving.',
          image: '/bumi/avatar-v1.webp',
          imagePosition: 'center',
          emoji: '⭐',
        }}
        themeOverride={{
          ...theme,
          text: '#FFFFFF',
          secondary: theme.accent,
        }}
        profileName={profileName}
        progress={progress}
        prompts={[
          `Hi ${profileName || 'there'}. Bumi is ready. Your next mission is ${dailyMission.next?.module?.label || 'ready'}.`,
          `Complete ${DAILY_UNLOCK_TARGET} study missions to open the Game Zone. You have ${studyDoneCount} done today.`,
          gamesUnlocked
            ? 'Game Zone is unlocked. Choose a reward game or keep building XP.'
            : 'Stay focused on the power mission first. Games unlock after your study stops.',
          theme.tagline,
        ]}
        profileId={profileId}
        tourId="junior-v1"
        tourVideo="/tours/yaagvi-tour-7-9.mp4"
        tourSteps={[
          {
            title: 'This is your mission map',
            body: 'You can practise times tables, fractions, reading, spelling, grammar, science, world knowledge, and values.',
            tip: 'For ages 7 to 9, the map keeps learning organised.',
          },
          {
            title: 'Study unlocks games',
            body: `Finish ${DAILY_UNLOCK_TARGET} study missions today and the Game Arena opens as your reward.`,
            tip: 'Games feel better after real progress.',
          },
          {
            title: 'Pick stronger skills',
            body: 'Each mission is made to build confidence, speed, and thinking, not just memorising answers.',
            tip: 'A short focused mission beats random clicking.',
          },
          {
            title: 'Ask Yaagvi anytime',
            body: 'Tap me when you need a plan. I will suggest the next mission or remind you how to unlock games.',
            tip: 'On Apple devices, tap me once to start sound.',
          },
        ]}
      />
    </div>
  )
}

// ── Main app ──────────────────────────────────────────────────────────────────
const KS2_MAP_POSITIONS = [['12%','39%'],['31%','35%'],['50%','39%'],['70%','34%'],['88%','40%'],['20%','64%'],['39%','68%'],['59%','63%'],['79%','67%'],['10%','82%'],['50%','84%'],['90%','82%']]

export function KS2Dashboard({ profileName, progress, todayKey, gamesUnlocked, studyDoneCount, onNavigate, onSwitchProfiles, onParent, classroomLesson, fullAccess=true, onUpdateProgress }) {
  const xp=progress.ks2Xp||0, level=getLevel(xp), levelPct=getLevelPct(xp), mission=getKS2DailyMission(progress,todayKey,classroomLesson,fullAccess)
  const next=mission.next?.module||mission.steps[0]?.module, nextLoc=MAP_LOCATIONS.find(l=>l.id===next?.id)||MAP_LOCATIONS[0]
  const [rewardTreasure,setRewardTreasure]=useState(null),[showShelf,setShowShelf]=useState(false),[showAtlas,setShowAtlas]=useState(false)
  const [showAvatarWorkshop,setShowAvatarWorkshop]=useState(false)
  const [exploreTab,setExploreTab]=useState('daily')
  const treasureCollection=progress.treasureCollection||{items:[],claims:{}},claimKey=`junior:${todayKey}`,treasureClaimed=Boolean(treasureCollection.claims?.[claimKey])
  const claimTreasure=()=>{if(treasureClaimed||mission.doneCount<2)return;const reward=claimTreasureReward(treasureCollection,{claimKey,source:'junior-mission'});if(!reward.claimed||!reward.item)return;onUpdateProgress?.({treasureCollection:reward.collection,wonderWorld:grantWonderSeed(progress.wonderWorld,`daily:${claimKey}`,'junior-mission')});setRewardTreasure(reward)}
  const equipTreasure=item=>onUpdateProgress?.({treasureCollection:equipTreasureReward(treasureCollection,item)})
  const updateTreasureCollection=nextCollection=>onUpdateProgress?.({treasureCollection:nextCollection})
  return <div className="min-h-screen bg-[#f4e5c7] pb-16 text-[#28150d]">
    <HighFiveDelivery progress={progress} profileName={profileName} ageGroup="junior" onUpdateProgress={onUpdateProgress}/>
    <header className="pt-safe border-b border-[#5d321d]/20 bg-[#2a1837] px-3 pb-3 text-white shadow-lg sm:px-4"><div className="mx-auto flex max-w-7xl items-center gap-2 sm:gap-3"><div className="min-w-0 flex-1"><p className="truncate font-round text-[9px] font-black uppercase text-[#f4ba62] sm:text-[11px] sm:tracking-[.2em]">Yaagvi expedition atlas</p><h1 className="truncate font-bubble text-lg sm:text-2xl">Agent {profileName}</h1><div className="mt-1 hidden items-center gap-2 sm:flex"><span className="font-round text-xs text-white/65">Level {level}</span><div className="h-1.5 max-w-md flex-1 overflow-hidden rounded-full bg-white/15"><div className="h-full bg-[#f4ba45]" style={{width:`${levelPct}%`}}/></div><span className="font-round text-xs text-white/55">{xp} XP</span></div></div><div className="hidden rounded-xl border border-[#f4ba62]/30 bg-white/10 px-2 py-2 text-center sm:block sm:px-3"><p className="text-lg">🎁</p><p className="font-bubble text-sm">{treasureCollection.items?.length||0}</p></div><AvatarWorkshopButton progress={progress} compact onClick={()=>setShowAvatarWorkshop(true)}/>{onParent&&<button type="button" onClick={onParent} aria-label="Open Parent Zone" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/20 bg-white/10 font-round text-xs font-black text-white sm:flex sm:w-auto sm:px-3">🔒 <span className="hidden sm:inline">Parents</span></button>}{onSwitchProfiles&&<button type="button" onClick={onSwitchProfiles} aria-label={`Switch from ${profileName} to another child`} className="min-h-10 shrink-0 rounded-xl bg-[#f4ba62] px-2 font-bubble text-xs text-[#28150d] sm:px-3 sm:text-sm">⇄ <span className="hidden min-[390px]:inline">Switch</span></button>}</div></header>
    <BloomAdventureHome ageGroup="junior" profileName={profileName} progress={progress} dailyNext={next} dailySteps={mission.steps} dailyDone={mission.doneCount} dailyRequired={2} dailyClaimed={treasureClaimed} treasureCount={treasureCollection.items?.length||0} libraryOpen={showAtlas} onNavigate={onNavigate} onUpdateProgress={onUpdateProgress} onClaimTreasure={claimTreasure} onToggleLibrary={()=>setShowAtlas(value=>!value)} onOpenWorld={()=>onNavigate('wonderworld')} onOpenWonder={()=>onNavigate('wonderwhy','foundation-adventure')} onOpenTreasureRoom={()=>setShowShelf(true)}/>
    {showAtlas&&<div className="mx-auto mt-4 grid max-w-7xl grid-cols-2 gap-2 px-4 sm:flex sm:overflow-x-auto">{[{id:'daily',label:"📍 Today's path"},{id:'story',label:'📖 Story adventure'},{id:'endless',label:'🧭 Endless mode'},{id:'map',label:'🗺️ Full map'}].map(t=><button key={t.id} onClick={()=>setExploreTab(t.id)} className="min-h-10 rounded-lg px-2 py-2 font-round text-[10px] font-black uppercase transition-colors sm:shrink-0 sm:rounded-full sm:px-4 sm:text-xs sm:tracking-wide" style={exploreTab===t.id?{background:'#8f321e',color:'#fff'}:{background:'#fff',color:'#8f321e',border:'1.5px solid #8f321e40'}}>{t.label}</button>)}</div>}
    {showAtlas&&exploreTab==='daily'&&<OneDailyJourney ageGroup="junior" profileName={profileName} steps={mission.steps} doneCount={mission.doneCount} required={2} claimed={treasureClaimed} treasureCount={treasureCollection.items?.length||0} streak={progress.loginStreak||0} onPlayNext={()=>next&&onNavigate(next.id)} onClaimTreasure={claimTreasure} onOpenTreasureRoom={()=>setShowShelf(true)} onOpenWorld={()=>onNavigate('wonderworld')} exploreOpen={showAtlas} onToggleExplore={()=>setShowAtlas(value=>!value)}/>}
    {showAtlas&&exploreTab==='story'&&<LivingAdventure ageGroup="junior" profileName={profileName} progress={progress} onNavigate={onNavigate} onUpdateProgress={onUpdateProgress} onOpenWonderWorld={()=>onNavigate('wonderworld')}/>}
    {showAtlas&&exploreTab==='endless'&&<NeverFinishedAdventure ageGroup="junior" progress={progress} active={treasureClaimed} onNavigate={onNavigate} onUpdateProgress={onUpdateProgress}/>}
    {showAtlas&&exploreTab==='map'&&<section className="mx-auto mt-5 max-w-7xl px-3 sm:px-5"><div className="relative min-h-[760px] overflow-hidden rounded-[30px] border-4 border-[#70401f] bg-cover bg-center shadow-2xl" style={{backgroundImage:'linear-gradient(rgba(35,20,13,.08),rgba(35,20,13,.18)),url(/treasure-map-bg.png)'}}>
      <div data-testid="junior-map-briefing" className="absolute left-3 right-3 top-3 z-20 flex flex-col gap-2 rounded-xl border border-[#6e3b20]/20 bg-[#fff4dc]/95 p-3 shadow-xl backdrop-blur-sm sm:left-7 sm:right-auto sm:top-5 sm:w-[520px] sm:gap-3 sm:rounded-[22px] sm:p-5"><p className="font-round text-[10px] font-black uppercase tracking-[.14em] text-[#a33e18] sm:text-xs sm:tracking-[.18em]">Current mission · {mission.doneCount}/3 stops</p><div className="flex items-center gap-2 sm:gap-3"><span className="text-3xl sm:text-5xl">{nextLoc.emoji}</span><div className="min-w-0"><h2 className="truncate font-bubble text-xl sm:text-3xl">Proceed to {nextLoc.name}</h2><p className="hidden font-round text-sm font-bold text-[#765039] sm:block">Complete the challenge, earn XP, and recover +{nextLoc.treasure} treasure.</p><p className="mt-1 hidden font-round text-xs font-black text-[#9c321d] sm:block">Gold ring marks your recommended route.</p></div></div><motion.button whileTap={{scale:.97}} onClick={()=>next&&onNavigate(next.id)} className="min-h-11 rounded-lg bg-gradient-to-r from-[#9c321d] to-[#5d285f] font-bubble text-base text-white shadow-lg sm:min-h-12 sm:rounded-xl sm:text-lg">START MISSION →</motion.button></div>
      {MAP_LOCATIONS.map((loc,idx)=>{if(loc.id==='spirituality'&&!isFaithContentAvailable(progress))return null;const [left,top]=KS2_MAP_POSITIONS[idx],locked=loc.id==='games'&&!gamesUnlocked,done=progress[loc.id]?.lastPlayedDate===todayKey,active=loc.id===next?.id;return <motion.button key={loc.id} disabled={locked} onClick={()=>!locked&&onNavigate(loc.id)} whileTap={{scale:.92}} aria-label={`${loc.name}${active?', recommended mission':''}`} className="absolute z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center" style={{left,top,opacity:locked ? .55 : 1}} initial={{opacity:0,scale:.7}} animate={{opacity:locked ? .55 : 1,scale:1}} transition={{delay:idx*.04}}><motion.div className={`grid h-12 w-12 place-items-center rounded-xl border-2 text-2xl shadow-lg sm:h-20 sm:w-20 sm:rounded-2xl sm:text-4xl ${done?'border-[#32865a] bg-[#e9ffda]':active?'border-white bg-[#8f321e] ring-4 ring-[#f4ba45]':'border-[#7b4b2c]/25 bg-[#fff5df]'}`} animate={active?{y:[0,-5,0]}:{}} transition={{duration:1.7,repeat:Infinity}}>{locked?'🔒':done?'✓':loc.emoji}</motion.div><span className={`${active?'block':'hidden sm:block'} mt-1 max-w-[100px] rounded-md bg-[#2b1724]/90 px-2 py-1 text-center font-round text-[10px] font-black text-white shadow sm:max-w-[110px] sm:text-[11px]`}>{loc.name}</span><span className={`${active?'block':'hidden sm:block'} font-round text-[10px] font-black text-[#6d341b]`}>+{loc.treasure}</span></motion.button>})}
    </div></section>}<div className="mx-auto mt-4 flex max-w-7xl justify-end px-4">{onParent&&<button onClick={onParent} className="rounded-full bg-white/70 px-4 py-2 font-round text-xs font-bold">🔒 Grown-ups</button>}</div><AnimatePresence>{rewardTreasure&&<TreasureChestReward item={rewardTreasure.item} duplicate={rewardTreasure.duplicate} weekly={rewardTreasure.weekly} ageGroup="junior" onClose={()=>setRewardTreasure(null)}/>} {showShelf&&<TreasureShelf collection={treasureCollection} profileName={profileName} ageGroup="junior" onEquip={equipTreasure} onCollectionChange={updateTreasureCollection} onClose={()=>setShowShelf(false)}/>} {showAvatarWorkshop&&<AvatarWorkshop progress={progress} profileName={profileName} ageGroup="junior" onUpdateProgress={onUpdateProgress} onClose={()=>setShowAvatarWorkshop(false)}/>}</AnimatePresence>
  </div>
}

export default function KS2App({ profileId, profileName, profileAgeGroup, onSwitchProfiles, parentPin, verifyParentPin, onUpdateProfile, onLogout, guardianEmail, onUpdateGuardian, classroomMode, guardianId }) {
  const { progress, update, ready: progressReady, logSession, resetProgress, addSticker } = useProgress(profileId)
  const todayKey = useMemo(() => formatLocalDate(), [])
  const classroomLesson = useMemo(() =>
    classroomMode && guardianId ? getClassroomLesson(guardianId) : null
  , [classroomMode, guardianId])
  const moodLog = progress.moodLog || []
  const moodLoggedToday = moodLog.some(entry => entry.date === todayKey)
  const [returnTarget] = useState(() => getReturnDeepLinkTarget('junior', window.location.search, profileId))
  useEffect(() => { if (returnTarget) consumeReturnDeepLinkTarget('junior', profileId) }, [returnTarget, profileId])
  const [screen, setScreen] = useState(returnTarget || 'home')
  const faithAvailable = progressReady && isFaithContentAvailable(progress)
  const { activityTapped, activityStarted } = useFirstSessionFunnel({ profileId, ageGroup: 'junior', progress, ready: progressReady, update, homeVisible: screen === 'home', classroomMode })
  const [lockedModule, setLockedModule] = useState(null)
  const [moduleArrival, setModuleArrival] = useState(returnTarget || null)
  const [showCountryLibrary, setShowCountryLibrary] = useState(false)
  const [rewardInfo, setRewardInfo] = useState(null)
  const { premium } = usePremium()
  // Beta: PREMIUM_GATING_ENABLED=false means everyone has full access
  const hasAllAccess = !PREMIUM_GATING_ENABLED || classroomMode || premium
  useEffect(() => {
    if (!classroomMode) {
      const retention = trackRetentionOpen({ profileId, ageGroup: 'junior' })
      if (retention?.isNewDay) {
        update(p => ({
          ...p,
          retentionTelemetry: recordRetentionOpen(p.retentionTelemetry, {
            date: retention.today,
            source: retention.returnSource,
            at: Date.now(),
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
          }),
        }))
      }
    }
  }, [classroomMode, profileId])
  useEffect(() => {
    if (!progressReady) return
    if (returnTarget && (returnTarget !== 'spirituality' || faithAvailable)) {
      update(p => ({ ...p, childInterest: recordInterestStart(p.childInterest, returnTarget, { source: 'notification' }) }))
    }
  // run once for the consumed return target
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progressReady])
  const gatedNavigate = useCallback((to, interestSource = 'choice') => {
    if (to === 'spirituality' && !faithAvailable) { setModuleArrival(null); setScreen('library'); return }
    if (to === 'market' || to==='bumi-missions' || isBumiMission(to) || SECTIONS.some(section => section.modules.some(module => module.id === to))) activityTapped(to)
    if (!hasAllAccess && PREMIUM_KS2_MODULES.has(to)) { setLockedModule(to); return }
    stopAllSpeech('navigation')
    if (DAILY_STUDY_MODULES.includes(to) || ['piggybank','games','exercise'].includes(to)) {
      update(p => ({ ...p, childInterest: recordInterestStart(p.childInterest, to, { source: interestSource }) }))
    }
    setScreen(to)
    let skipArrival = false
    try { skipArrival = sessionStorage.getItem('bloom_living_launch') === to; if (skipArrival) sessionStorage.removeItem('bloom_living_launch') } catch {}
    if (!skipArrival && !['first-mission', 'starter-path', 'library'].includes(interestSource) && ['timestables','fractions','reading','spelling','wordproblems','piggybank','grammar','science','worldmap','spirituality','games','exercise'].includes(to)) setModuleArrival(to)
  }, [hasAllAccess, faithAvailable, update, activityTapped])
  // Per-session idempotency guard: moduleId:date → only one completion per module per day

  // Auto-assign default hero on first visit so child skips the hero picker
  useEffect(() => {
    if (!progress.ks2Avatar) {
      update(p => ({ ...p, ks2Avatar: 'axel' }))
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Weekly digest
  useEffect(() => {
    if (progressReady) void sendAutoDigest({ profileId, progress, profileName, parentEmail: guardianEmail, ageGroup: 'junior' })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileId, guardianEmail, progressReady])

  const theme = KS2_THEMES[progress.ks2Avatar] || KS2_THEMES.axel

  // Count how many distinct study modules the child has completed today
  const studyDoneCount = useMemo(() =>
    DAILY_STUDY_MODULES.filter(id => progress[id]?.lastPlayedDate === todayKey).length
  , [progress, todayKey])

  const gamesUnlocked = studyDoneCount >= DAILY_UNLOCK_TARGET

  const handleAvatarSelect = useCallback((key) => {
    update(p => ({ ...p, ks2Avatar: key }))
    setScreen(moodLoggedToday ? 'home' : 'mood')
  }, [update, moodLoggedToday])

  const handleMoodComplete = useCallback((mood) => {
    update(p => {
      const existing = p.moodLog || []
      const next = [...existing.filter(e => e.date !== todayKey), { date: todayKey, mood: mood.key, emoji: mood.emoji, at: Date.now() }]
      return { ...p, moodLog: next.slice(-60) }
    })
    setScreen('home')
  }, [update, todayKey])

  const handleModuleDone = useCallback((moduleId, rawCorrect, rawTotal, evidence = {}) => {
    const { suppressCompletionModal = false } = evidence
    trackActivityComplete(moduleId, 'junior', profileId)

    const total = Math.max(1, Number.isFinite(Number(rawTotal)) ? Number(rawTotal) : 1)
    const correct = Math.min(total, Math.max(0, Number.isFinite(Number(rawCorrect)) ? Number(rawCorrect) : 0))
    const xpEarned = Math.round((correct / total) * 30)
    const accuracy = Math.round((correct / total) * 100)
    const treasure = getKS2Treasure(moduleId)
    const pct = correct / total
    const stars = pct >= 0.9 ? 3 : pct >= 0.6 ? 2 : 1
    const coinAwarded = correct > 0 && canEarnBloomCoin(progress.avatarWorkshop, moduleId, todayKey)
    const firstMission = !hasCompletedFirstMission(progress)

    if (coinAwarded) trackEvent('bloom_coin_earned', { module: moduleId, age_group: 'junior' })

    update(p => {
      const firstToday = p[moduleId]?.lastPlayedDate !== todayKey
      const questionSignatures = (evidence.questions || []).map(question => questionSignature(moduleId, question))
      const adaptive = recordAdaptiveSession(p, moduleId, {
        total,
        correct,
        struggles: evidence.struggles || [],
        questionSignatures,
      })
      const nextProgress = {
        ...adaptive,
        retentionTelemetry: firstMission
          ? recordActivationTelemetry(p.retentionTelemetry, {
              type: 'activation_first_mission_completed',
              date: todayKey,
              module: moduleId,
              at: Date.now(),
              timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
            })
          : p.retentionTelemetry,
        childInterest: recordInterestComplete(p.childInterest, moduleId, { score: correct }),
        totalStars: (p.totalStars || 0) + correct,
        ks2Xp: (p.ks2Xp || 0) + xpEarned,
        ks2TreasurePoints: (p.ks2TreasurePoints || 0) + (firstToday ? treasure : 0),
        [moduleId]: {
          ...adaptive[moduleId],
          stars: Math.max(p[moduleId]?.stars || 0, stars),
          played: (p[moduleId]?.played || 0) + 1,
          lastAccuracy: accuracy,
          lastPlayedDate: todayKey,
        },
      }
      return correct > 0
        ? awardBloomCoin(nextProgress, moduleId, todayKey).progress
        : nextProgress
    })
    logSession({
      module: moduleId,
      stars: correct,
      total,
      correct,
      accuracy,
      date: Date.now(),
      ...(evidence.foundationStrands ? { foundationStrands: evidence.foundationStrands } : {}),
      ...(evidence.foundationArcs ? { foundationArcs: evidence.foundationArcs } : {}),
      ...(evidence.foundationLessonId ? { foundationLessonId: evidence.foundationLessonId } : {}),
    })
    if (firstMission) trackEvent('activation_first_mission_completed', { age_group: 'junior', module: moduleId })
    confetti({ particleCount: 120, spread: 130, origin: { x: 0.5, y: 0.3 } })
    const eventId=`learning:${profileId || 'local'}:${moduleId}:${Date.now()}`
    window.dispatchEvent(new CustomEvent('yaagvi:celebrate',{detail:{module:moduleId,stars,eventId}}))
    if (!suppressCompletionModal) {
      const reward = `${xpEarned} XP earned${treasure>0?` · ${treasure} expedition treasure`:''}.${coinAwarded?' +1 Bloom Coin for your Avatar Workshop!':''}`
      window.dispatchEvent(new CustomEvent('bloom:game-complete',{detail:{
        module:moduleId,
        stars: correct,
        total,
        correct,
        eventId,
        reward,
        firstMission,
        starterPath: classroomMode ? null : getChildJourneyCompletion(progress, 'junior', moduleId),
      }}))
    }
  }, [update, logSession, todayKey, profileId, progress, classroomMode])

  const handleGameDone = useCallback(({ game, points, maxPoints }) => {
    const result = buildGameResult(game, points, maxPoints)
    trackActivityComplete('games', 'junior', profileId)
    update(p => {
      const next = {
        ...p,
        childInterest: recordInterestComplete(p.childInterest, 'games', { score: result.points }),
        totalStars: (p.totalStars || 0) + result.stars,
        ks2Xp: (p.ks2Xp || 0) + result.xp,
        ks2TreasurePoints: (p.ks2TreasurePoints || 0) + (p.games?.lastPlayedDate === todayKey ? 0 : getKS2Treasure('games')),
        games: { ...p.games, played: (p.games?.played || 0) + 1, stars: Math.max(p.games?.stars || 0, result.stars),
          lastPlayedDate: todayKey, lastAccuracy: null, lastGame: result.game, gamePoints: result.points, gameMaxPoints: result.maxPoints },
      }
      return result.points > 0 ? awardBloomCoin(next, 'games', todayKey).progress : next
    })
    logSession({ module: 'games', game: result.game, gamePoints: result.points, gameMaxPoints: result.maxPoints, stars: result.stars, date: Date.now() })
    confetti({ particleCount: 100, spread: 130 })
    window.dispatchEvent(new CustomEvent('yaagvi:celebrate', { detail: { module: 'games', stars: result.stars, eventId: `game:${profileId || 'local'}:${Date.now()}` } }))
  }, [update, logSession, todayKey, profileId])

  const handleExerciseDone = useCallback(() => {
    const coinAwarded = canEarnBloomCoin(progress.avatarWorkshop, 'exercise', todayKey)
    const firstMission = !hasCompletedFirstMission(progress)
    if (coinAwarded) trackEvent('bloom_coin_earned', { module: 'exercise', age_group: 'junior' })
    update(p => {
      const nextProgress = {
        ...p,
        childInterest: recordInterestComplete(p.childInterest, 'exercise', { score: 3 }),
        ks2ExerciseDate: todayKey,
        ks2TreasurePoints: (p.ks2TreasurePoints || 0) + (p.ks2ExerciseDate === todayKey ? 0 : getKS2Treasure('exercise')),
      }
      return awardBloomCoin(nextProgress, 'exercise', todayKey).progress
    })
    const eventId=`learning:${profileId || 'local'}:exercise:${Date.now()}`
    window.dispatchEvent(new CustomEvent('yaagvi:celebrate',{detail:{module:'exercise',stars:3,eventId}}))
    const reward = `Your focus energy is recharged.${coinAwarded?' +1 Bloom Coin for your Avatar Workshop!':''}`
    window.dispatchEvent(new CustomEvent('bloom:game-complete',{detail:{module:'exercise',stars:3,eventId,reward,firstMission}}))
  }, [update, todayKey, profileId, progress])

  if(!progressReady&&(SECTIONS.some(section=>section.modules.some(module=>module.id===screen))||screen==='bumi-missions'||isBumiMission(screen)))return <main className="grid min-h-screen place-content-center gap-5 bg-[#eef3e6] p-6 text-center"><p role="status">Bumi is finding your saved place...</p><button className="min-h-12 rounded-xl bg-white px-6 font-bold" onClick={()=>gatedNavigate('home')}>Home</button></main>
  if (!classroomMode && screen === 'market') {
    return <VoiceContext.Provider value="en-GB-SoniaNeural"><ActivityReady moduleId="market" onReady={activityStarted}><MarketMission progress={progress} update={update} onNext={id => gatedNavigate(id, 'library')} onExplore={() => gatedNavigate('library')} onBack={() => gatedNavigate('home')} /></ActivityReady></VoiceContext.Provider>
  }
  if (screen==='bumi-missions'||isBumiMission(screen))return <VoiceContext.Provider value="en-GB-SoniaNeural"><React.Suspense fallback={<p role="status">Getting Bumi’s adventure ready...</p>}><ActivityReady moduleId={screen} onReady={activityStarted}><BumiMission key={screen} id={screen} ageGroup="junior" progress={progress} update={update} onBack={()=>gatedNavigate('home')} onLaunch={id=>gatedNavigate(id,'library')}/></ActivityReady></React.Suspense></VoiceContext.Provider>
  if (screen === 'spirituality' && !progressReady) return <p role="status">Loading your saved choices...</p>
  if ((!classroomMode && screen === 'library') || (screen === 'spirituality' && !faithAvailable)) return <VoiceContext.Provider value="en-GB-SoniaNeural"><ActivityLibrary ageGroup="junior" progress={progress}
    onLaunch={id => gatedNavigate(id, 'library')} onHome={() => gatedNavigate('home')} onGuided={() => gatedNavigate('journey')}
    onParents={parentPin || verifyParentPin ? () => gatedNavigate('parent') : undefined} />
    <PremiumLockModal show={Boolean(lockedModule)} moduleLabel={SECTIONS.flatMap(s => s.modules).find(m => m.id === lockedModule)?.label} theme={theme}
      onClose={() => setLockedModule(null)} onParentZone={parentPin || verifyParentPin ? () => { setLockedModule(null); setScreen('parent') } : undefined} />
  </VoiceContext.Provider>
  if (!classroomMode && screen === 'home') {
    return <MarketHome progress={progress} profileName={profileName}
      onPlay={() => { if (progress.marketMission?.state?.phase === 'complete') update(p => applyMarketAction(p, {type:'REPLAY'})); gatedNavigate('market') }}
      onLaunch={id => gatedNavigate(id, 'library')} onExplore={() => gatedNavigate('library')} onParents={parentPin || verifyParentPin ? () => gatedNavigate('parent') : undefined} onSwitchProfiles={onSwitchProfiles} />
  }

  if (screen === 'avatar') return <ScreenEnter key={screen}><KS2AvatarSelector onSelect={handleAvatarSelect} /></ScreenEnter>
  if (screen === 'mood') return <ScreenEnter key={screen}><MoodCheckIn avatar={progress.ks2Avatar} profileName={profileName} themeOverride={theme} onComplete={handleMoodComplete} onSkip={() => handleMoodComplete({ key: 'skipped', emoji: '⏭️' })} /></ScreenEnter>

  if (screen === 'parent') {
    return (
      <ScreenEnter key={screen}>
        <ParentZone
          progressReady={progressReady}
          avatar={progress.ks2Avatar || 'rumi'}
          progress={progress}
          profileId={profileId}
          profileName={profileName}
          profileAgeGroup={profileAgeGroup}
          parentPin={parentPin}
          verifyParentPin={verifyParentPin}
          onBack={() => setScreen('home')}
          onSetChallenge={() => {}}
          onAddSticker={addSticker}
          onReset={resetProgress}
          onSwitchProfiles={onSwitchProfiles}
          onUpdateProgress={(patch) => update(p => ({ ...p, ...patch }))}
          onUpdateProfile={onUpdateProfile}
          onLogout={onLogout}
          guardianEmail={guardianEmail}
          onUpdateGuardian={onUpdateGuardian}
          classroomMode={classroomMode}
        />
      </ScreenEnter>
    )
  }

  if (screen === 'wonderworld') {
    return <ScreenEnter key={screen}><WonderWorld ageGroup="junior" progress={progress} profileName={profileName} onUpdateProgress={(patch)=>update(p=>({...p,...(typeof patch==='function'?patch(p):patch)}))} onBack={()=>setScreen('home')}/></ScreenEnter>
  }

  if (screen === 'wonderwhy') {
    return (
      <ScreenEnter key={screen}>
        <VoiceContext.Provider value="en-GB-SoniaNeural">
          <WonderWhy
            ageGroup="junior"
            profileName={profileName}
            progress={progress}
            onUpdateProgress={(patch)=>update(p=>({...p,...(typeof patch==='function'?patch(p):patch)}))}
            onAddStars={(module, stars, sessionData)=>handleModuleDone(module, stars, stars, { ...sessionData, suppressCompletionModal: true })}
            onBack={()=>setScreen('home')}
          />
        </VoiceContext.Provider>
      </ScreenEnter>
    )
  }

  const goHome = () => {
    update(p => ({ ...p, childInterest: recordInterestExit(p.childInterest, screen) }))
    setShowCountryLibrary(false)
    setScreen('home')
  }
  const props = { theme, onBack: goHome, progress, update }

  const p = (id) => progress[id]?.played || 0

  const moduleMap = {
    timestables:  <TimesTablesModule  {...props} played={p('timestables')} onDone={(s, t, e) => handleModuleDone('timestables', s, t, e)} />,
    fractions:    <FractionsModule    {...props} played={p('fractions')}   onDone={(s, t, e) => handleModuleDone('fractions', s, t, e)} />,
    reading:      <ReadingModule      {...props} progress={progress} profileName={profileName} played={p('reading')} onDone={(s, t, e) => handleModuleDone('reading', s, t, e)} />,
    spelling:     <SpellingModule     {...props} played={p('spelling')}    onDone={(s, t, e) => handleModuleDone('spelling', s, t, e)} />,
    wordproblems: <WordProblemsModule {...props} played={p('wordproblems')} onDone={(s, t, e) => handleModuleDone('wordproblems', s, t, e)} />,
    piggybank:    <PiggyBankGame ageGroup="junior" theme={theme} profileName={profileName} onBack={goHome}
                    onComplete={({ correct, total }) => handleModuleDone('piggybank', correct, total)} />,
    grammar:      <GrammarModule      {...props} played={p('grammar')}     onDone={(s, t, e) => handleModuleDone('grammar', s, t, e)} />,
    science:      <ScienceModule      {...props} played={p('science')}     onDone={(s, t, e) => handleModuleDone('science', s, t, e)} />,
    worldmap: showCountryLibrary
      ? <WorldMapModule {...props} onBack={() => setShowCountryLibrary(false)} played={p('worldmap')} onDone={(s, t, e) => handleModuleDone('worldmap', s, t, e)} />
      : <HomeToWorld
          ageGroup="junior"
          profileName={profileName}
          progress={progress}
          moduleId="worldmap"
          onUpdateProgress={(patch) => update(p => ({ ...p, ...(typeof patch === 'function' ? patch(p) : patch) }))}
          onAddStars={(module, stars, sessionData) => handleModuleDone(module, stars, stars, { ...sessionData, suppressCompletionModal: true })}
          onBack={goHome}
          onOpenExplorer={() => setShowCountryLibrary(true)}
        />,
    spirituality: <SpiritualityModule {...props} played={p('spirituality')} onDone={(s, t, e) => handleModuleDone('spirituality', s, t, e)} />,
    games:        <GamesModule        {...props} played={p('games')} gamesUnlocked={gamesUnlocked} onComplete={handleGameDone} />,
    exercise:     <ExerciseModule     {...props} onDone={handleExerciseDone} />,
  }

  if (moduleMap[screen]) {
    // Offer a different study activity next, so finishing does not lead straight
    // back into the same one. A class following a set lesson keeps its own order.
    const nextId = !classroomMode && DAILY_STUDY_MODULES.includes(screen)
      ? pickNextJuniorModule(progress, screen, formatLocalDate(), DAILY_STUDY_MODULES.filter(id => (hasAllAccess || !PREMIUM_KS2_MODULES.has(id)) && (id !== 'spirituality' || faithAvailable)))
      : null
    const nextModule = nextId ? SECTIONS.flatMap(section => section.modules).find(module => module.id === nextId) : null
    const nextActivity = nextModule ? { label: nextModule.label, icon: nextModule.emoji, onGo: () => gatedNavigate(nextId, 'next-game') } : null
    return (
      <ScreenEnter key={screen}>
        <VoiceContext.Provider value="en-GB-SoniaNeural">
          <ActivityReady moduleId={screen} onReady={moduleArrival === screen ? undefined : activityStarted}><AdventureModuleFrame moduleId={screen} ageGroup="junior" progress={progress} onUpdateProgress={update} next={nextActivity} onMap={() => { setModuleArrival(null); goHome() }}>{moduleMap[screen]}</AdventureModuleFrame></ActivityReady>
          <AnimatePresence>
            {moduleArrival === screen && <ModuleArrival ageGroup="junior" moduleId={screen} profileName={profileName} onStart={() => setModuleArrival(null)} onBack={() => { setModuleArrival(null); goHome() }} />}
          </AnimatePresence>
        </VoiceContext.Provider>
      </ScreenEnter>
    )
  }

  return (
    <ScreenEnter key={screen}>
    <VoiceContext.Provider value="en-GB-SoniaNeural">
      {!classroomMode && <button className="m-4 px-5 py-3 rounded-xl bg-white text-green-900 font-bold" onClick={() => gatedNavigate('home')}>Back to my missions</button>}
      <KS2Dashboard
        theme={theme}
        profileName={profileName}
        progress={progress}
        todayKey={todayKey}
        gamesUnlocked={gamesUnlocked}
        studyDoneCount={studyDoneCount}
        onNavigate={gatedNavigate}
        onSwitchProfiles={onSwitchProfiles}
        profileId={profileId}
        onParent={parentPin ? () => setScreen('parent') : undefined}
        classroomLesson={classroomLesson}
        fullAccess={hasAllAccess}
        onUpdateProgress={(patch) => update(p => ({ ...p, ...patch }))}
      />
      <PremiumLockModal
        show={Boolean(lockedModule)}
        moduleLabel={SECTIONS.flatMap(s => s.modules).find(m => m.id === lockedModule)?.label}
        theme={theme}
        onClose={() => setLockedModule(null)}
        onParentZone={parentPin ? () => { setLockedModule(null); setScreen('parent') } : undefined}
      />
      <AnimatePresence>
        {rewardInfo && (
          <motion.div
            key="reward"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center px-6"
            style={{ background: 'rgba(0,0,0,0.72)' }}
            onClick={() => setRewardInfo(null)}
          >
            <motion.div
              initial={{ scale: 0.6, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 1.05, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 280, damping: 22 }}
              className="w-full max-w-xs rounded-[32px] p-8 flex flex-col items-center gap-4 text-center"
              style={{
                background: 'linear-gradient(160deg, #1a0533 0%, #0d2040 100%)',
                border: '2px solid rgba(255,215,0,0.35)',
                boxShadow: '0 20px 60px rgba(0,0,0,0.7)',
              }}
              onClick={e => e.stopPropagation()}
            >
              <motion.div
                animate={{ rotate: [0, -15, 15, -8, 0], scale: [1, 1.25, 1] }}
                transition={{ duration: 0.7, delay: 0.1 }}
                className="text-7xl"
              >
                🏆
              </motion.div>

              <div>
                <p className="font-bubble text-white text-2xl">Mission Complete!</p>
                <p className="font-round text-white/50 text-sm mt-1">{rewardInfo.loc.name}</p>
              </div>

              <div className="flex gap-1">
                {[1, 2, 3].map(n => (
                  <motion.span key={n}
                    initial={{ scale: 0 }} animate={{ scale: 1 }}
                    transition={{ delay: 0.3 + n * 0.12, type: 'spring' }}
                    className="text-3xl" style={{ opacity: n <= rewardInfo.stars ? 1 : 0.2 }}>
                    ⭐
                  </motion.span>
                ))}
              </div>

              {rewardInfo.treasure > 0 && (
                <motion.div
                  initial={{ scale: 0 }} animate={{ scale: 1 }}
                  transition={{ delay: 0.5, type: 'spring' }}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-2xl"
                  style={{ background: 'rgba(255,215,0,0.15)', border: '1px solid rgba(255,215,0,0.3)' }}
                >
                  <span className="text-2xl">💎</span>
                  <span className="font-bubble text-yellow-300 text-2xl">+{rewardInfo.treasure}</span>
                  <span className="font-round text-yellow-300/60 text-sm">treasure</span>
                </motion.div>
              )}

              <p className="font-round text-white/25 text-xs">Tap anywhere to continue</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </VoiceContext.Provider>
    </ScreenEnter>
  )
}
