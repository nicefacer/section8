'use client'

import { useMemo, useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  Loader2,
  XCircle,
  AlertTriangle,
  ArrowRight,
  Pencil,
} from 'lucide-react'
import { NavHeader } from '@/components/nav-header'

type Status = 'NOT_STARTED' | 'IN_PROGRESS' | 'BLOCKED' | 'DONE' | 'CANCELLED'
type Phase =
  | 'PHASE_0_FOUNDATION'
  | 'PHASE_1_FOUNDER_INDEPENDENCE'
  | 'PHASE_2_RECURRING_REVENUE'
  | 'PHASE_3_INTEGRATIONS'
  | 'PHASE_4_TAM_EXPANSION'
  | 'PHASE_5_EXIT_DOCS'
  | 'PHASE_6_OUTREACH'
  | 'CROSS_CUTTING'

interface OfflineTask {
  id: string
  phase: Phase
  title: string
  description: string | null
  status: Status
  owner: string | null
  dueDate: string | null
  notes: string | null
  orderIndex: number
}

const PHASE_DISPLAY: Record<Phase, { label: string; color: string }> = {
  PHASE_0_FOUNDATION: { label: 'Phase 0 — Foundation', color: 'bg-blue-500' },
  PHASE_1_FOUNDER_INDEPENDENCE: { label: 'Phase 1 — Founder Independence', color: 'bg-purple-500' },
  PHASE_2_RECURRING_REVENUE: { label: 'Phase 2 — Recurring Revenue', color: 'bg-emerald-500' },
  PHASE_3_INTEGRATIONS: { label: 'Phase 3 — Integrations', color: 'bg-amber-500' },
  PHASE_4_TAM_EXPANSION: { label: 'Phase 4 — TAM Expansion', color: 'bg-cyan-500' },
  PHASE_5_EXIT_DOCS: { label: 'Phase 5 — Exit Docs', color: 'bg-rose-500' },
  PHASE_6_OUTREACH: { label: 'Phase 6 — Outreach', color: 'bg-orange-500' },
  CROSS_CUTTING: { label: 'Cross-Cutting', color: 'bg-slate-500' },
}

const STATUS_COLUMNS: Status[] = ['NOT_STARTED', 'IN_PROGRESS', 'BLOCKED', 'DONE']

const STATUS_DISPLAY: Record<Status, { label: string; icon: any; tone: string }> = {
  NOT_STARTED: { label: 'Not Started', icon: Circle, tone: 'text-slate-400' },
  IN_PROGRESS: { label: 'In Progress', icon: Loader2, tone: 'text-blue-400' },
  BLOCKED: { label: 'Blocked', icon: AlertTriangle, tone: 'text-amber-400' },
  DONE: { label: 'Done', icon: CheckCircle2, tone: 'text-emerald-400' },
  CANCELLED: { label: 'Cancelled', icon: XCircle, tone: 'text-rose-400' },
}

const NEXT_STATUS: Record<Status, Status | null> = {
  NOT_STARTED: 'IN_PROGRESS',
  IN_PROGRESS: 'DONE',
  BLOCKED: 'IN_PROGRESS',
  DONE: null,
  CANCELLED: null,
}

export function OfflineKanban({ initialTasks }: { initialTasks: OfflineTask[] }) {
  const [tasks, setTasks] = useState<OfflineTask[]>(initialTasks)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [showNewForm, setShowNewForm] = useState(false)
  const [newTask, setNewTask] = useState({ phase: 'PHASE_0_FOUNDATION' as Phase, title: '', description: '', owner: 'You' })
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editDraft, setEditDraft] = useState<{ title: string; description: string; notes: string }>({ title: '', description: '', notes: '' })

  // Group tasks by phase, then by status (for kanban columns inside each phase)
  const grouped = useMemo(() => {
    const map: Record<Phase, OfflineTask[]> = Object.fromEntries(
      Object.keys(PHASE_DISPLAY).map((p) => [p, [] as OfflineTask[]])
    ) as any
    for (const t of tasks) {
      if (map[t.phase]) map[t.phase].push(t)
    }
    return map
  }, [tasks])

  const stats = useMemo(() => {
    const total = tasks.length
    const done = tasks.filter((t) => t.status === 'DONE').length
    const inProgress = tasks.filter((t) => t.status === 'IN_PROGRESS').length
    const blocked = tasks.filter((t) => t.status === 'BLOCKED').length
    return { total, done, inProgress, blocked, pct: total > 0 ? Math.round((done / total) * 100) : 0 }
  }, [tasks])

  async function updateTask(id: string, patch: Partial<OfflineTask>) {
    setBusyId(id)
    try {
      const res = await fetch('/api/offline-tasks', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, ...patch }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Update failed')
      setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...data.task } : t)))
    } catch (e: any) {
      alert(e.message)
    } finally {
      setBusyId(null)
    }
  }

  async function deleteTask(id: string) {
    if (!confirm('Delete this task?')) return
    setBusyId(id)
    try {
      const res = await fetch(`/api/offline-tasks?id=${encodeURIComponent(id)}`, { method: 'DELETE' })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'Delete failed')
      }
      setTasks((prev) => prev.filter((t) => t.id !== id))
    } catch (e: any) {
      alert(e.message)
    } finally {
      setBusyId(null)
    }
  }

  async function createTask() {
    if (!newTask.title.trim()) return
    try {
      const res = await fetch('/api/offline-tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTask),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Create failed')
      setTasks((prev) => [...prev, data.task])
      setNewTask({ phase: 'PHASE_0_FOUNDATION', title: '', description: '', owner: 'You' })
      setShowNewForm(false)
    } catch (e: any) {
      alert(e.message)
    }
  }

  function startEdit(task: OfflineTask) {
    setEditingId(task.id)
    setEditDraft({
      title: task.title,
      description: task.description ?? '',
      notes: task.notes ?? '',
    })
  }

  async function saveEdit(id: string) {
    await updateTask(id, {
      title: editDraft.title,
      description: editDraft.description || null,
      notes: editDraft.notes || null,
    })
    setEditingId(null)
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <NavHeader />

      <main className="container mx-auto px-4 py-8">
        <header className="mb-8 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <Badge className="mb-2 bg-slate-700 text-slate-200">Admin Only</Badge>
            <h1 className="text-3xl md:text-4xl font-black text-white">V2 Offline Task Tracker</h1>
            <p className="text-slate-400 mt-2 max-w-2xl">
              Non-coding work that has to happen in parallel with the V2 build. Sourced from the
              V2 Upgrade Roadmap and our Sprint plan.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <Stat label="Total" value={stats.total} />
            <Stat label="Done" value={stats.done} tone="text-emerald-400" />
            <Stat label="In Progress" value={stats.inProgress} tone="text-blue-400" />
            <Stat label="Blocked" value={stats.blocked} tone="text-amber-400" />
            <div className="text-2xl font-black text-white">{stats.pct}%</div>
          </div>
        </header>

        {/* New task form */}
        <div className="mb-6">
          {showNewForm ? (
            <Card className="bg-slate-800/80 border-slate-700 p-5">
              <h3 className="font-bold text-white mb-3">New offline task</h3>
              <div className="grid md:grid-cols-2 gap-3 mb-3">
                <div>
                  <Label htmlFor="new-phase">Phase</Label>
                  <select
                    id="new-phase"
                    value={newTask.phase}
                    onChange={(e) => setNewTask({ ...newTask, phase: e.target.value as Phase })}
                    className="w-full mt-1 bg-slate-900 border border-slate-700 rounded-md px-3 py-2 text-sm"
                  >
                    {Object.entries(PHASE_DISPLAY).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label htmlFor="new-owner">Owner</Label>
                  <Input
                    id="new-owner"
                    value={newTask.owner}
                    onChange={(e) => setNewTask({ ...newTask, owner: e.target.value })}
                    className="bg-slate-900 border-slate-700 mt-1"
                  />
                </div>
              </div>
              <Label htmlFor="new-title">Title</Label>
              <Input
                id="new-title"
                value={newTask.title}
                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                placeholder="e.g. Set up Stripe LLC routing"
                className="bg-slate-900 border-slate-700 mt-1 mb-3"
              />
              <Label htmlFor="new-desc">Description</Label>
              <Textarea
                id="new-desc"
                value={newTask.description}
                onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                rows={2}
                className="bg-slate-900 border-slate-700 mt-1 mb-3"
              />
              <div className="flex gap-2">
                <Button onClick={createTask} className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-bold">
                  Add Task
                </Button>
                <Button variant="outline" onClick={() => setShowNewForm(false)}>
                  Cancel
                </Button>
              </div>
            </Card>
          ) : (
            <Button onClick={() => setShowNewForm(true)} variant="outline" className="border-slate-700">
              <Plus className="w-4 h-4 mr-2" />
              Add new task
            </Button>
          )}
        </div>

        {/* Phase sections */}
        <div className="space-y-10">
          {(Object.keys(PHASE_DISPLAY) as Phase[]).map((phase) => {
            const phaseTasks = grouped[phase] || []
            if (phaseTasks.length === 0) return null
            return (
              <section key={phase}>
                <div className="flex items-center gap-3 mb-4">
                  <span className={`inline-block w-2 h-6 rounded ${PHASE_DISPLAY[phase].color}`} />
                  <h2 className="text-xl font-bold text-white">{PHASE_DISPLAY[phase].label}</h2>
                  <span className="text-slate-500 text-sm">({phaseTasks.length})</span>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {STATUS_COLUMNS.map((status) => {
                    const colTasks = phaseTasks.filter((t) => t.status === status)
                    const StatusIcon = STATUS_DISPLAY[status].icon
                    return (
                      <div key={status} className="bg-slate-900/40 rounded-lg p-3 border border-slate-800">
                        <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-slate-400 mb-3">
                          <StatusIcon className={`w-3 h-3 ${STATUS_DISPLAY[status].tone}`} />
                          <span>{STATUS_DISPLAY[status].label}</span>
                          <span className="ml-auto">{colTasks.length}</span>
                        </div>

                        <div className="space-y-2">
                          {colTasks.map((task) => (
                            <Card
                              key={task.id}
                              className="bg-slate-800 border-slate-700 p-3 group"
                            >
                              {editingId === task.id ? (
                                <div className="space-y-2">
                                  <Input
                                    value={editDraft.title}
                                    onChange={(e) => setEditDraft({ ...editDraft, title: e.target.value })}
                                    className="bg-slate-900 border-slate-700 text-sm"
                                  />
                                  <Textarea
                                    rows={2}
                                    value={editDraft.description}
                                    placeholder="Description"
                                    onChange={(e) => setEditDraft({ ...editDraft, description: e.target.value })}
                                    className="bg-slate-900 border-slate-700 text-xs"
                                  />
                                  <Textarea
                                    rows={2}
                                    value={editDraft.notes}
                                    placeholder="Notes"
                                    onChange={(e) => setEditDraft({ ...editDraft, notes: e.target.value })}
                                    className="bg-slate-900 border-slate-700 text-xs"
                                  />
                                  <div className="flex gap-2">
                                    <Button size="sm" onClick={() => saveEdit(task.id)} className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 text-xs">
                                      Save
                                    </Button>
                                    <Button size="sm" variant="outline" onClick={() => setEditingId(null)} className="text-xs">
                                      Cancel
                                    </Button>
                                  </div>
                                </div>
                              ) : (
                                <>
                                  <div className="flex items-start justify-between gap-2 mb-1">
                                    <h4 className="text-sm font-bold text-white leading-snug">{task.title}</h4>
                                    <div className="opacity-0 group-hover:opacity-100 transition flex gap-1">
                                      <button
                                        type="button"
                                        onClick={() => startEdit(task)}
                                        className="text-slate-500 hover:text-yellow-400"
                                        aria-label="Edit"
                                      >
                                        <Pencil className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => deleteTask(task.id)}
                                        className="text-slate-500 hover:text-red-400"
                                        aria-label="Delete"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </div>
                                  {task.description && (
                                    <p className="text-xs text-slate-400 mb-2 line-clamp-3">{task.description}</p>
                                  )}
                                  {task.notes && (
                                    <p className="text-[11px] text-slate-500 italic mb-2 line-clamp-2">📝 {task.notes}</p>
                                  )}
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs text-slate-500">{task.owner || ''}</span>
                                    {NEXT_STATUS[task.status] && (
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        disabled={busyId === task.id}
                                        onClick={() => updateTask(task.id, { status: NEXT_STATUS[task.status]! })}
                                        className="h-6 px-2 text-[10px] border-slate-600"
                                      >
                                        → {STATUS_DISPLAY[NEXT_STATUS[task.status]!].label}
                                        <ArrowRight className="w-3 h-3 ml-1" />
                                      </Button>
                                    )}
                                  </div>
                                </>
                              )}
                            </Card>
                          ))}

                          {colTasks.length === 0 && (
                            <div className="text-xs text-slate-600 italic px-2 py-4 text-center">
                              No tasks
                            </div>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </section>
            )
          })}
        </div>
      </main>
    </div>
  )
}

function Stat({ label, value, tone = 'text-white' }: { label: string; value: number; tone?: string }) {
  return (
    <div className="text-center">
      <div className={`text-2xl font-black ${tone}`}>{value}</div>
      <div className="text-xs text-slate-500 uppercase tracking-wide">{label}</div>
    </div>
  )
}
