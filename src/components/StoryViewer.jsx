import React, { useState, useEffect } from 'react'
import { AnimatePresence, motion, animate, useMotionValue, useTransform } from 'framer-motion'
import StoryCard from './StoryCard.jsx'

function Counter(props) {
  const value = props.value
  const count = useMotionValue(0)
  const display = useTransform(count, function (latest) {
    return Math.round(latest).toLocaleString()
  })

  useEffect(function () {
    const controls = animate(count, value, { duration: 1.6, ease: 'easeOut' })
    return function () { controls.stop() }
  }, [value])

  return <motion.span>{display}</motion.span>
}

function IntroSlide() {
  return (
    <StoryCard
      label="TAPE 01 / 05"
      background="bg-gradient-to-br from-rose-600 via-fuchsia-700 to-indigo-900"
    >
      <p className="font-mono text-xs tracking-widest text-white/60 uppercase mb-4">
        Google Takeout · Rewound
      </p>
      <h2 className="font-display text-6xl text-white tracking-tighter leading-none mb-4">
        YOUR YEAR
        <br />
        IN VIDEO
      </h2>
      <p className="text-white/70 text-sm max-w-[260px]">
        Every click, binge, and 2AM rabbit hole — queued up and ready to play back.
      </p>
    </StoryCard>
  )
}

function TotalsSlide(props) {
  const totalWatched = props.totalWatched
  return (
    <StoryCard
      label="TAPE 02 / 05"
      background="bg-gradient-to-br from-orange-500 via-red-600 to-rose-700"
    >
      <p className="font-mono text-xs tracking-widest text-white/60 uppercase mb-4">
        Total Playback
      </p>
      <div className="font-display text-7xl text-white tracking-tighter leading-none mb-3">
        <Counter value={totalWatched} />
      </div>
      <p className="text-white/80 font-semibold">
        videos watched this year
      </p>
      <p className="text-white/60 text-sm mt-4 max-w-[260px]">
        That is a lot of scrolling, skipping, and "just one more video."
      </p>
    </StoryCard>
  )
}

function HabitsSlide(props) {
  const lateNightCount = props.lateNightCount
  const peakMonth = props.peakMonth
  return (
    <StoryCard
      label="TAPE 03 / 05"
      background="bg-gradient-to-br from-indigo-900 via-blue-800 to-cyan-700"
    >
      <p className="font-mono text-xs tracking-widest text-white/60 uppercase mb-4">
        Viewing Habits
      </p>
      <div className="mb-8">
        <div className="font-display text-6xl text-white tracking-tighter leading-none">
          <Counter value={lateNightCount} />
        </div>
        <p className="text-white/80 font-semibold mt-2">
          late-night watches, 12AM–5AM
        </p>
      </div>
      <div>
        <p className="font-mono text-xs tracking-widest text-white/60 uppercase mb-1">
          Peak Month
        </p>
        <p className="font-display text-4xl text-white tracking-tighter">
          {peakMonth}
        </p>
      </div>
    </StoryCard>
  )
}

function TopCreatorSlide(props) {
  const topChannel = props.topChannel
  const name = topChannel ? topChannel[0] : 'Unknown Channel'
  const count = topChannel ? topChannel[1] : 0
  return (
    <StoryCard
      label="TAPE 04 / 05"
      background="bg-gradient-to-br from-amber-500 via-orange-600 to-pink-600"
    >
      <p className="font-mono text-xs tracking-widest text-white/60 uppercase mb-6">
        Channel of the Year
      </p>
      <div className="rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 p-6">
        <p className="text-white/70 text-xs font-mono uppercase tracking-widest mb-2">
          #1 Most Watched
        </p>
        <p className="font-display text-4xl text-white tracking-tighter leading-tight mb-3">
          {name}
        </p>
        <p className="text-white/80 text-sm">
          <Counter value={count} /> videos watched
        </p>
      </div>
    </StoryCard>
  )
}

function LeaderboardSlide(props) {
  const topChannels = props.topChannels || []
  return (
    <StoryCard
      label="TAPE 05 / 05"
      background="bg-gradient-to-br from-emerald-600 via-teal-700 to-cyan-800"
    >
      <p className="font-mono text-xs tracking-widest text-white/60 uppercase mb-6">
        Top 5 Channels
      </p>
      <div className="flex flex-col gap-3">
        {topChannels.map(function (entry, index) {
          return (
            <div
              key={entry[0]}
              className="flex items-center justify-between bg-white/10 rounded-xl px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <span className="font-mono text-white/60 text-sm">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="text-white font-semibold">
                  {entry[0]}
                </span>
              </div>
              <span className="font-mono text-white/70 text-sm">
                {entry[1]}
              </span>
            </div>
          )
        })}
      </div>
    </StoryCard>
  )
}

export default function StoryViewer(props) {
  const stats = props.stats
  const onRestart = props.onRestart
  const [index, setIndex] = useState(0)

  const slides = [
    <IntroSlide key="intro" />,
    <TotalsSlide key="totals" totalWatched={stats.totalWatched} />,
    <HabitsSlide key="habits" lateNightCount={stats.lateNightCount} peakMonth={stats.peakMonth} />,
    <TopCreatorSlide key="top" topChannel={stats.topChannels && stats.topChannels[0]} />,
    <LeaderboardSlide key="leaderboard" topChannels={stats.topChannels} />
  ]

  function goNext() {
    setIndex(function (i) { return Math.min(i + 1, slides.length - 1) })
  }

  function goPrev() {
    setIndex(function (i) { return Math.max(i - 1, 0) })
  }

  useEffect(function () {
    function handleKey(e) {
      if (e.key === 'ArrowRight') goNext()
      if (e.key === 'ArrowLeft') goPrev()
    }
    window.addEventListener('keydown', handleKey)
    return function () { window.removeEventListener('keydown', handleKey) }
  }, [])

  return (
    <div className="relative min-h-screen w-full bg-neutral-950 flex items-center justify-center overflow-hidden">
      <div className="absolute top-0 left-0 right-0 z-30 p-4 pointer-events-none">
        <div className="flex gap-1.5 max-w-md mx-auto">
          {slides.map(function (_, i) {
            return (
              <div
                key={i}
                className={
                  'h-1 flex-1 rounded-full ' +
                  (i <= index ? 'bg-white' : 'bg-white/20')
                }
              />
            )
          })}
        </div>
      </div>

      {onRestart && (
        <button
          onClick={onRestart}
          className="absolute top-5 right-4 z-30 pointer-events-auto font-mono text-[11px] tracking-widest uppercase text-white/70 hover:text-white transition"
        >
          Start Over
        </button>
      )}

      <div className="absolute inset-0 z-10 grid grid-cols-2">
        <button
          onClick={goPrev}
          aria-label="Previous slide"
          className="cursor-pointer focus:outline-none"
        />
        <button
          onClick={goNext}
          aria-label="Next slide"
          className="cursor-pointer focus:outline-none"
        />
      </div>

      <div className="relative z-20 p-4 w-full flex items-center justify-center pointer-events-none">
        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="w-full max-w-md"
          >
            {slides[index]}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
