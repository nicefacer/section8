'use client'

import { useState, useEffect } from 'react'

interface CohortCountdownProps {
  targetDate: string // ISO date string e.g., "2026-03-01T00:00:00"
  className?: string
}

export function CohortCountdown({ targetDate, className = '' }: CohortCountdownProps) {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  })
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
    
    const calculateTimeLeft = () => {
      const now = new Date().getTime()
      const target = new Date(targetDate).getTime()
      
      // Check for invalid date
      if (isNaN(target)) {
        console.error('Invalid targetDate:', targetDate)
        return
      }
      
      const difference = target - now

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((difference % (1000 * 60)) / 1000)
        })
      }
    }

    calculateTimeLeft()
    const timer = setInterval(calculateTimeLeft, 1000)
    return () => clearInterval(timer)
  }, [targetDate])

  // Prevent hydration mismatch by showing placeholder until mounted
  if (!isMounted) {
    return (
      <div className={`flex items-center justify-center gap-2 ${className}`}>
        <div className="text-center">
          <div className="bg-slate-900 text-white font-black text-xl md:text-2xl px-3 py-2 rounded-lg min-w-[50px]">--</div>
          <div className="text-[10px] text-slate-400 mt-1 uppercase tracking-wider">Days</div>
        </div>
        <span className="text-white font-bold text-xl">:</span>
        <div className="text-center">
          <div className="bg-slate-900 text-white font-black text-xl md:text-2xl px-3 py-2 rounded-lg min-w-[50px]">--</div>
          <div className="text-[10px] text-slate-400 mt-1 uppercase tracking-wider">Hours</div>
        </div>
        <span className="text-white font-bold text-xl">:</span>
        <div className="text-center">
          <div className="bg-slate-900 text-white font-black text-xl md:text-2xl px-3 py-2 rounded-lg min-w-[50px]">--</div>
          <div className="text-[10px] text-slate-400 mt-1 uppercase tracking-wider">Mins</div>
        </div>
        <span className="text-white font-bold text-xl">:</span>
        <div className="text-center">
          <div className="bg-slate-900 text-yellow-400 font-black text-xl md:text-2xl px-3 py-2 rounded-lg min-w-[50px]">--</div>
          <div className="text-[10px] text-slate-400 mt-1 uppercase tracking-wider">Secs</div>
        </div>
      </div>
    )
  }

  return (
    <div className={`flex items-center justify-center gap-2 ${className}`}>
      <div className="text-center">
        <div className="bg-slate-900 text-white font-black text-xl md:text-2xl px-3 py-2 rounded-lg min-w-[50px]">
          {String(timeLeft.days).padStart(2, '0')}
        </div>
        <div className="text-[10px] text-slate-400 mt-1 uppercase tracking-wider">Days</div>
      </div>
      <span className="text-white font-bold text-xl">:</span>
      <div className="text-center">
        <div className="bg-slate-900 text-white font-black text-xl md:text-2xl px-3 py-2 rounded-lg min-w-[50px]">
          {String(timeLeft.hours).padStart(2, '0')}
        </div>
        <div className="text-[10px] text-slate-400 mt-1 uppercase tracking-wider">Hours</div>
      </div>
      <span className="text-white font-bold text-xl">:</span>
      <div className="text-center">
        <div className="bg-slate-900 text-white font-black text-xl md:text-2xl px-3 py-2 rounded-lg min-w-[50px]">
          {String(timeLeft.minutes).padStart(2, '0')}
        </div>
        <div className="text-[10px] text-slate-400 mt-1 uppercase tracking-wider">Mins</div>
      </div>
      <span className="text-white font-bold text-xl">:</span>
      <div className="text-center">
        <div className="bg-slate-900 text-yellow-400 font-black text-xl md:text-2xl px-3 py-2 rounded-lg min-w-[50px] animate-pulse">
          {String(timeLeft.seconds).padStart(2, '0')}
        </div>
        <div className="text-[10px] text-slate-400 mt-1 uppercase tracking-wider">Secs</div>
      </div>
    </div>
  )
}
