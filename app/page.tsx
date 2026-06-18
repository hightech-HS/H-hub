'use client'

import { useState, useEffect, useRef, useCallback } from 'react'

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

type Tab = 'home' | 'timer' | 'meal' | 'timetable' | 'mypage'
type MealTab = 'lunch' | 'snack'

interface ClassItem {
  period: number
  subject: string
  teacher: string
  room: string
  start: string
  end: string
}

interface RankEntry {
  rank: number
  name: string
  totalTime: number // seconds
  streak: number
  isMe?: boolean
}

interface IconProps {
  active: boolean
}

// ─────────────────────────────────────────────────────────────────────────────
// Static data
// ─────────────────────────────────────────────────────────────────────────────

const TIMETABLE: Record<string, ClassItem[]> = {
  월: [
    { period: 1, subject: '수학', teacher: '김민준', room: '2-1', start: '09:00', end: '09:50' },
    { period: 2, subject: '국어', teacher: '이서연', room: '2-1', start: '10:00', end: '10:50' },
    { period: 3, subject: '영어', teacher: '박지우', room: '2-1', start: '11:00', end: '11:50' },
    { period: 4, subject: '과학', teacher: '최하은', room: '과학실', start: '12:00', end: '12:50' },
    { period: 5, subject: '체육', teacher: '정준서', room: '체육관', start: '14:00', end: '14:50' },
    { period: 6, subject: '음악', teacher: '강지민', room: '음악실', start: '15:00', end: '15:50' },
    { period: 7, subject: '미술', teacher: '조예린', room: '미술실', start: '16:00', end: '16:50' },
    { period: 8, subject: '정보', teacher: '박준호', room: '컴퓨터실', start: '17:00', end: '17:50' },
  ],
  화: [
    { period: 1, subject: '영어', teacher: '박지우', room: '2-1', start: '09:00', end: '09:50' },
    { period: 2, subject: '수학', teacher: '김민준', room: '2-1', start: '10:00', end: '10:50' },
    { period: 3, subject: '사회', teacher: '윤도현', room: '2-1', start: '11:00', end: '11:50' },
    { period: 4, subject: '국어', teacher: '이서연', room: '2-1', start: '12:00', end: '12:50' },
    { period: 5, subject: '미술', teacher: '조예린', room: '미술실', start: '14:00', end: '14:50' },
    { period: 6, subject: '과학', teacher: '최하은', room: '과학실', start: '15:00', end: '15:50' },
    { period: 7, subject: '음악', teacher: '강지민', room: '음악실', start: '16:00', end: '16:50' },
    { period: 8, subject: '영상', teacher: '김수진', room: '영상실', start: '17:00', end: '17:50' },
  ],
  수: [
    { period: 1, subject: '국어', teacher: '이서연', room: '2-1', start: '09:00', end: '09:50' },
    { period: 2, subject: '사회', teacher: '윤도현', room: '2-1', start: '10:00', end: '10:50' },
    { period: 3, subject: '수학', teacher: '김민준', room: '2-1', start: '11:00', end: '11:50' },
    { period: 4, subject: '영어', teacher: '박지우', room: '2-1', start: '12:00', end: '12:50' },
    { period: 5, subject: '음악', teacher: '강지민', room: '음악실', start: '14:00', end: '14:50' },
    { period: 6, subject: '체육', teacher: '정준서', room: '체육관', start: '15:00', end: '15:50' },
    { period: 7, subject: '과학', teacher: '최하은', room: '과학실', start: '16:00', end: '16:50' },
    { period: 8, subject: '기술', teacher: '이준호', room: '기술실', start: '17:00', end: '17:50' },
  ],
  목: [
    { period: 1, subject: '과학', teacher: '최하은', room: '과학실', start: '09:00', end: '09:50' },
    { period: 2, subject: '영어', teacher: '박지우', room: '2-1', start: '10:00', end: '10:50' },
    { period: 3, subject: '체육', teacher: '정준서', room: '체육관', start: '11:00', end: '11:50' },
    { period: 4, subject: '수학', teacher: '김민준', room: '2-1', start: '12:00', end: '12:50' },
    { period: 5, subject: '국어', teacher: '이서연', room: '2-1', start: '14:00', end: '14:50' },
    { period: 6, subject: '사회', teacher: '윤도현', room: '2-1', start: '15:00', end: '15:50' },
    { period: 7, subject: '미술', teacher: '조예린', room: '미술실', start: '16:00', end: '16:50' },
    { period: 8, subject: '창의', teacher: '박수현', room: '2-1', start: '17:00', end: '17:50' },
  ],
  금: [
    { period: 1, subject: '사회', teacher: '윤도현', room: '2-1', start: '09:00', end: '09:50' },
    { period: 2, subject: '과학', teacher: '최하은', room: '과학실', start: '10:00', end: '10:50' },
    { period: 3, subject: '국어', teacher: '이서연', room: '2-1', start: '11:00', end: '11:50' },
    { period: 4, subject: '미술', teacher: '조예린', room: '미술실', start: '12:00', end: '12:50' },
    { period: 5, subject: '영어', teacher: '박지우', room: '2-1', start: '14:00', end: '14:50' },
    { period: 6, subject: '수학', teacher: '김민준', room: '2-1', start: '15:00', end: '15:50' },
    { period: 7, subject: '음악', teacher: '강지민', room: '음악실', start: '16:00', end: '16:50' },
    { period: 8, subject: '한문', teacher: '박경환', room: '2-1', start: '17:00', end: '17:50' },
  ],
}

const MEAL = {
  date: '2026년 6월 17일 수요일',
  calorie: '871 kcal',
  lunch: ['흑미밥', '소고기미역국', '제육볶음', '시금치나물', '깍두기', '배추김치', '저지방우유'],
  snack: ['단팥빵', '오렌지주스 (190mL)'],
}

const RANKING: RankEntry[] = [
  { rank: 1, name: '박성준', totalTime: 31353, streak: 14 },
  { rank: 2, name: '최웅권', totalTime: 26120, streak: 9 },
  { rank: 3, name: '아몰라', totalTime: 23474, streak: 7 },
  { rank: 4, name: '박정우',   totalTime: 22874, streak: 7, isMe: true },
  { rank: 523, name: '노무현', totalTime: 15731, streak: 5 },
  { rank: 6, name: '김정윤', totalTime: 12453, streak: 3 },
  { rank: 7, name: '오민우', totalTime: 9812,  streak: 2 },
  { rank: 8, name: '노무현', totalTime: 7643,  streak: 1 },
]

const SUBJECT_COLORS: Record<string, string> = {
  수학: '#2563EB',
  영어: '#7C3AED',
  국어: '#DC2626',
  과학: '#059669',
  사회: '#D97706',
  체육: '#0891B2',
  음악: '#DB2777',
  미술: '#9333EA',
}

const TIMER_PRESETS = [
  { label: '30분', seconds: 1800, color: '#2563EB' },
  { label: '70분', seconds: 4200, color: '#7C3AED' },
  { label: '80분', seconds: 4800, color: '#059669' },
  { label: '100분', seconds: 6000, color: '#D97706' },
] as const

const DAY_LABELS = ['월', '화', '수', '목', '금'] as const

const MEDAL_EMOJI = ['🥇', '🥈', '🥉'] as const

// Static mock data for hydration safety
const MOCK_TODAY_LABEL = '수'
const MOCK_NOW_MINUTES = 9 * 60 + 30 // 09:30 for testing

// ─────────────────────────────────────────────────────────────────────────────
// Utility functions
// ─────────────────────────────────────────────────────────────────────────────

function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':')
}

function formatTimeShort(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  return h > 0 ? `${h}시간 ${m}분` : `${m}분`
}

function getTodayDayLabel(): string {
  const days = ['일', '월', '화', '수', '목', '금', '토'] as const
  return days[new Date().getDay()]
}

function getNowMinutes(): number {
  const d = new Date()
  return d.getHours() * 60 + d.getMinutes()
}

function timeToMinutes(t: string): number {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}

// ─────────────────────────────────────────────────────────────────────────────
// Tab-bar icons (inline SVG, no external dependency)
// ─────────────────────────────────────────────────────────────────────────────

function IconHome({ active }: IconProps) {
  const color = active ? '#2563EB' : '#94A3B8'
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path
        d="M3 10.5L12 3L21 10.5V20C21 20.55 20.55 21 20 21H15.5V15.5H8.5V21H4C3.45 21 3 20.55 3 20V10.5Z"
        fill={active ? color : 'none'}
        stroke={color}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function IconTimer({ active }: IconProps) {
  const color = active ? '#2563EB' : '#94A3B8'
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="13" r="8" fill={active ? '#EFF6FF' : 'none'} stroke={color} strokeWidth="1.75" />
      <path d="M12 9V13L14.5 15.5" stroke={color} strokeWidth="1.75" strokeLinecap="round" />
      <path d="M9 2H15M12 2V5" stroke={color} strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  )
}

function IconMeal({ active }: IconProps) {
  const color = active ? '#2563EB' : '#94A3B8'
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path
        d="M18 8C18 8 18 4 15 4C15 4 15 8 12 8C9 8 9 4 6 4C6 4 6 8 6 12C6 16 10 20 12 20C14 20 18 16 18 12V8Z"
        fill={active ? '#EFF6FF' : 'none'}
        stroke={color}
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function IconTimetable({ active }: IconProps) {
  const color = active ? '#2563EB' : '#94A3B8'
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="4" width="18" height="17" rx="3" fill={active ? '#EFF6FF' : 'none'} stroke={color} strokeWidth="1.75" />
      <path d="M3 9H21" stroke={color} strokeWidth="1.75" />
      <path d="M8 2V6M16 2V6" stroke={color} strokeWidth="1.75" strokeLinecap="round" />
      <rect x="7"  y="13" width="2.5" height="2.5" rx="0.5" fill={color} />
      <rect x="11" y="13" width="2.5" height="2.5" rx="0.5" fill={color} />
      <rect x="15" y="13" width="2.5" height="2.5" rx="0.5" fill={color} />
    </svg>
  )
}

function IconMypageProfile({ active }: IconProps) {
  const color = active ? '#2563EB' : '#94A3B8'
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="8" r="4" fill={active ? '#EFF6FF' : 'none'} stroke={color} strokeWidth="1.75" />
      <path
        d="M 4 20 C 4 16 7.6 14 12 14 C 16.4 14 20 16 20 20"
        fill={active ? '#EFF6FF' : 'none'}
        stroke={color}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Tab bar
// ─────────────────────────────────────────────────────────────────────────────

const TAB_CONFIG = [
  { id: 'home'      as Tab, label: '홈',    Icon: IconHome },
  { id: 'timer'     as Tab, label: '타이머', Icon: IconTimer },
  { id: 'meal'      as Tab, label: '급식',  Icon: IconMeal },
  { id: 'timetable' as Tab, label: '시간표', Icon: IconTimetable },
  { id: 'mypage'    as Tab, label: '마이페이지', Icon: IconMypageProfile },
]

function TabBar({ active, onChange }: { active: Tab; onChange: (t: Tab) => void }) {
  return (
    <nav
      className="w-full"
      style={{
        background: 'rgba(255,255,255,0.92)',
        backdropFilter: 'blur(20px) saturate(180%)',
        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
        borderTop: '1px solid rgba(0,0,0,0.06)',
        paddingBottom: 'env(safe-area-inset-bottom, 8px)',
      }}
    >
      <div className="flex items-center justify-around px-2 pt-2 pb-1">
        {TAB_CONFIG.map(({ id, label, Icon }) => (
          <button
            key={id}
            onClick={() => onChange(id)}
            className="flex flex-col items-center gap-0.5 px-3 py-1 rounded-2xl transition-all duration-200 active:scale-90"
          >
            <div className="relative">
              {active === id && (
                <div className="absolute -inset-2 rounded-xl bg-blue-50" />
              )}
              <div className="relative">
                <Icon active={active === id} />
              </div>
            </div>
            <span
              className="text-[10.5px] font-semibold tracking-tight"
              style={{ color: active === id ? '#2563EB' : '#94A3B8' }}
            >
              {label}
            </span>
          </button>
        ))}
      </div>
    </nav>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Home screen
// ─────────────────────────────────────────────────────────────────────────────

interface HomeScreenProps {
  isStudying: boolean
  studySeconds: number
  onToggleStudy: () => void
  onNavigate: (t: Tab) => void
  todayLabel: string
  nowMinutes: number
}

function HomeScreen({ isStudying, studySeconds, onToggleStudy, onNavigate, todayLabel, nowMinutes }: HomeScreenProps) {
  const todayClasses = TIMETABLE[todayLabel] ?? []
  const nextClass = todayClasses.find((c) => timeToMinutes(c.start) > nowMinutes)
  const top3 = RANKING.slice(0, 3)

  return (
    <div className="px-5 pt-14 pb-8 space-y-5">

      {/* ── Header ── */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-[28px] font-bold text-slate-900" style={{ letterSpacing: '-0.5px' }}>
            H-Hub
          </h1>
          <p className="text-[15px] text-slate-500 mt-0.5 font-medium">안녕, 정우 👋</p>
        </div>
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold"
          style={{ background: 'linear-gradient(135deg, #2563EB, #3B82F6)' }}
        >
          정
        </div>
      </div>

      {/* ── Study card ── */}
      <div
        className="rounded-3xl p-6 text-white relative overflow-hidden"
        style={{
          background: isStudying
            ? 'linear-gradient(145deg, #1d4ed8, #2563EB, #3b82f6)'
            : 'linear-gradient(145deg, #1e3a8a, #2563EB)',
          boxShadow: '0 12px 40px rgba(37,99,235,0.35)',
        }}
      >
        {/* decorative circles */}
        <div className="absolute -right-8 -top-8 w-36 h-36 rounded-full opacity-10 bg-white" />
        <div className="absolute -right-2 top-12 w-20 h-20 rounded-full bg-white" style={{ opacity: 0.07 }} />

        <div className="relative">
          {/* status indicator */}
          <div className="flex items-center gap-2 mb-4">
            <div
              className="w-2 h-2 rounded-full transition-all duration-300"
              style={{
                background: isStudying ? '#4ADE80' : 'rgba(255,255,255,0.4)',
                boxShadow: isStudying ? '0 0 8px #4ADE80' : 'none',
              }}
            />
            <span className="text-[13px] font-semibold opacity-80 uppercase tracking-widest">
              {isStudying ? '공부 중' : '오늘 공부'}
            </span>
          </div>

          {/* timer */}
          <div
            className="text-[46px] font-bold mb-6"
            style={{ fontVariantNumeric: 'tabular-nums', letterSpacing: '-1px' }}
          >
            {formatTime(studySeconds)}
          </div>

          {/* single toggle button */}
          <button
            onClick={onToggleStudy}
            className="w-full py-[14px] rounded-2xl font-semibold text-[15px] transition-all duration-200 active:scale-95"
            style={
              isStudying
                ? {
                    background: 'rgba(255,255,255,0.15)',
                    color: 'white',
                    border: '1.5px solid rgba(255,255,255,0.3)',
                    backdropFilter: 'blur(10px)',
                  }
                : {
                    background: 'white',
                    color: '#2563EB',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
                  }
            }
          >
            {isStudying ? '공부 중단' : '공부 시작'}
          </button>
        </div>
      </div>

      {/* ── Quick cards ── */}
      <div className="space-y-3.5">

        {/* 오늘 급식 */}
        <button
          onClick={() => onNavigate('meal')}
          className="w-full bg-white rounded-3xl p-5 text-left transition-all duration-150 active:scale-[0.98]"
          style={{ boxShadow: '0 2px 16px rgba(0,0,0,0.07)' }}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center text-sm" style={{ background: '#FEF3C7' }}>
                🍱
              </div>
              <span className="text-[12px] font-semibold text-slate-400 uppercase tracking-wider">오늘 급식</span>
            </div>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M9 18L15 12L9 6" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div className="space-y-1.5">
            {MEAL.lunch.slice(0, 3).map((item) => (
              <div key={item} className="flex items-center gap-2">
                <div className="w-1 h-1 rounded-full bg-slate-300" />
                <span className="text-[14px] text-slate-700 font-medium">{item}</span>
              </div>
            ))}
            <span className="text-[12px] text-slate-400 font-medium ml-3">
              외 {MEAL.lunch.length - 3}개 더보기
            </span>
          </div>
        </button>

        {/* 다음 수업 + 랭킹 TOP3 */}
        <div className="grid grid-cols-2 gap-3.5">
          <button
            onClick={() => onNavigate('timetable')}
            className="bg-white rounded-3xl p-5 text-left transition-all duration-150 active:scale-[0.98]"
            style={{ boxShadow: '0 2px 16px rgba(0,0,0,0.07)' }}
          >
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center text-sm" style={{ background: '#EFF6FF' }}>
                📚
              </div>
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">다음 수업</span>
            </div>
            {nextClass ? (
              <>
                <div className="text-[16px] font-bold mb-0.5" style={{ color: SUBJECT_COLORS[nextClass.subject] ?? '#2563EB' }}>
                  {nextClass.subject}
                </div>
                <div className="text-[12px] text-slate-400 font-medium">{nextClass.start}</div>
                <div className="text-[11px] text-slate-300 mt-0.5">{nextClass.room}</div>
              </>
            ) : (
              <div className="text-[13px] text-slate-400 font-medium">수업 없음</div>
            )}
          </button>

          <button
            onClick={() => onNavigate('timer')}
            className="bg-white rounded-3xl p-5 text-left transition-all duration-150 active:scale-[0.98]"
            style={{ boxShadow: '0 2px 16px rgba(0,0,0,0.07)' }}
          >
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center text-sm" style={{ background: '#FEF9C3' }}>
                🏆
              </div>
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">우리학년 TOP3</span>
            </div>
            <div className="space-y-2">
              {top3.map((entry) => (
                <div key={entry.rank} className="flex items-center gap-2">
                  <span
                    className="text-[12px] font-bold w-3"
                    style={{
                      color: entry.rank === 1 ? '#F59E0B' : entry.rank === 2 ? '#94A3B8' : '#92400E',
                    }}
                  >
                    {entry.rank}
                  </span>
                  <span className="text-[12px] font-semibold text-slate-700 truncate">{entry.name}</span>
                </div>
              ))}
            </div>
          </button>
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Timer screen
// ─────────────────────────────────────────────────────────────────────────────

interface TimerScreenProps {
  isStudying: boolean
  studySeconds: number
  onToggleStudy: () => void
  onEnterFocusZone: () => void
}

const CIRC_RADIUS = 130
const CIRCUMFERENCE = 2 * Math.PI * CIRC_RADIUS
const SVG_SIZE = 300

function TimerScreen({ isStudying, studySeconds, onToggleStudy, onEnterFocusZone }: TimerScreenProps) {
  const [selectedPreset, setSelectedPreset] = useState(0)
  const [running, setRunning]   = useState(false)
  const [elapsed, setElapsed]   = useState(0)
  const [customSeconds, setCustomSeconds] = useState<number>(1800)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const total     = customSeconds
  const remaining = Math.max(total - elapsed, 0)
  const progress  = elapsed / total
  const isDone    = elapsed >= total

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setElapsed((prev) => {
          if (prev >= total - 1) {
            setRunning(false)
            return total
          }
          return prev + 1
        })
      }, 1000)
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [running, total])

  function handlePresetSelect(idx: number) {
    if (running) return
    setSelectedPreset(idx)
    setCustomSeconds(TIMER_PRESETS[idx].seconds)
    setElapsed(0)
  }

  function handleToggle() {
    if (isDone) return
    setRunning((prev) => !prev)
  }

  function handleAdjustTime(delta: number) {
    if (running) return
    const newTotal = Math.max(60, customSeconds + delta)
    setCustomSeconds(newTotal)
  }

  function handleReset() {
    setRunning(false)
    setElapsed(0)
  }

  const currentPreset = TIMER_PRESETS[selectedPreset]
  const dashOffset = CIRCUMFERENCE * (1 - Math.min(progress, 1))
  const presetColor = currentPreset?.color || '#2563EB'

  const timerLabel =
    isDone    ? '완료' :
    running   ? '집중 중' :
    elapsed > 0 ? '일시정지' : '준비'

  const top3 = RANKING.slice(0, 3)
  const rest = RANKING.slice(3, 10)

  return (
    <div className="px-5 pt-14 pb-8 space-y-6">

      {/* ── Header ── */}
      <div>
        <h2 className="text-[22px] font-bold text-slate-900 mb-1" style={{ letterSpacing: '-0.3px' }}>타이머</h2>
        <p className="text-[14px] text-slate-400 font-medium">집중 시간을 설정하세요</p>
      </div>

      {/* ── Circular progress ── */}
      <div className="flex justify-center mb-8 overflow-x-auto">
        <div className="relative flex-shrink-0" style={{ width: `${SVG_SIZE}px`, height: `${SVG_SIZE}px` }}>
          <svg width={SVG_SIZE} height={SVG_SIZE} viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`} className="absolute inset-0">
            <circle cx={SVG_SIZE / 2} cy={SVG_SIZE / 2} r={CIRC_RADIUS} fill="none" stroke="#F1F5F9" strokeWidth="14" />
            <circle
              cx={SVG_SIZE / 2} cy={SVG_SIZE / 2} r={CIRC_RADIUS}
              fill="none"
              stroke={presetColor}
              strokeWidth="14"
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={dashOffset}
              transform={`rotate(-90 ${SVG_SIZE / 2} ${SVG_SIZE / 2})`}
              style={{ transition: 'stroke-dashoffset 0.5s ease, stroke 0.3s' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div
              className="text-[56px] font-bold text-slate-900"
              style={{ fontVariantNumeric: 'tabular-nums', letterSpacing: '-2px' }}
            >
              {isDone ? '완료!' : formatTime(remaining)}
            </div>
            <div className="text-[14px] font-semibold text-slate-400 mt-2">{timerLabel}</div>
          </div>
        </div>
      </div>

      {/* ── Preset chips ── */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        {TIMER_PRESETS.map((preset, idx) => (
          <button
            key={preset.label}
            onClick={() => handlePresetSelect(idx)}
            disabled={running}
            className="py-4 px-5 rounded-2xl text-[15px] font-bold transition-all duration-200 active:scale-95 disabled:opacity-50"
            style={
              selectedPreset === idx && !running
                ? { background: preset.color, color: 'white', boxShadow: `0 6px 20px ${preset.color}50` }
                : { background: '#F1F5F9', color: '#64748B' }
            }
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* ── Time adjustment buttons ── */}
      <div className="grid grid-cols-4 gap-2 mb-6">
        <button
          onClick={() => handleAdjustTime(300)}
          disabled={running}
          className="py-3 rounded-xl text-[13px] font-bold transition-all active:scale-95 disabled:opacity-50"
          style={{ background: '#F1F5F9', color: '#64748B' }}
        >
          +5분
        </button>
        <button
          onClick={() => handleAdjustTime(-300)}
          disabled={running}
          className="py-3 rounded-xl text-[13px] font-bold transition-all active:scale-95 disabled:opacity-50"
          style={{ background: '#F1F5F9', color: '#64748B' }}
        >
          -5분
        </button>
        <button
          onClick={() => handleAdjustTime(60)}
          disabled={running}
          className="py-3 rounded-xl text-[13px] font-bold transition-all active:scale-95 disabled:opacity-50"
          style={{ background: '#F1F5F9', color: '#64748B' }}
        >
          +1분
        </button>
        <button
          onClick={() => handleAdjustTime(-60)}
          disabled={running}
          className="py-3 rounded-xl text-[13px] font-bold transition-all active:scale-95 disabled:opacity-50"
          style={{ background: '#F1F5F9', color: '#64748B' }}
        >
          -1분
        </button>
      </div>

      {/* ── Start/Stop button ── */}
      <button
        onClick={handleToggle}
        disabled={isDone}
        className="w-full h-16 rounded-2xl font-bold text-[18px] text-white transition-all duration-200 active:scale-95 disabled:opacity-50 mb-6"
        style={{
          background: running
            ? 'linear-gradient(135deg, #DC2626, #EF4444)'
            : `linear-gradient(135deg, ${presetColor}, #3B82F6)`,
          boxShadow: running
            ? '0 8px 24px rgba(220,38,38,0.4)'
            : `0 8px 24px ${presetColor}60`,
        }}
      >
        {running ? '중단' : '시작'}
      </button>

      {/* ── Ranking section ── */}
      <div className="mt-8 pt-6 border-t border-slate-200">
        <h3 className="text-[16px] font-bold text-slate-900 mb-4">🏆 우리학년 랭킹</h3>
        
        {/* Podium */}
        <div className="flex items-end justify-center gap-2 mb-6">
          {/* 2nd place */}
          {top3[1] && (
            <div className="flex flex-col items-center gap-2">
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold text-xs"
                style={{ background: '#94A3B8' }}
              >
                {top3[1].name.charAt(0)}
              </div>
              <div className="text-[11px] font-semibold text-slate-700">{top3[1].name}</div>
              <div className="text-[10px] text-slate-400">{formatTimeShort(top3[1].totalTime)}</div>
              <div
                className="w-16 h-12 rounded-t-xl flex items-center justify-center text-white font-bold"
                style={{ background: '#E2E8F0' }}
              >
                🥈 2
              </div>
            </div>
          )}

          {/* 1st place */}
          {top3[0] && (
            <div className="flex flex-col items-center gap-2">
              <div
                className="w-11 h-11 rounded-lg flex items-center justify-center text-white font-bold text-sm"
                style={{ background: '#F59E0B' }}
              >
                {top3[0].name.charAt(0)}
              </div>
              <div className="text-[11px] font-semibold text-slate-700">{top3[0].name}</div>
              <div className="text-[10px] text-slate-400">{formatTimeShort(top3[0].totalTime)}</div>
              <div
                className="w-16 h-16 rounded-t-xl flex items-center justify-center text-white font-black text-xl"
                style={{ background: '#FCD34D' }}
              >
                🥇 1
              </div>
            </div>
          )}

          {/* 3rd place */}
          {top3[2] && (
            <div className="flex flex-col items-center gap-2">
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold text-xs"
                style={{ background: '#D97706' }}
              >
                {top3[2].name.charAt(0)}
              </div>
              <div className="text-[11px] font-semibold text-slate-700">{top3[2].name}</div>
              <div className="text-[10px] text-slate-400">{formatTimeShort(top3[2].totalTime)}</div>
              <div
                className="w-16 h-10 rounded-t-xl flex items-center justify-center text-white font-bold text-sm"
                style={{ background: '#FDE68A' }}
              >
                🥉 3
              </div>
            </div>
          )}
        </div>

        {/* 4-10 rank list */}
        <div className="space-y-2">
          {rest.map((entry) => (
            <div
              key={entry.rank}
              className="rounded-xl px-4 py-3 flex items-center justify-between"
              style={{
                background: entry.isMe ? '#F0F7FF' : '#F8FAFC',
                border: entry.isMe ? '1px solid #DBEAFE' : 'none'
              }}
            >
              <div className="flex items-center gap-3 flex-1">
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-[12px] font-bold flex-shrink-0"
                  style={{ background: '#E2E8F0', color: '#64748B' }}
                >
                  {entry.rank}
                </div>
                <span className="text-[14px] font-semibold text-slate-700">{entry.name}</span>
                {entry.isMe && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded" style={{ background: '#DBEAFE', color: '#2563EB' }}>
                    나
                  </span>
                )}
              </div>
              <div className="text-[13px] font-bold text-slate-500 flex-shrink-0">{formatTimeShort(entry.totalTime)}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Meal screen  (text only, no images)
// ─────────────────────────────────────────────────────────────────────────────

function MealScreen() {
  const [mealTab, setMealTab] = useState<MealTab>('lunch')
  const items = mealTab === 'lunch' ? MEAL.lunch : MEAL.snack

  return (
    <div className="px-5 pt-14 pb-8">

      {/* ── Header ── */}
      <h2 className="text-[22px] font-bold text-slate-900 mb-1" style={{ letterSpacing: '-0.3px' }}>오늘 급식</h2>
      <p className="text-[14px] text-slate-400 font-medium mb-6">{MEAL.date}</p>

      {/* ── Segment control ── */}
      <div className="flex bg-slate-100 rounded-2xl p-1 mb-6">
        {(['lunch', 'snack'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setMealTab(tab)}
            className="flex-1 py-2.5 rounded-xl text-[14px] font-semibold transition-all duration-200"
            style={
              mealTab === tab
                ? { background: 'white', color: '#0F172A', boxShadow: '0 2px 8px rgba(0,0,0,0.10)' }
                : { color: '#94A3B8' }
            }
          >
            {tab === 'lunch' ? '중식' : '석식·간식'}
          </button>
        ))}
      </div>

      {/* ── Calorie badge ── */}
      <div className="mb-5">
        <span
          className="inline-block px-3 py-1.5 rounded-full text-[12px] font-semibold"
          style={{ background: '#FEF3C7', color: '#92400E' }}
        >
          🔥 {MEAL.calorie}
        </span>
      </div>

      {/* ── Menu list (text only) ── */}
      <div className="rounded-3xl overflow-hidden bg-white" style={{ boxShadow: '0 2px 16px rgba(0,0,0,0.07)' }}>
        {items.map((item, idx) => (
          <div
            key={item}
            className="flex items-center px-5 py-4"
            style={idx < items.length - 1 ? { borderBottom: '1px solid #F1F5F9' } : {}}
          >
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center text-[13px] font-bold mr-4 flex-shrink-0"
              style={{ background: '#EFF6FF', color: '#2563EB' }}
            >
              {idx + 1}
            </div>
            <span className="text-[16px] font-medium text-slate-800">{item}</span>
          </div>
        ))}
      </div>

      {/* ── Allergen notice ── */}
      <div
        className="mt-5 rounded-2xl px-4 py-3.5 flex items-start gap-3"
        style={{ background: '#FFF7ED', border: '1px solid #FED7AA' }}
      >
        <span className="text-sm mt-0.5">⚠️</span>
        <p className="text-[12px] text-orange-700 font-medium leading-5">
          알레르기 정보는 학교 공식 홈페이지를 통해 확인하시기 바랍니다.
        </p>
      </div>
    </div>
  )
}

interface TimetableScreenProps {
  todayLabel: string
  nowMinutes: number
}

function TimetableScreen({ todayLabel, nowMinutes }: TimetableScreenProps) {
  const initialDay  = DAY_LABELS.includes(todayLabel as (typeof DAY_LABELS)[number]) ? todayLabel : '월'
  const [selectedDay, setSelectedDay] = useState(initialDay)

  const classes    = TIMETABLE[selectedDay] ?? []
  const currentIdx = classes.findIndex(
    (c) => timeToMinutes(c.start) <= nowMinutes && nowMinutes < timeToMinutes(c.end)
  )

  return (
    <div className="px-5 pt-14 pb-8">

      {/* ── Header ── */}
      <h2 className="text-[22px] font-bold text-slate-900 mb-1" style={{ letterSpacing: '-0.3px' }}>시간표</h2>
      <p className="text-[14px] text-slate-400 font-medium mb-6">2학년 1반</p>

      {/* ── Day selector ── */}
      <div className="flex gap-2 mb-7">
        {DAY_LABELS.map((day) => {
          const isToday    = day === todayLabel
          const isSelected = day === selectedDay
          return (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              className="flex-1 aspect-square rounded-2xl flex flex-col items-center justify-center transition-all duration-200 active:scale-90"
              style={
                isSelected
                  ? { background: '#2563EB', color: 'white', boxShadow: '0 4px 14px rgba(37,99,235,0.35)' }
                  : isToday
                  ? { background: '#EFF6FF', color: '#2563EB', border: '1.5px solid #BFDBFE' }
                  : { background: '#F8FAFC', color: '#64748B' }
              }
            >
              <span className="text-[13px] font-bold">{day}</span>
              {isToday && (
                <div
                  className="w-1.5 h-1.5 rounded-full mt-0.5"
                  style={{ background: isSelected ? 'white' : '#2563EB' }}
                />
              )}
            </button>
          )
        })}
      </div>

      {/* ── Class list ── */}
      <div className="space-y-3">
        {classes.map((cls, idx) => {
          const isCurrent   = idx === currentIdx && selectedDay === todayLabel
          const isPast      = selectedDay === todayLabel && timeToMinutes(cls.end) < nowMinutes
          const subjectColor = SUBJECT_COLORS[cls.subject] ?? '#2563EB'

          return (
            <div
              key={cls.period}
              className="rounded-3xl p-4 flex items-center gap-4 transition-all duration-200"
              style={
                isCurrent
                  ? { background: 'white', border: `2px solid ${subjectColor}`, boxShadow: `0 4px 20px ${subjectColor}20` }
                  : { background: isPast ? '#F8FAFC' : 'white', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', opacity: isPast ? 0.65 : 1 }
              }
            >
              {/* period badge */}
              <div
                className="w-10 h-10 rounded-2xl flex items-center justify-center text-[15px] font-bold flex-shrink-0"
                style={
                  isCurrent
                    ? { background: subjectColor, color: 'white' }
                    : { background: `${subjectColor}18`, color: subjectColor }
                }
              >
                {cls.period}
              </div>

              {/* subject + teacher */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[16px] font-bold truncate" style={{ color: isCurrent ? subjectColor : '#0F172A' }}>
                    {cls.subject}
                  </span>
                  {isCurrent && (
                    <span
                      className="text-[10px] font-bold px-2 py-0.5 rounded-full flex-shrink-0"
                      style={{ background: subjectColor, color: 'white' }}
                    >
                      진행 중
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[12px] text-slate-400 font-medium">{cls.teacher} 선생님</span>
                  <span className="text-[12px] text-slate-300">·</span>
                  <span className="text-[12px] text-slate-400">{cls.room}</span>
                </div>
              </div>

              {/* time */}
              <div className="text-right flex-shrink-0">
                <div className="text-[13px] font-semibold text-slate-500">{cls.start}</div>
                <div className="text-[11px] text-slate-300 mt-0.5">{cls.end}</div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Focus Zone screen - study room with cute characters
// ─────────────────────────────────────────────────────────────────────────────

interface FocusZoneScreenProps {
  isStudying: boolean
  studySeconds: number
  onStopStudy: () => void
}

function FocusZoneScreen({ isStudying, studySeconds, onStopStudy }: FocusZoneScreenProps) {
  const [focusMode, setFocusMode] = useState(false)
  const focusModeTimerRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (isStudying && !focusMode) {
      // Enter focus mode after 10 seconds
      focusModeTimerRef.current = setTimeout(() => {
        setFocusMode(true)
      }, 10000)
    } else if (!isStudying) {
      if (focusModeTimerRef.current) clearTimeout(focusModeTimerRef.current)
      setFocusMode(false)
    }

    return () => {
      if (focusModeTimerRef.current) clearTimeout(focusModeTimerRef.current)
    }
  }, [isStudying, focusMode])

  // Focus mode: full screen timer
  if (focusMode && isStudying) {
    return (
      <div className="fixed inset-0 bg-black flex flex-col items-center justify-center p-5 z-50">
        <div
          className="text-[120px] font-black text-white mb-12"
          style={{ fontVariantNumeric: 'tabular-nums', letterSpacing: '-4px' }}
        >
          {formatTime(studySeconds)}
        </div>
        <button
          onClick={onStopStudy}
          className="px-8 py-4 rounded-2xl font-bold text-[18px] text-red-600"
          style={{ background: 'rgba(255,255,255,0.15)', border: '2px solid rgba(255,255,255,0.4)' }}
        >
          공부 중단
        </button>
      </div>
    )
  }

  // Normal focus zone: study room with characters and ranking
  return (
    <div className="px-5 pt-14 pb-8">
      {/* ── Header with timer ── */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-[22px] font-bold text-slate-900" style={{ letterSpacing: '-0.3px' }}>
            집중실
          </h2>
          <p className="text-[13px] text-slate-400 font-medium mt-0.5">함께 공부해요</p>
        </div>
        <div
          className="text-[32px] font-bold"
          style={{
            color: '#2563EB',
            fontVariantNumeric: 'tabular-nums',
            letterSpacing: '-1px',
          }}
        >
          {formatTime(studySeconds)}
        </div>
      </div>

      {/* ── Study room with student characters ── */}
      <div
        className="rounded-3xl p-6 mb-6 relative"
        style={{
          background: 'linear-gradient(135deg, #F8FAFC, #EFF6FF)',
          border: '2px solid #DBEAFE',
          minHeight: '240px',
        }}
      >
        {/* Room background decoration */}
        <div className="absolute inset-0 rounded-3xl overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 rounded-full" style={{ background: 'rgba(37,99,235,0.05)' }} />
          <div className="absolute bottom-0 left-0 w-24 h-24 rounded-full" style={{ background: 'rgba(59,182,246,0.05)' }} />
        </div>

        {/* Students at desks grid */}
        <div className="relative grid grid-cols-3 gap-4">
          {RANKING.slice(0, 6).map((student) => (
            <div key={student.rank} className="flex flex-col items-center gap-2">
              {/* Cute pixel student character */}
              <div className="w-12 h-12 rounded-lg flex items-center justify-center text-white font-bold text-sm" style={{ background: '#2563EB' }}>
                {student.name.charAt(0)}
              </div>
              <div className="text-center">
                <div className="text-[12px] font-semibold text-slate-700">{student.name}</div>
                <div className="text-[11px] text-slate-400 font-medium">{formatTimeShort(student.totalTime)}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Today's ranking ── */}
      <div className="rounded-3xl p-5 bg-white" style={{ boxShadow: '0 2px 16px rgba(0,0,0,0.07)' }}>
        <div className="flex items-center gap-2 mb-4">
          <span className="text-xl">🏆</span>
          <h3 className="text-[16px] font-bold text-slate-900">오늘 랭킹</h3>
        </div>
        <div className="space-y-3">
          {RANKING.slice(0, 5).map((entry, idx) => (
            <div key={entry.rank} className="flex items-center gap-3">
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center font-bold text-[12px]"
                style={{
                  background: idx === 0 ? '#FCD34D' : idx === 1 ? '#E5E7EB' : idx === 2 ? '#FED7AA' : '#F3F4F6',
                  color: idx === 0 ? '#78350F' : idx === 1 ? '#4B5563' : idx === 2 ? '#92400E' : '#64748B',
                }}
              >
                {entry.rank}
              </div>
              <div className="flex-1">
                <span className="text-[14px] font-semibold text-slate-700">{entry.name}</span>
                {entry.isMe && (
                  <span className="ml-2 text-[11px] font-bold px-1.5 py-0.5 rounded" style={{ background: '#DBEAFE', color: '#2563EB' }}>
                    나
                  </span>
                )}
              </div>
              <div className="text-[13px] font-bold text-slate-500">{formatTimeShort(entry.totalTime)}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Stop button ── */}
      <button
        onClick={onStopStudy}
        className="w-full mt-6 py-3 rounded-2xl font-semibold text-[15px] text-white"
        style={{ background: 'linear-gradient(135deg, #DC2626, #EF4444)', boxShadow: '0 6px 20px rgba(220,38,38,0.35)' }}
      >
        공부 중단
      </button>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// My Page screen
// ─────────────────────────────────────────────────────────────────────────────

function MypageScreen() {
  const myEntry = RANKING.find((e) => e.isMe)

  return (
    <div className="px-5 pt-14 pb-8">
      {/* ── Header ── */}
      <h2 className="text-[22px] font-bold text-slate-900 mb-1" style={{ letterSpacing: '-0.3px' }}>마이페이지</h2>
      <p className="text-[14px] text-slate-400 font-medium mb-6">정우</p>

      {/* ── Profile card ── */}
      <div className="rounded-3xl p-6 mb-6 bg-white" style={{ boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
        <div className="flex items-center gap-4 mb-6">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center text-white text-[28px] font-bold"
            style={{ background: 'linear-gradient(135deg, #2563EB, #3B82F6)' }}
          >
            정
          </div>
          <div>
            <h3 className="text-[18px] font-bold text-slate-900">정우</h3>
            <p className="text-[13px] text-slate-400 font-medium mt-0.5">2학년 1반</p>
          </div>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-2xl p-3" style={{ background: '#F0F7FF', border: '1px solid #DBEAFE' }}>
            <div className="text-[12px] text-slate-400 font-semibold mb-1">현재 랭킹</div>
            <div className="text-[22px] font-bold text-blue-600">#{myEntry?.rank || '-'}</div>
          </div>
          <div className="rounded-2xl p-3" style={{ background: '#FEF9C3', border: '1px solid #FDE68A' }}>
            <div className="text-[12px] text-slate-400 font-semibold mb-1">총 공부시간</div>
            <div className="text-[18px] font-bold text-amber-600">{formatTimeShort(myEntry?.totalTime || 0)}</div>
          </div>
          <div className="rounded-2xl p-3" style={{ background: '#FECACA', border: '1px solid #FCA5A5' }}>
            <div className="text-[12px] text-slate-400 font-semibold mb-1">연속 기록</div>
            <div className="text-[22px] font-bold text-red-600">{myEntry?.streak || 0}일</div>
          </div>
        </div>
      </div>

      {/* ── Settings sections ── */}
      <div className="space-y-3">
        <div className="rounded-2xl px-5 py-4 bg-white flex items-center justify-between" style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
          <span className="text-[15px] font-semibold text-slate-700">알림 설정</span>
          <span className="text-slate-400">→</span>
        </div>
        <div className="rounded-2xl px-5 py-4 bg-white flex items-center justify-between" style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
          <span className="text-[15px] font-semibold text-slate-700">공부 목표</span>
          <span className="text-slate-400">→</span>
        </div>
        <div className="rounded-2xl px-5 py-4 bg-white flex items-center justify-between" style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
          <span className="text-[15px] font-semibold text-slate-700">계정 설정</span>
          <span className="text-slate-400">→</span>
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Root — wires shared state and renders active screen + tab bar
// ─────────────────────────────────────────────────────────────────────────────

export default function HHub() {
  const [activeTab, setActiveTab]     = useState<Tab>('home')
  const [isStudying, setIsStudying]   = useState(false)
  const [studySeconds, setStudySeconds] = useState(12074) // initial: 03:21:14
  
  // Hydration-safe: use mock data during render, update after mount
  const [todayLabel, setTodayLabel] = useState(MOCK_TODAY_LABEL)
  const [nowMinutes, setNowMinutes] = useState(MOCK_NOW_MINUTES)
  const [mounted, setMounted] = useState(false)
  
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Update time-dependent values after mount
  useEffect(() => {
    setMounted(true)
    setTodayLabel(getTodayDayLabel())
    setNowMinutes(getNowMinutes())
  }, [])

  // Study timer
  useEffect(() => {
    if (isStudying) {
      intervalRef.current = setInterval(() => setStudySeconds((s) => s + 1), 1000)
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [isStudying])

  const toggleStudy  = useCallback(() => setIsStudying((v) => !v), [])
  const stopStudy = useCallback(() => setIsStudying(false), [])
  const navigateTo = useCallback((tab: Tab) => {
    // Don't allow navigation while studying
    if (!isStudying) {
      setActiveTab(tab)
    }
  }, [isStudying])

  // If studying, show focus zone instead of tabs
  const showFocusZone = isStudying

  return (
    <div className="min-h-screen bg-slate-100 flex items-start justify-center">
      {/* phone shell — centers and constrains to mobile width */}
      <div
        className="relative w-full max-w-md bg-white flex flex-col"
        style={{ minHeight: '100dvh' }}
      >
        {/* scrollable content area */}
        <div
          className="flex-1 overflow-y-auto"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {showFocusZone ? (
            <FocusZoneScreen
              isStudying={isStudying}
              studySeconds={studySeconds}
              onStopStudy={stopStudy}
            />
          ) : activeTab === 'home' ? (
            <HomeScreen
              isStudying={isStudying}
              studySeconds={studySeconds}
              onToggleStudy={toggleStudy}
              onNavigate={navigateTo}
              todayLabel={todayLabel}
              nowMinutes={nowMinutes}
            />
          ) : activeTab === 'timer' ? (
            <TimerScreen
              isStudying={isStudying}
              studySeconds={studySeconds}
              onToggleStudy={toggleStudy}
              onEnterFocusZone={() => setIsStudying(true)}
            />
          ) : activeTab === 'meal' ? (
            <MealScreen />
          ) : activeTab === 'timetable' ? (
            <TimetableScreen todayLabel={todayLabel} nowMinutes={nowMinutes} />
          ) : activeTab === 'mypage' ? (
            <MypageScreen />
          ) : null}
        </div>

        {/* fixed-to-bottom tab bar - disabled during study */}
        {!showFocusZone && (
          <div className="sticky bottom-0">
            <TabBar active={activeTab} onChange={navigateTo} />
          </div>
        )}
      </div>
    </div>
  )
}
