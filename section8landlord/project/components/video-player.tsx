'use client'

import { useRef, useEffect, useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Settings,
} from 'lucide-react'

type Props = {
  videoUrl: string
  lessonId: string
  lastPosition: number
}

function extractYouTubeId(url: string): string | null {
  if (!url) return null

  // Accepts common YouTube URL formats:
  // watch?v=ID, youtu.be/ID, /embed/ID, /shorts/ID, /live/ID
  try {
    const parsed = new URL(url)
    const host = parsed.hostname.replace(/^www\./, '')

    if (host === 'youtu.be') {
      const id = parsed.pathname.split('/').filter(Boolean)[0]
      return id && id.length === 11 ? id : null
    }

    if (host.endsWith('youtube.com') || host === 'youtube-nocookie.com') {
      const watchId = parsed.searchParams.get('v')
      if (watchId && watchId.length === 11) return watchId

      const pathParts = parsed.pathname.split('/').filter(Boolean)
      const marker = pathParts[0]
      if (marker === 'embed' || marker === 'shorts' || marker === 'live') {
        const id = pathParts[1]
        return id && id.length === 11 ? id : null
      }
    }
  } catch {
    // Fall through to regex fallback for non-URL inputs.
  }

  const fallback = url.match(/([a-zA-Z0-9_-]{11})/)
  return fallback ? fallback[1] : null
}

export function VideoPlayer({ videoUrl, lessonId, lastPosition }: Props) {
  const youtubeId = extractYouTubeId(videoUrl)

  if (youtubeId) {
    // YouTube embed with progress tracking via postMessage API
    return <YouTubePlayer youtubeId={youtubeId} lessonId={lessonId} lastPosition={lastPosition} />
  }

  // Fallback: native video for non-YouTube URLs
  return <NativeVideoPlayer videoUrl={videoUrl} lessonId={lessonId} lastPosition={lastPosition} />
}

function YouTubePlayer({ youtubeId, lessonId, lastPosition }: { youtubeId: string; lessonId: string; lastPosition: number }) {
  const [showBlocker, setShowBlocker] = useState(false)
  const startParam = lastPosition > 0 ? `&start=${Math.floor(lastPosition)}` : ''
  // Use youtube-nocookie.com for privacy-enhanced mode
  // Parameters:
  // - rel=0: Don't show related videos from other channels
  // - modestbranding=1: Minimal YouTube branding
  // - disablekb=1: Disable keyboard controls (prevents seeking shortcuts)
  // - fs=1: Allow fullscreen
  // - iv_load_policy=3: Hide video annotations
  // - showinfo=0: Hide video title/uploader (deprecated but still helps)
  // - controls=1: Show controls but YouTube handles them
  const embedUrl = `https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0&modestbranding=1${startParam}&enablejsapi=1&disablekb=1&fs=1&iv_load_policy=3&playsinline=1`

  return (
    <Card className="overflow-hidden">
      <div className="relative bg-black aspect-video" onContextMenu={(e) => e.preventDefault()}>
        <iframe
          src={embedUrl}
          title="Lesson Video"
          allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
          className="w-full h-full"
          referrerPolicy="strict-origin-when-cross-origin"
          sandbox="allow-scripts allow-same-origin allow-presentation"
        />

        {/* Tuned hotspot over the Watch on YouTube text/button area */}
        <button
          type="button"
          aria-label="Block Watch on YouTube navigation"
          className="absolute z-20 bg-transparent focus:outline-none bottom-[6px] right-[40px] h-[24px] w-[88px] sm:bottom-[8px] sm:right-[48px] sm:h-[26px] sm:w-[102px] md:bottom-[8px] md:right-[52px] md:h-[28px] md:w-[112px] lg:bottom-[10px] lg:right-[56px] lg:h-[30px] lg:w-[120px]"
          onClick={() => setShowBlocker(true)}
        />

        {/* Secondary hotspot over YouTube icon area for mobile/compact controls */}
        <button
          type="button"
          aria-label="Block YouTube icon navigation"
          className="absolute z-20 bg-transparent focus:outline-none bottom-[6px] right-[8px] h-[24px] w-[26px] sm:bottom-[8px] sm:right-[10px] sm:h-[26px] sm:w-[28px] md:bottom-[8px] md:right-[12px] md:h-[28px] md:w-[30px]"
          onClick={() => setShowBlocker(true)}
        />
      </div>

      {/* YouTube Navigation Blocker Modal */}
      {showBlocker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-8 max-w-md mx-4 text-center shadow-2xl border border-slate-200 dark:border-slate-700">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
              <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
              Oh Sorry!
            </h3>
            <p className="text-slate-600 dark:text-slate-400 mb-6">
              Oh Sorry, This Video is not own by yotube, pls, close me.
            </p>
            <Button
              onClick={() => setShowBlocker(false)}
              className="w-full py-3 px-6 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-cyan-700 transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              Close
            </Button>
          </div>
        </div>
      )}
    </Card>
  )
}
function NativeVideoPlayer({ videoUrl, lessonId, lastPosition }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(1)
  const [muted, setMuted] = useState(false)
  const [playbackRate, setPlaybackRate] = useState(1)
  const [showSettings, setShowSettings] = useState(false)
  const [maxWatchedTime, setMaxWatchedTime] = useState(0)

  useEffect(() => {
    // Resume from last position
    if (videoRef.current && lastPosition > 0) {
      videoRef.current.currentTime = lastPosition
      setMaxWatchedTime(lastPosition)
    }
  }, [lastPosition])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const handleTimeUpdate = () => {
      setCurrentTime(video.currentTime)
      // Track the furthest point watched (for seeking restriction)
      setMaxWatchedTime(prev => Math.max(prev, video.currentTime))

      // Save progress every 5 seconds
      if (Math.floor(video.currentTime) % 5 === 0) {
        saveProgress(video.currentTime)
      }
    }

    const handleLoadedMetadata = () => {
      setDuration(video.duration)
    }

    // Prevent seeking beyond watched content
    const handleSeeking = () => {
      if (video.currentTime > maxWatchedTime + 1) {
        video.currentTime = maxWatchedTime
      }
    }

    video.addEventListener('timeupdate', handleTimeUpdate)
    video.addEventListener('loadedmetadata', handleLoadedMetadata)
    video.addEventListener('seeking', handleSeeking)

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate)
      video.removeEventListener('loadedmetadata', handleLoadedMetadata)
      video.removeEventListener('seeking', handleSeeking)
      // Save progress on unmount
      saveProgress(video.currentTime)
    }
  }, [maxWatchedTime])

  const saveProgress = async (position: number) => {
    try {
      await fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lessonId,
          lastPosition: Math.floor(position),
          watchTime: Math.floor(position),
        }),
      })
    } catch (error) {
      console.error('Failed to save progress:', error)
    }
  }

  const togglePlay = () => {
    const video = videoRef.current
    if (!video) return

    if (playing) {
      video.pause()
    } else {
      video.play()
    }
    setPlaying(!playing)
  }

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const video = videoRef.current
    if (!video) return

    const time = parseFloat(e.target.value)
    // Only allow seeking to already watched content (can rewind but not skip ahead)
    const allowedTime = Math.min(time, maxWatchedTime + 1)
    video.currentTime = allowedTime
    setCurrentTime(allowedTime)
  }

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const video = videoRef.current
    if (!video) return

    const vol = parseFloat(e.target.value)
    video.volume = vol
    setVolume(vol)
    setMuted(vol === 0)
  }

  const toggleMute = () => {
    const video = videoRef.current
    if (!video) return

    video.muted = !muted
    setMuted(!muted)
  }

  const changePlaybackRate = (rate: number) => {
    const video = videoRef.current
    if (!video) return

    video.playbackRate = rate
    setPlaybackRate(rate)
    setShowSettings(false)
  }

  const toggleFullscreen = () => {
    const video = videoRef.current
    if (!video) return

    if (document.fullscreenElement) {
      document.exitFullscreen()
    } else {
      video.requestFullscreen()
    }
  }

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60)
    const seconds = Math.floor(time % 60)
    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  }

  return (
    <Card className="overflow-hidden">
      <div className="relative bg-black aspect-video">
        <video
          ref={videoRef}
          src={videoUrl}
          className="w-full h-full"
          onClick={togglePlay}
          onContextMenu={(e) => e.preventDefault()}
          controlsList="nodownload noplaybackrate"
          disablePictureInPicture
        />

        {/* Controls */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
          {/* Progress Bar */}
          <input
            type="range"
            min="0"
            max={duration || 0}
            value={currentTime}
            onChange={handleSeek}
            className="w-full mb-2 cursor-pointer"
          />

          <div className="flex items-center justify-between text-white">
            <div className="flex items-center gap-4">
              <Button
                size="icon"
                variant="ghost"
                onClick={togglePlay}
                className="text-white hover:bg-white/20"
              >
                {playing ? (
                  <Pause className="h-5 w-5" />
                ) : (
                  <Play className="h-5 w-5" />
                )}
              </Button>

              <div className="flex items-center gap-2">
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={toggleMute}
                  className="text-white hover:bg-white/20"
                >
                  {muted ? (
                    <VolumeX className="h-5 w-5" />
                  ) : (
                    <Volume2 className="h-5 w-5" />
                  )}
                </Button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={muted ? 0 : volume}
                  onChange={handleVolumeChange}
                  className="w-20 cursor-pointer"
                />
              </div>

              <span className="text-sm">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => setShowSettings(!showSettings)}
                  className="text-white hover:bg-white/20"
                >
                  <Settings className="h-5 w-5" />
                </Button>
                {showSettings && (
                  <div className="absolute bottom-full right-0 mb-2 bg-black/90 rounded-lg p-2 space-y-1">
                    <div className="text-xs text-white/70 px-2 pb-1">Speed (max 2x)</div>
                    {[0.5, 0.75, 1, 1.25, 1.5, 1.75, 2].map((rate) => (
                      <Button
                        key={rate}
                        size="sm"
                        variant="ghost"
                        onClick={() => changePlaybackRate(rate)}
                        className={`w-full justify-start text-white hover:bg-white/20 ${
                          playbackRate === rate ? 'bg-white/20' : ''
                        }`}
                      >
                        {rate}x
                      </Button>
                    ))}
                  </div>
                )}
              </div>

              <Button
                size="icon"
                variant="ghost"
                onClick={toggleFullscreen}
                className="text-white hover:bg-white/20"
              >
                <Maximize className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Card>
  )
}
