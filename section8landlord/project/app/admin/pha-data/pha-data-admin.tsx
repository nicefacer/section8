'use client'

import { useState, useMemo } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { NavHeader } from '@/components/nav-header'
import { Search, Upload, Plus, Trash2, Save, X, Loader2 } from 'lucide-react'

interface Row {
  id: string
  phaName: string
  phaCode: string | null
  state: string
  city: string | null
  zipCodes: string[] | null
  voucherDemandScore: number
  waitlistMonths: number | null
  paymentStandardLowPct: number
  paymentStandardHighPct: number
  fmrYear: number | null
  notes: string | null
}

export function PhaDataAdmin({ initialRows }: { initialRows: Row[] }) {
  const [rows, setRows] = useState<Row[]>(initialRows)
  const [search, setSearch] = useState('')
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [editing, setEditing] = useState<Row | null>(null)
  const [showImport, setShowImport] = useState(false)
  const [csvText, setCsvText] = useState('')
  const [importResult, setImportResult] = useState<{
    imported: number
    errors: { line: number; message: string }[]
  } | null>(null)

  const filtered = useMemo(() => {
    const s = search.trim().toLowerCase()
    if (!s) return rows
    return rows.filter(
      (r) =>
        r.phaName.toLowerCase().includes(s) ||
        r.state.toLowerCase().includes(s) ||
        (r.city && r.city.toLowerCase().includes(s)) ||
        (r.phaCode && r.phaCode.toLowerCase().includes(s))
    )
  }, [rows, search])

  function startNew() {
    setEditing({
      id: '',
      phaName: '',
      phaCode: null,
      state: '',
      city: null,
      zipCodes: null,
      voucherDemandScore: 5,
      waitlistMonths: null,
      paymentStandardLowPct: 90,
      paymentStandardHighPct: 110,
      fmrYear: new Date().getFullYear(),
      notes: null,
    })
  }

  async function save(row: Row) {
    setBusy('save')
    setError(null)
    try {
      const res = await fetch('/api/admin/pha-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(row),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Save failed')
      setRows((prev) => {
        const without = prev.filter((p) => p.id !== data.row.id)
        return [...without, data.row].sort((a, b) =>
          a.state === b.state
            ? (a.city || '').localeCompare(b.city || '')
            : a.state.localeCompare(b.state)
        )
      })
      setEditing(null)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setBusy(null)
    }
  }

  async function remove(id: string) {
    if (!confirm('Delete this PHA row?')) return
    setBusy(id)
    try {
      const res = await fetch(`/api/admin/pha-data?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'Delete failed')
      }
      setRows((prev) => prev.filter((p) => p.id !== id))
    } catch (e: any) {
      setError(e.message)
    } finally {
      setBusy(null)
    }
  }

  async function runImport() {
    setBusy('import')
    setImportResult(null)
    setError(null)
    try {
      const res = await fetch('/api/admin/pha-data/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ csv: csvText }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Import failed')
      setImportResult({ imported: data.imported, errors: data.errors || [] })
      // Refresh list
      const list = await fetch('/api/admin/pha-data').then((r) => r.json())
      if (list.rows) setRows(list.rows)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <NavHeader />

      <main className="container mx-auto px-4 py-8 max-w-6xl space-y-6">
        <div>
          <Badge className="mb-2 bg-slate-700 text-slate-200">Admin</Badge>
          <h1 className="text-3xl md:text-4xl font-black text-white">PHA Data</h1>
          <p className="text-slate-400 mt-2">
            Lookup table for the deal-review auto-scoring engine. ZIP-coded matches drive the
            location and waitlist criteria.
          </p>
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, state, city, code…"
              className="pl-9 bg-slate-900 border-slate-700"
            />
          </div>

          <Button
            onClick={() => setShowImport(true)}
            variant="outline"
            className="border-slate-600"
          >
            <Upload className="w-4 h-4 mr-2" />
            Import CSV
          </Button>
          <Button
            onClick={startNew}
            className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-bold"
          >
            <Plus className="w-4 h-4 mr-2" />
            New PHA
          </Button>
        </div>

        {error && (
          <Card className="bg-red-900/30 border-red-500/40 p-3 text-sm text-red-200">{error}</Card>
        )}

        {/* Editor */}
        {editing && (
          <PhaEditor
            row={editing}
            busy={busy === 'save'}
            onCancel={() => setEditing(null)}
            onSave={save}
          />
        )}

        {/* Import dialog */}
        {showImport && (
          <Card className="bg-slate-800/60 border-slate-700 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white">CSV Import</h3>
              <button onClick={() => setShowImport(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-400">
              Header columns (case-insensitive): <code>phaName, state, phaCode, city, zipCodes, voucherDemandScore, waitlistMonths, paymentStandardLowPct, paymentStandardHighPct, fmrYear, notes</code>.
              Multiple ZIPs go in one column separated by <code>;</code> or <code>|</code>.
            </p>
            <Textarea
              rows={10}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              placeholder={`phaName,state,city,zipCodes,voucherDemandScore,waitlistMonths\nMy PHA,OH,Toledo,43601;43602,7,12`}
              className="bg-slate-900 border-slate-700 font-mono text-xs"
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowImport(false)}>
                Cancel
              </Button>
              <Button
                onClick={runImport}
                disabled={busy === 'import'}
                className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-bold"
              >
                {busy === 'import' ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
                Import
              </Button>
            </div>
            {importResult && (
              <Card className="bg-emerald-500/10 border-emerald-500/40 p-3 text-sm">
                <div className="font-bold text-emerald-300">Imported {importResult.imported} rows.</div>
                {importResult.errors.length > 0 && (
                  <ul className="mt-2 text-xs text-amber-300 space-y-1">
                    {importResult.errors.map((e, i) => (
                      <li key={i}>
                        Line {e.line}: {e.message}
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            )}
          </Card>
        )}

        {/* Table */}
        <Card className="bg-slate-800/60 border-slate-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-900/60 text-slate-400 text-xs uppercase tracking-wide">
                <tr>
                  <th className="text-left p-3">State</th>
                  <th className="text-left p-3">City</th>
                  <th className="text-left p-3">PHA</th>
                  <th className="text-left p-3">Code</th>
                  <th className="text-right p-3">Demand</th>
                  <th className="text-right p-3">Waitlist (mo)</th>
                  <th className="text-right p-3">PS %</th>
                  <th className="text-right p-3">FMR Yr</th>
                  <th className="text-right p-3 w-32">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filtered.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-800/40">
                    <td className="p-3 font-mono text-slate-300">{r.state}</td>
                    <td className="p-3 text-slate-100">{r.city || '—'}</td>
                    <td className="p-3 text-white font-semibold">{r.phaName}</td>
                    <td className="p-3 font-mono text-xs text-slate-500">{r.phaCode || '—'}</td>
                    <td className="p-3 text-right">{r.voucherDemandScore}</td>
                    <td className="p-3 text-right">{r.waitlistMonths ?? '—'}</td>
                    <td className="p-3 text-right">
                      {r.paymentStandardLowPct}–{r.paymentStandardHighPct}
                    </td>
                    <td className="p-3 text-right text-slate-500">{r.fmrYear ?? '—'}</td>
                    <td className="p-3 text-right">
                      <Button size="sm" variant="outline" className="mr-1 h-7 px-2" onClick={() => setEditing(r)}>
                        Edit
                      </Button>
                      <button
                        onClick={() => remove(r.id)}
                        disabled={busy === r.id}
                        className="text-slate-500 hover:text-red-400 p-1 inline-block"
                        aria-label="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={9} className="p-6 text-center text-slate-500 italic">
                      No rows match.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </main>
    </div>
  )
}

// ──────────────────────────────────────────────────────────────────────────

function PhaEditor({
  row,
  busy,
  onCancel,
  onSave,
}: {
  row: Row
  busy: boolean
  onCancel: () => void
  onSave: (r: Row) => void
}) {
  const [draft, setDraft] = useState<Row>(row)

  return (
    <Card className="bg-slate-800/60 border-yellow-500/30 p-5 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-white">{row.id ? 'Edit PHA' : 'New PHA'}</h3>
        <button onClick={onCancel} className="text-slate-400 hover:text-white">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-3">
        <div>
          <Label>PHA Name *</Label>
          <Input
            value={draft.phaName}
            onChange={(e) => setDraft({ ...draft, phaName: e.target.value })}
            className="mt-1 bg-slate-900 border-slate-700"
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label>State *</Label>
            <Input
              value={draft.state}
              maxLength={2}
              onChange={(e) => setDraft({ ...draft, state: e.target.value.toUpperCase() })}
              className="mt-1 bg-slate-900 border-slate-700 uppercase"
            />
          </div>
          <div>
            <Label>City</Label>
            <Input
              value={draft.city || ''}
              onChange={(e) => setDraft({ ...draft, city: e.target.value || null })}
              className="mt-1 bg-slate-900 border-slate-700"
            />
          </div>
        </div>

        <div>
          <Label>HUD Code</Label>
          <Input
            value={draft.phaCode || ''}
            onChange={(e) => setDraft({ ...draft, phaCode: e.target.value || null })}
            placeholder="e.g. OH004"
            className="mt-1 bg-slate-900 border-slate-700 font-mono"
          />
        </div>
        <div>
          <Label>FMR Year</Label>
          <Input
            type="number"
            value={draft.fmrYear ?? ''}
            onChange={(e) => setDraft({ ...draft, fmrYear: e.target.value ? Number(e.target.value) : null })}
            className="mt-1 bg-slate-900 border-slate-700"
          />
        </div>

        <div className="md:col-span-2">
          <Label>ZIP Codes (semicolon or comma separated)</Label>
          <Input
            value={(draft.zipCodes || []).join(';')}
            onChange={(e) =>
              setDraft({
                ...draft,
                zipCodes: e.target.value
                  ? e.target.value.split(/[;,]+/).map((z) => z.trim()).filter(Boolean)
                  : null,
              })
            }
            placeholder="44101;44102;44103"
            className="mt-1 bg-slate-900 border-slate-700 font-mono text-xs"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label>Voucher Demand (1–10)</Label>
            <Input
              type="number"
              min={1}
              max={10}
              value={draft.voucherDemandScore}
              onChange={(e) => setDraft({ ...draft, voucherDemandScore: Number(e.target.value) })}
              className="mt-1 bg-slate-900 border-slate-700"
            />
          </div>
          <div>
            <Label>Waitlist (months)</Label>
            <Input
              type="number"
              value={draft.waitlistMonths ?? ''}
              onChange={(e) =>
                setDraft({ ...draft, waitlistMonths: e.target.value ? Number(e.target.value) : null })
              }
              className="mt-1 bg-slate-900 border-slate-700"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label>Payment Std Low (%)</Label>
            <Input
              type="number"
              value={draft.paymentStandardLowPct}
              onChange={(e) => setDraft({ ...draft, paymentStandardLowPct: Number(e.target.value) })}
              className="mt-1 bg-slate-900 border-slate-700"
            />
          </div>
          <div>
            <Label>Payment Std High (%)</Label>
            <Input
              type="number"
              value={draft.paymentStandardHighPct}
              onChange={(e) => setDraft({ ...draft, paymentStandardHighPct: Number(e.target.value) })}
              className="mt-1 bg-slate-900 border-slate-700"
            />
          </div>
        </div>

        <div className="md:col-span-2">
          <Label>Notes</Label>
          <Textarea
            rows={2}
            value={draft.notes || ''}
            onChange={(e) => setDraft({ ...draft, notes: e.target.value || null })}
            className="mt-1 bg-slate-900 border-slate-700"
          />
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button variant="outline" onClick={onCancel} disabled={busy}>
          Cancel
        </Button>
        <Button
          onClick={() => onSave(draft)}
          disabled={busy || !draft.phaName || !draft.state}
          className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-bold"
        >
          {busy ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
          Save
        </Button>
      </div>
    </Card>
  )
}
