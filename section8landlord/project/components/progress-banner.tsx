'use client'

import { useState, useEffect } from 'react'
import { X, Target, TrendingUp, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

interface ProgressBannerProps {
  userName: string
  overallPercentage: number
  daysElapsed: number
  daysRemaining: number
  currentWeek: number
  completedTasks: number
  totalTasks: number
  hasIncompleteTasks: boolean
  autoRedirect?: boolean
  redirectDelay?: number
}

export function ProgressBanner({
  userName,
  overallPercentage,
  daysElapsed,
  daysRemaining,
  currentWeek,
  completedTasks,
  totalTasks,
  hasIncompleteTasks,
  autoRedirect = false,
  redirectDelay = 5000,
}: ProgressBannerProps) {
  const [isVisible, setIsVisible] = useState(true)
  const [isRedirecting, setIsRedirecting] = useState(false)
  const [countdown, setCountdown] = useState(Math.floor(redirectDelay / 1000))

  useEffect(() => {
    // Check if user has dismissed the banner recently (within last 24 hours)
    const lastDismissed = localStorage.getItem('progress-banner-dismissed')
    if (lastDismissed) {
      const dismissedTime = new Date(lastDismissed).getTime()
      const hoursSinceDismissed = (Date.now() - dismissedTime) / (1000 * 60 * 60)
      
      // Only show if dismissed more than 4 hours ago
      if (hoursSinceDismissed < 4) {
        setIsVisible(false)
        return
      }
    }

    // Auto-redirect logic
    if (autoRedirect && hasIncompleteTasks && isVisible) {
      setIsRedirecting(true)
      
      const countdownInterval = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            clearInterval(countdownInterval)
            return 0
          }
          return prev - 1
        })
      }, 1000)

      const redirectTimer = setTimeout(() => {
        window.location.href = '/progress-90day'
      }, redirectDelay)

      return () => {
        clearTimeout(redirectTimer)
        clearInterval(countdownInterval)
      }
    }
  }, [autoRedirect, hasIncompleteTasks, redirectDelay, isVisible])

  const handleDismiss = () => {
    setIsVisible(false)
    localStorage.setItem('progress-banner-dismissed', new Date().toISOString())
  }

  if (!isVisible || !hasIncompleteTasks) {
    return null
  }

  // Generate encouraging message based on progress
  let message = ''
  if (overallPercentage === 0) {
    message = `${userName}, your 90-day journey awaits! Let's get started.`
  } else if (overallPercentage < 25) {
    message = `Great start ${userName}! You're building momentum. Keep going!`
  } else if (overallPercentage < 50) {
    message = `You're making fantastic progress ${userName}! Over halfway there!`
  } else if (overallPercentage < 75) {
    message = `Amazing work ${userName}! Your first property is getting closer!`
  } else {
    message = `So close ${userName}! You're about to achieve your 90-day mission!`
  }

  // Calculate progress stats for the banner
  const progressFraction = completedTasks / totalTasks
  const encouragement = progressFraction > 0 
    ? `You've completed ${completedTasks} of ${totalTasks} tasks!`
    : `Ready to start? You have ${daysRemaining} days to complete your mission.`

  return (
    <div className="relative w-full bg-gradient-to-r from-amber-500/20 via-orange-500/15 to-amber-500/20 border-y border-amber-500/30">
      <div className="max-w-7xl mx-auto px-4 py-4 sm:py-5">
        <div className="flex items-start sm:items-center gap-4">
          {/* Icon */}
          <div className="hidden sm:flex flex-shrink-0">
            <div className="p-2.5 bg-amber-500/20 rounded-xl border border-amber-500/30">
              <Target className="h-6 w-6 text-amber-400" />
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
              <h3 className="text-sm sm:text-base font-semibold text-amber-200 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-400" />
                {message}
              </h3>
              
              {isRedirecting && (
                <span className="text-xs text-amber-300/80 animate-pulse">
                  Redirecting in {countdown}s...
                </span>
              )}
            </div>
            
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              {encouragement} Day {daysElapsed} of 90 • Week {currentWeek}
            </p>

            {/* Progress Bar */}
            <div className="mt-3 flex items-center gap-3">
              <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-amber-500 to-orange-400 rounded-full transition-all duration-500"
                  style={{ width: `${overallPercentage}%` }}
                />
              </div>
              <span className="text-xs sm:text-sm font-semibold text-amber-400 whitespace-nowrap">
                {overallPercentage}% Complete
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row items-end sm:items-center gap-2 flex-shrink-0">
            <Link href="/progress-90day">
              <Button 
                size="sm" 
                className="bg-amber-500 text-slate-950 hover:bg-amber-400 text-xs sm:text-sm whitespace-nowrap"
              >
                <TrendingUp className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
                <span className="hidden sm:inline">See Your Progress</span>
                <span className="sm:hidden">Progress</span>
              </Button>
            </Link>
            
            <button
              onClick={handleDismiss}
              className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 rounded-lg transition-colors"
              aria-label="Dismiss banner"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Animated border effect */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-amber-500/10 to-transparent animate-shimmer" 
          style={{ 
            backgroundSize: '200% 100%',
            animation: 'shimmer 3s infinite'
          }} 
        />
      </div>

      <style jsx>{`
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  )
}
