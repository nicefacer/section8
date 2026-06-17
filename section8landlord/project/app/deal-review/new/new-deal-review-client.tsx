'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { NavHeader } from '@/components/nav-header'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  ArrowLeft,
  ArrowRight,
  Upload,
  CheckCircle2,
  Camera,
  Video,
  X,
  AlertCircle,
  Loader2,
} from 'lucide-react'

type Step = 'property' | 'checklist' | 'media' | 'review'

const REQUIRED_PHOTO_SLOTS = [
  { slot: 'EXTERIOR_FRONT', label: 'Exterior — Front', icon: Camera },
  { slot: 'EXTERIOR_BACK', label: 'Exterior — Back', icon: Camera },
  { slot: 'KITCHEN', label: 'Kitchen', icon: Camera },
  { slot: 'BATHROOM', label: 'Bathroom', icon: Camera },
  { slot: 'ELECTRICAL_PANEL', label: 'Electrical Panel', icon: Camera },
] as const

const REQUIRED_VIDEO_SLOT = { slot: 'WALKTHROUGH_VIDEO', label: 'Walkthrough Video', icon: Video } as const

/**
 * Representative HQS-aligned checklist. The full 47-point list is part of the
 * student's course materials; this is the structured questionnaire we score on.
 */
const CHECKLIST_GROUPS = [
  {
    name: 'Safety',
    items: [
      { id: 'smoke_detectors', label: 'Smoke detectors installed on every level' },
      { id: 'co_detectors', label: 'CO detectors on every level with combustion appliances' },
      { id: 'fire_extinguisher', label: 'Fire extinguisher in kitchen' },
      { id: 'gfci_outlets', label: 'GFCI outlets in kitchen and bathrooms' },
      { id: 'handrails', label: 'Handrails on stairs with 4+ steps' },
      { id: 'window_locks', label: 'All exterior windows operate and lock' },
      { id: 'door_locks', label: 'All exterior doors lock' },
    ],
  },
  {
    name: 'Plumbing & Water',
    items: [
      { id: 'no_leaks', label: 'No active plumbing leaks' },
      { id: 'hot_water', label: 'Hot water available at all fixtures' },
      { id: 'water_pressure', label: 'Adequate water pressure' },
      { id: 'toilet_secure', label: 'Toilet is securely fastened to floor' },
    ],
  },
  {
    name: 'Electrical',
    items: [
      { id: 'panel_labeled', label: 'Electrical panel breakers labeled' },
      { id: 'no_exposed_wiring', label: 'No exposed wiring' },
      { id: 'outlet_covers', label: 'All outlets have covers' },
      { id: 'lights_work', label: 'All lights function' },
    ],
  },
  {
    name: 'Structure',
    items: [
      { id: 'roof_intact', label: 'Roof appears intact (no obvious sagging or holes)' },
      { id: 'no_water_damage', label: 'No active water damage on ceilings or walls' },
      { id: 'floor_stable', label: 'Floors stable, no soft spots' },
      { id: 'foundation_visible_ok', label: 'Foundation visible and free of major cracks' },
      { id: 'no_lead_paint_concern', label: 'No peeling/chipping paint (lead concern if pre-1978)' },
    ],
  },
  {
    name: 'HVAC & Appliances',
    items: [
      { id: 'heat_works', label: 'Heat source operates' },
      { id: 'stove_works', label: 'Stove and oven operate' },
      { id: 'fridge_present', label: 'Refrigerator present' },
      { id: 'no_pest_evidence', label: 'No visible pest infestation' },
    ],
  },
  {
    name: 'Section 8 Specific',
    items: [
      { id: 'separate_bedrooms', label: 'Each bedroom has window, closet, and door' },
      { id: 'min_sqft', label: 'Bedrooms meet 70 sqft minimum (HUD)' },
      { id: 'no_rentcontrol_issue', label: 'No active rent-control or zoning conflict' },
      { id: 'tenant_friendly_layout', label: 'Layout reasonable for family Section 8 use' },
    ],
  },
] as const

type MediaItem = { id: string; slot: string; fileUrl: string; fileName: string }

export function NewDealReviewClient() {
  const router = useRouter()
  const [step, setStep] = useState<Step>('property')
  const [reviewId, setReviewId] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [uploading, setUploading] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([])

  // Property form state
  const [property, setProperty] = useState({
    propertyAddress: '',
    city: '',
    state: '',
    zipCode: '',
    askingPrice: '',
    estimatedRehab: '',
    estimatedFmr: '',
    propertyType: 'single-family',
    bedrooms: '',
    bathrooms: '',
    squareFootage: '',
    yearBuilt: '',
    currentCondition: 'FAIR' as 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR',
    additionalNotes: '',
  })

  // Checklist state
  const [checklist, setChecklist] = useState<Record<string, boolean>>({})

  function toggleCheck(id: string) {
    setChecklist((c) => ({ ...c, [id]: !c[id] }))
  }

  // ── Step 1 → Step 2: create DRAFT, advance ────────────────────────────
  async function createDraftAndAdvance() {
    setError(null)
    if (!property.propertyAddress || !property.city || !property.state || !property.askingPrice) {
      setError('Please fill in address, city, state, and asking price.')
      return
    }
    setSubmitting(true)
    try {
      const res = await fetch('/api/deal-review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...property,
          askingPrice: Number(property.askingPrice),
          estimatedRehab: property.estimatedRehab ? Number(property.estimatedRehab) : null,
          estimatedFmr: property.estimatedFmr ? Number(property.estimatedFmr) : null,
          bedrooms: property.bedrooms ? Number(property.bedrooms) : null,
          bathrooms: property.bathrooms ? Number(property.bathrooms) : null,
          squareFootage: property.squareFootage ? Number(property.squareFootage) : null,
          yearBuilt: property.yearBuilt ? Number(property.yearBuilt) : null,
          state: property.state.toUpperCase(),
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to create draft')
      setReviewId(data.review.id)
      setStep('checklist')
    } catch (e: any) {
      setError(e.message)
    } finally {
      setSubmitting(false)
    }
  }

  // ── Step 2 → Step 3: persist checklist, advance ───────────────────────
  async function saveChecklistAndAdvance() {
    if (!reviewId) return
    setError(null)
    setSubmitting(true)
    try {
      const res = await fetch(`/api/deal-review/${reviewId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update',
          patch: { conditionChecklist: checklist },
        }),
      })
      if (!res.ok) {
        const d = await res.json().catch(() => ({}))
        throw new Error(d.error || 'Failed to save checklist')
      }
      setStep('media')
    } catch (e: any) {
      setError(e.message)
    } finally {
      setSubmitting(false)
    }
  }

  // ── Media upload ──────────────────────────────────────────────────────
  async function uploadMedia(slot: string, file: File) {
    if (!reviewId) return
    setUploading(slot)
    setError(null)
    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('slot', slot)
      const res = await fetch(`/api/deal-review/${reviewId}/media`, {
        method: 'POST',
        body: fd,
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Upload failed')
      setMediaItems((prev) => {
        // Replace existing items for required slots; append for EXTRA_PHOTO
        const filtered =
          slot === 'EXTRA_PHOTO' ? prev : prev.filter((m) => m.slot !== slot)
        return [...filtered, data.media]
      })
    } catch (e: any) {
      setError(e.message)
    } finally {
      setUploading(null)
    }
  }

  async function deleteMedia(mediaId: string) {
    if (!reviewId) return
    try {
      await fetch(`/api/deal-review/${reviewId}/media?mediaId=${mediaId}`, { method: 'DELETE' })
      setMediaItems((prev) => prev.filter((m) => m.id !== mediaId))
    } catch (e: any) {
      setError(e.message)
    }
  }

  const allRequiredFilled =
    REQUIRED_PHOTO_SLOTS.every((s) => mediaItems.some((m) => m.slot === s.slot)) &&
    mediaItems.some((m) => m.slot === REQUIRED_VIDEO_SLOT.slot)

  // ── Final submit ──────────────────────────────────────────────────────
  async function finalSubmit() {
    if (!reviewId) return
    setError(null)
    setSubmitting(true)
    try {
      const res = await fetch(`/api/deal-review/${reviewId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'submit' }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Submission failed')
      router.push(`/deal-review/${reviewId}`)
    } catch (e: any) {
      setError(e.message)
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <NavHeader />

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <Link
          href="/deal-review"
          className="inline-flex items-center text-sm text-slate-400 hover:text-yellow-400 mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to Deal Reviews
        </Link>

        <h1 className="text-3xl md:text-4xl font-black text-white mb-2">New Deal Review</h1>
        <p className="text-slate-400 mb-8">
          We score on PHA demand, cash flow, condition, and waitlist. Required media has to be
          complete — we won't pass partial submissions to our review team.
        </p>

        <Stepper step={step} />

        {error && (
          <Card className="bg-red-900/30 border-red-500/40 p-4 mt-6">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-red-400 mt-0.5" />
              <div className="text-sm text-red-100">{error}</div>
            </div>
          </Card>
        )}

        <div className="mt-8">
          {step === 'property' && (
            <PropertyStep
              value={property}
              onChange={(patch) => setProperty({ ...property, ...patch })}
              onNext={createDraftAndAdvance}
              submitting={submitting}
            />
          )}

          {step === 'checklist' && (
            <ChecklistStep
              value={checklist}
              onToggle={toggleCheck}
              onBack={() => setStep('property')}
              onNext={saveChecklistAndAdvance}
              submitting={submitting}
            />
          )}

          {step === 'media' && (
            <MediaStep
              mediaItems={mediaItems}
              uploading={uploading}
              onUpload={uploadMedia}
              onDelete={deleteMedia}
              onBack={() => setStep('checklist')}
              onNext={() => setStep('review')}
              allRequiredFilled={allRequiredFilled}
            />
          )}

          {step === 'review' && (
            <ReviewStep
              property={property}
              mediaItems={mediaItems}
              checklist={checklist}
              onBack={() => setStep('media')}
              onSubmit={finalSubmit}
              submitting={submitting}
            />
          )}
        </div>
      </main>
    </div>
  )
}

// ──────────────────────────────────────────────────────────────────────────
// Stepper
// ──────────────────────────────────────────────────────────────────────────

function Stepper({ step }: { step: Step }) {
  const steps: { key: Step; label: string }[] = [
    { key: 'property', label: 'Property' },
    { key: 'checklist', label: 'Condition' },
    { key: 'media', label: 'Media' },
    { key: 'review', label: 'Submit' },
  ]
  const idx = steps.findIndex((s) => s.key === step)
  return (
    <div className="flex items-center gap-2 mt-2">
      {steps.map((s, i) => (
        <div key={s.key} className="flex items-center gap-2">
          <div
            className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
              i < idx
                ? 'bg-emerald-500 text-white'
                : i === idx
                  ? 'bg-yellow-500 text-slate-900'
                  : 'bg-slate-700 text-slate-400'
            }`}
          >
            {i < idx ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
          </div>
          <span
            className={`text-sm font-medium ${
              i === idx ? 'text-white' : 'text-slate-500'
            }`}
          >
            {s.label}
          </span>
          {i < steps.length - 1 && <span className="w-8 h-px bg-slate-700 mx-2" />}
        </div>
      ))}
    </div>
  )
}

// ──────────────────────────────────────────────────────────────────────────
// Step 1: Property details
// ──────────────────────────────────────────────────────────────────────────

function PropertyStep({
  value,
  onChange,
  onNext,
  submitting,
}: {
  value: any
  onChange: (patch: any) => void
  onNext: () => void
  submitting: boolean
}) {
  return (
    <Card className="bg-slate-800/60 border-slate-700 p-6 space-y-6">
      <h2 className="text-xl font-bold text-white">Property details</h2>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <Label>Property address *</Label>
          <Input
            value={value.propertyAddress}
            onChange={(e) => onChange({ propertyAddress: e.target.value })}
            placeholder="123 Main Street"
            className="mt-1 bg-slate-900 border-slate-700"
          />
        </div>
        <div>
          <Label>City *</Label>
          <Input
            value={value.city}
            onChange={(e) => onChange({ city: e.target.value })}
            className="mt-1 bg-slate-900 border-slate-700"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>State *</Label>
            <Input
              value={value.state}
              onChange={(e) => onChange({ state: e.target.value.toUpperCase() })}
              maxLength={2}
              className="mt-1 bg-slate-900 border-slate-700 uppercase"
              placeholder="OH"
            />
          </div>
          <div>
            <Label>ZIP</Label>
            <Input
              value={value.zipCode}
              onChange={(e) => onChange({ zipCode: e.target.value })}
              className="mt-1 bg-slate-900 border-slate-700"
            />
          </div>
        </div>

        <div>
          <Label>Asking price * ($)</Label>
          <Input
            type="number"
            value={value.askingPrice}
            onChange={(e) => onChange({ askingPrice: e.target.value })}
            className="mt-1 bg-slate-900 border-slate-700"
          />
        </div>
        <div>
          <Label>Estimated rehab ($)</Label>
          <Input
            type="number"
            value={value.estimatedRehab}
            onChange={(e) => onChange({ estimatedRehab: e.target.value })}
            className="mt-1 bg-slate-900 border-slate-700"
          />
        </div>
        <div>
          <Label>Estimated monthly FMR ($)</Label>
          <Input
            type="number"
            value={value.estimatedFmr}
            onChange={(e) => onChange({ estimatedFmr: e.target.value })}
            className="mt-1 bg-slate-900 border-slate-700"
          />
        </div>

        <div>
          <Label>Property type</Label>
          <Select value={value.propertyType} onValueChange={(v) => onChange({ propertyType: v })}>
            <SelectTrigger className="mt-1 bg-slate-900 border-slate-700">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="single-family">Single Family</SelectItem>
              <SelectItem value="duplex">Duplex</SelectItem>
              <SelectItem value="triplex">Triplex</SelectItem>
              <SelectItem value="fourplex">Fourplex</SelectItem>
              <SelectItem value="condo">Condo</SelectItem>
              <SelectItem value="townhouse">Townhouse</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <Label>Beds</Label>
            <Input
              type="number"
              value={value.bedrooms}
              onChange={(e) => onChange({ bedrooms: e.target.value })}
              className="mt-1 bg-slate-900 border-slate-700"
            />
          </div>
          <div>
            <Label>Baths</Label>
            <Input
              type="number"
              step="0.5"
              value={value.bathrooms}
              onChange={(e) => onChange({ bathrooms: e.target.value })}
              className="mt-1 bg-slate-900 border-slate-700"
            />
          </div>
          <div>
            <Label>Year</Label>
            <Input
              type="number"
              value={value.yearBuilt}
              onChange={(e) => onChange({ yearBuilt: e.target.value })}
              className="mt-1 bg-slate-900 border-slate-700"
            />
          </div>
        </div>

        <div>
          <Label>Square footage</Label>
          <Input
            type="number"
            value={value.squareFootage}
            onChange={(e) => onChange({ squareFootage: e.target.value })}
            className="mt-1 bg-slate-900 border-slate-700"
          />
        </div>
        <div>
          <Label>Current condition</Label>
          <Select value={value.currentCondition} onValueChange={(v) => onChange({ currentCondition: v })}>
            <SelectTrigger className="mt-1 bg-slate-900 border-slate-700">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="EXCELLENT">Excellent — Move-in ready</SelectItem>
              <SelectItem value="GOOD">Good — Minor updates</SelectItem>
              <SelectItem value="FAIR">Fair — Moderate rehab</SelectItem>
              <SelectItem value="POOR">Poor — Major rehab</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="md:col-span-2">
          <Label>Additional notes</Label>
          <Textarea
            rows={3}
            value={value.additionalNotes}
            onChange={(e) => onChange({ additionalNotes: e.target.value })}
            className="mt-1 bg-slate-900 border-slate-700"
            placeholder="Anything specific you want our reviewer to focus on?"
          />
        </div>
      </div>

      <div className="flex justify-end pt-4">
        <Button
          onClick={onNext}
          disabled={submitting}
          size="lg"
          className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-bold"
        >
          {submitting ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <ArrowRight className="w-4 h-4 mr-2" />
          )}
          Save & Continue
        </Button>
      </div>
    </Card>
  )
}

// ──────────────────────────────────────────────────────────────────────────
// Step 2: Condition checklist
// ──────────────────────────────────────────────────────────────────────────

function ChecklistStep({
  value,
  onToggle,
  onBack,
  onNext,
  submitting,
}: {
  value: Record<string, boolean>
  onToggle: (id: string) => void
  onBack: () => void
  onNext: () => void
  submitting: boolean
}) {
  const totalItems = CHECKLIST_GROUPS.reduce((s, g) => s + g.items.length, 0)
  const checked = Object.values(value).filter(Boolean).length

  return (
    <Card className="bg-slate-800/60 border-slate-700 p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">Condition checklist</h2>
        <Badge className="bg-slate-700 text-slate-200">
          {checked} / {totalItems}
        </Badge>
      </div>

      <p className="text-sm text-slate-400">
        Tick everything that applies. Honesty matters here — your review quality depends on it.
      </p>

      <div className="space-y-6">
        {CHECKLIST_GROUPS.map((group) => (
          <div key={group.name}>
            <h3 className="text-sm font-bold text-yellow-400 uppercase tracking-wide mb-3">
              {group.name}
            </h3>
            <div className="space-y-2">
              {group.items.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => onToggle(item.id)}
                  className={`w-full text-left flex items-start gap-3 p-3 rounded-lg border transition ${
                    value[item.id]
                      ? 'bg-emerald-500/10 border-emerald-500/40'
                      : 'bg-slate-900 border-slate-700 hover:border-slate-500'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded mt-0.5 flex items-center justify-center flex-shrink-0 ${
                      value[item.id] ? 'bg-emerald-500' : 'bg-slate-700'
                    }`}
                  >
                    {value[item.id] && <CheckCircle2 className="w-4 h-4 text-white" />}
                  </div>
                  <span className="text-sm text-slate-100">{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-between pt-4">
        <Button onClick={onBack} variant="outline" className="border-slate-600">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <Button
          onClick={onNext}
          disabled={submitting}
          size="lg"
          className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-bold"
        >
          {submitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
          Save & Continue
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </Card>
  )
}

// ──────────────────────────────────────────────────────────────────────────
// Step 3: Media uploads
// ──────────────────────────────────────────────────────────────────────────

function MediaStep({
  mediaItems,
  uploading,
  onUpload,
  onDelete,
  onBack,
  onNext,
  allRequiredFilled,
}: {
  mediaItems: MediaItem[]
  uploading: string | null
  onUpload: (slot: string, file: File) => Promise<void>
  onDelete: (id: string) => Promise<void>
  onBack: () => void
  onNext: () => void
  allRequiredFilled: boolean
}) {
  return (
    <Card className="bg-slate-800/60 border-slate-700 p-6 space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">Required media</h2>
        <p className="text-sm text-slate-400 mt-1">
          5 photos + 1 walkthrough video. These are required — incomplete submissions are returned
          with a 14-day revision window (and don't burn a quota slot).
        </p>
      </div>

      <div>
        <h3 className="text-sm font-bold text-yellow-400 uppercase tracking-wide mb-3">Photos</h3>
        <div className="grid md:grid-cols-2 gap-3">
          {REQUIRED_PHOTO_SLOTS.map((slot) => (
            <MediaSlot
              key={slot.slot}
              slot={slot.slot}
              label={slot.label}
              accept="image/*"
              media={mediaItems.find((m) => m.slot === slot.slot) || null}
              uploading={uploading === slot.slot}
              onUpload={(f) => onUpload(slot.slot, f)}
              onDelete={onDelete}
            />
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-bold text-yellow-400 uppercase tracking-wide mb-3">Walkthrough Video</h3>
        <MediaSlot
          slot={REQUIRED_VIDEO_SLOT.slot}
          label={REQUIRED_VIDEO_SLOT.label}
          accept="video/*"
          media={mediaItems.find((m) => m.slot === REQUIRED_VIDEO_SLOT.slot) || null}
          uploading={uploading === REQUIRED_VIDEO_SLOT.slot}
          onUpload={(f) => onUpload(REQUIRED_VIDEO_SLOT.slot, f)}
          onDelete={onDelete}
          isVideo
        />
      </div>

      <div>
        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wide mb-3">
          Optional — Additional Photos (up to 10)
        </h3>
        <ExtraPhotosUploader
          mediaItems={mediaItems.filter((m) => m.slot === 'EXTRA_PHOTO')}
          uploading={uploading === 'EXTRA_PHOTO'}
          onUpload={(f) => onUpload('EXTRA_PHOTO', f)}
          onDelete={onDelete}
        />
      </div>

      <div className="flex justify-between pt-4">
        <Button onClick={onBack} variant="outline" className="border-slate-600">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <Button
          onClick={onNext}
          disabled={!allRequiredFilled}
          size="lg"
          className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-bold disabled:opacity-50"
        >
          {allRequiredFilled ? 'Continue to Submit' : 'Upload all required media'}
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </Card>
  )
}

function MediaSlot({
  slot,
  label,
  accept,
  media,
  uploading,
  onUpload,
  onDelete,
  isVideo = false,
}: {
  slot: string
  label: string
  accept: string
  media: MediaItem | null
  uploading: boolean
  onUpload: (f: File) => Promise<void>
  onDelete: (id: string) => Promise<void>
  isVideo?: boolean
}) {
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <div
      className={`p-4 rounded-lg border ${
        media ? 'bg-emerald-500/5 border-emerald-500/30' : 'bg-slate-900 border-slate-700'
      }`}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          {media ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          ) : isVideo ? (
            <Video className="w-4 h-4 text-slate-400" />
          ) : (
            <Camera className="w-4 h-4 text-slate-400" />
          )}
          <span className="text-sm font-medium text-white">{label}</span>
        </div>
        {media && (
          <button
            type="button"
            onClick={() => onDelete(media.id)}
            className="text-slate-500 hover:text-red-400"
            aria-label="Remove"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {media ? (
        <p className="text-xs text-slate-400 truncate">{media.fileName}</p>
      ) : (
        <>
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) onUpload(f)
              e.target.value = ''
            }}
          />
          <Button
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            variant="outline"
            size="sm"
            className="w-full border-slate-600"
          >
            {uploading ? (
              <Loader2 className="w-3 h-3 mr-2 animate-spin" />
            ) : (
              <Upload className="w-3 h-3 mr-2" />
            )}
            {uploading ? 'Uploading…' : `Upload ${isVideo ? 'video' : 'photo'}`}
          </Button>
        </>
      )}
    </div>
  )
}

function ExtraPhotosUploader({
  mediaItems,
  uploading,
  onUpload,
  onDelete,
}: {
  mediaItems: MediaItem[]
  uploading: boolean
  onUpload: (f: File) => Promise<void>
  onDelete: (id: string) => Promise<void>
}) {
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <div>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-3">
        {mediaItems.map((m) => (
          <div key={m.id} className="relative bg-slate-900 border border-slate-700 rounded-lg p-2">
            <button
              type="button"
              onClick={() => onDelete(m.id)}
              className="absolute top-1 right-1 bg-slate-800 rounded-full p-1 text-slate-400 hover:text-red-400"
              aria-label="Remove"
            >
              <X className="w-3 h-3" />
            </button>
            <Camera className="w-6 h-6 text-slate-500 mx-auto mb-1" />
            <p className="text-[10px] text-slate-400 text-center truncate">{m.fileName}</p>
          </div>
        ))}
      </div>

      {mediaItems.length < 10 && (
        <>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) onUpload(f)
              e.target.value = ''
            }}
          />
          <Button
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            variant="outline"
            size="sm"
            className="border-slate-600"
          >
            {uploading ? (
              <Loader2 className="w-3 h-3 mr-2 animate-spin" />
            ) : (
              <Upload className="w-3 h-3 mr-2" />
            )}
            Add another photo ({mediaItems.length} / 10)
          </Button>
        </>
      )}
    </div>
  )
}

// ──────────────────────────────────────────────────────────────────────────
// Step 4: Review & submit
// ──────────────────────────────────────────────────────────────────────────

function ReviewStep({
  property,
  mediaItems,
  checklist,
  onBack,
  onSubmit,
  submitting,
}: {
  property: any
  mediaItems: MediaItem[]
  checklist: Record<string, boolean>
  onBack: () => void
  onSubmit: () => void
  submitting: boolean
}) {
  const totalItems = CHECKLIST_GROUPS.reduce((s, g) => s + g.items.length, 0)
  const checked = Object.values(checklist).filter(Boolean).length

  return (
    <Card className="bg-slate-800/60 border-slate-700 p-6 space-y-6">
      <h2 className="text-xl font-bold text-white">Review & submit</h2>

      <div className="grid md:grid-cols-3 gap-4 text-sm">
        <Stat label="Property" value={`${property.propertyAddress}, ${property.city}, ${property.state}`} />
        <Stat label="Asking" value={`$${Number(property.askingPrice).toLocaleString()}`} />
        <Stat label="Condition" value={property.currentCondition} />
        <Stat label="Photos uploaded" value={String(mediaItems.filter((m) => m.slot !== 'WALKTHROUGH_VIDEO').length)} />
        <Stat label="Walkthrough video" value={mediaItems.some((m) => m.slot === 'WALKTHROUGH_VIDEO') ? 'Yes' : 'No'} />
        <Stat label="Checklist" value={`${checked} / ${totalItems}`} />
      </div>

      <Card className="bg-amber-500/10 border-amber-500/40 p-4">
        <p className="text-sm text-slate-100">
          Submitting consumes <strong>1 of your 3 monthly review slots</strong> — unless your
          submission is incomplete, in which case it bounces back to you with a 14-day revision
          window at no quota cost.
        </p>
      </Card>

      <div className="flex justify-between pt-4">
        <Button onClick={onBack} variant="outline" className="border-slate-600">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <Button
          onClick={onSubmit}
          disabled={submitting}
          size="lg"
          className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold"
        >
          {submitting ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <CheckCircle2 className="w-4 h-4 mr-2" />
          )}
          Submit for Review
        </Button>
      </div>
    </Card>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-slate-900/50 rounded-lg p-3">
      <div className="text-xs text-slate-500 uppercase tracking-wide">{label}</div>
      <div className="text-sm text-white font-semibold mt-1 truncate">{value}</div>
    </div>
  )
}
