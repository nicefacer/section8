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
  const startParam = lastPosition > 0 ? `&start=${Math.floor(lastPosition)}` : ''
  const embedUrl = `https://www.youtube.com/embed/${youtubeId}?rel=0&modestbranding=1${startParam}&enablejsapi=1`

  return (
    <Card className="overflow-hidden">
      <div className="relative bg-black aspect-video">
        <iframe
          src={embedUrl}
          title="Lesson Video"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
          className="w-full h-full"
        />
      </div>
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

  useEffect(() => {
    // Resume from last position
    if (videoRef.current && lastPosition > 0) {
      videoRef.current.currentTime = lastPosition
    }
  }, [lastPosition])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const handleTimeUpdate = () => {
      setCurrentTime(video.currentTime)

      // Save progress every 5 seconds
      if (Math.floor(video.currentTime) % 5 === 0) {
        saveProgress(video.currentTime)
      }
    }

    const handleLoadedMetadata = () => {
      setDuration(video.duration)
    }

    video.addEventListener('timeupdate', handleTimeUpdate)
    video.addEventListener('loadedmetadata', handleLoadedMetadata)

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate)
      video.removeEventListener('loadedmetadata', handleLoadedMetadata)
      // Save progress on unmount
      saveProgress(video.currentTime)
    }
  }, [])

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
    video.currentTime = time
    setCurrentTime(time)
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
                    <div className="text-xs text-white/70 px-2 pb-1">Speed</div>
                    {[0.5, 1, 1.25, 1.5, 2].map((rate) => (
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
