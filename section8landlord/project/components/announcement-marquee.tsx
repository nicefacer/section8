'use client'

import { useState, useEffect } from 'react'
import { X, Bell } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

type Announcement = {
  id: string
  subject: string
  description: string
  createdAt: string
}

export function AnnouncementMarquee() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null)
  const [isHovered, setIsHovered] = useState(false)
  const [dismissedAnnouncements, setDismissedAnnouncements] = useState<string[]>([])

  useEffect(() => {
    fetchAnnouncements()
    // Load dismissed announcements from localStorage
    const dismissed = localStorage.getItem('dismissedAnnouncements')
    if (dismissed) {
      setDismissedAnnouncements(JSON.parse(dismissed))
    }
  }, [])

  const fetchAnnouncements = async () => {
    try {
      const response = await fetch('/api/admin/announcements')
      const data = await response.json()
      if (data.announcements) {
        // Only show announcements from the last 3 days
        const recentAnnouncements = data.announcements.filter((a: Announcement) => {
          const announcementDate = new Date(a.createdAt)
          const threeDaysAgo = new Date()
          threeDaysAgo.setDate(threeDaysAgo.getDate() - 3)
          return announcementDate > threeDaysAgo
        })
        setAnnouncements(recentAnnouncements)
      }
    } catch (error) {
      console.error('Failed to fetch announcements:', error)
    }
  }

  const dismissAnnouncement = (id: string) => {
    const newDismissed = [...dismissedAnnouncements, id]
    setDismissedAnnouncements(newDismissed)
    localStorage.setItem('dismissedAnnouncements', JSON.stringify(newDismissed))
  }

  const activeAnnouncements = announcements.filter(a => !dismissedAnnouncements.includes(a.id))

  if (activeAnnouncements.length === 0) {
    return null
  }

  return (
    <>
      <div 
        className="bg-gradient-to-r from-amber-500 to-orange-600 text-white py-3 overflow-hidden relative group"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <button
          onClick={() => {
            activeAnnouncements.forEach(a => dismissAnnouncement(a.id))
          }}
          className="absolute right-4 top-1/2 -translate-y-1/2 z-10 hover:bg-white/20 rounded-full p-1 transition-colors"
          aria-label="Dismiss all announcements"
        >
          <X className="h-4 w-4" />
        </button>

        <div className={`flex gap-8 ${isHovered ? '' : 'animate-marquee'}`}>
          {/* Duplicate announcements for continuous scroll */}
          {[...activeAnnouncements, ...activeAnnouncements].map((announcement, index) => (
            <button
              key={`${announcement.id}-${index}`}
              onClick={() => setSelectedAnnouncement(announcement)}
              className="flex items-center gap-3 px-4 hover:bg-white/10 rounded-lg transition-all whitespace-nowrap group/item"
            >
              <Bell className="h-5 w-5 flex-shrink-0 animate-pulse" />
              <div className="flex items-center gap-2">
                <span className="font-bold">📢 ANNOUNCEMENT:</span>
                <span className="font-semibold">{announcement.subject.replace('📢 ', '')}</span>
                <span className="text-white/80 group-hover/item:text-white text-sm">Click to read more →</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Announcement Details Modal */}
      <Dialog open={!!selectedAnnouncement} onOpenChange={() => setSelectedAnnouncement(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-amber-600" />
              {selectedAnnouncement?.subject.replace('📢 ', '')}
            </DialogTitle>
            <DialogDescription>
              {selectedAnnouncement && new Date(selectedAnnouncement.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </DialogDescription>
          </DialogHeader>
          
          {selectedAnnouncement && (
            <div className="space-y-4">
              <div className="prose dark:prose-invert max-w-none">
                <p className="text-base leading-relaxed whitespace-pre-wrap">
                  {selectedAnnouncement.description}
                </p>
              </div>

              <div className="flex gap-2 pt-4 border-t">
                <Button 
                  className="flex-1" 
                  variant="outline"
                  onClick={() => {
                    dismissAnnouncement(selectedAnnouncement.id)
                    setSelectedAnnouncement(null)
                  }}
                >
                  Dismiss
                </Button>
                <Button 
                  className="flex-1"
                  onClick={() => setSelectedAnnouncement(null)}
                >
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
