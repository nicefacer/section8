'use client'

import { useEffect, useState, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { LexicalBlogEditor } from '@/components/editor/lexical-blog-editor'
import {
  Plus, Edit, Trash2, Eye, Search, Upload, FileText, BarChart3, TrendingUp, ArrowUpDown, Loader2,
} from 'lucide-react'
import { toast } from 'sonner'

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'your', 'have', 'how', 'what', 'when', 'where',
  'into', 'about', 'will', 'they', 'their', 'them', 'than', 'then', 'only', 'also', 'into', 'over',
  'section', 'landlord', 'landlords', 'guide', 'complete', 'must', 'know', 'before', 'after', 'using',
])

function linkifyInlineText(text: string) {
  return text.replace(
    /(https?:\/\/[^\s<]+)/gi,
    '<a href="$1" target="_blank" rel="noopener">$1</a>'
  )
}

function toSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

function stripHtml(html: string) {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function inferSeoFromContent(title: string, description: string, content: string) {
  const plain = stripHtml(content)
  const words = plain
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 3 && !STOP_WORDS.has(w))

  const freq: Record<string, number> = {}
  for (const w of words) freq[w] = (freq[w] || 0) + 1

  const topTerms = Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([k]) => k)

  const metaTitle = (title || 'Section 8 Landlord Guide').slice(0, 60)
  const sourceDesc = description || plain
  const metaDescription = sourceDesc.slice(0, 155)

  const keywords = Array.from(new Set([...(title ? title.toLowerCase().split(/\s+/).filter((w) => w.length > 3) : []), ...topTerms])).slice(0, 10)
  const tags = Array.from(new Set(topTerms)).slice(0, 6)

  return { metaTitle, metaDescription, keywords, tags }
}

function smartFormatContent(raw: string) {
  const content = raw.trim()
  if (!content) return ''

  // If content already looks like HTML, preserve it.
  if (/<[a-z][\s\S]*>/i.test(content)) {
    return content
  }

  const lines = content.split(/\r?\n/)
  const out: string[] = ['<div class="article-content">']
  let inUl = false
  let inOl = false
  let i = 0

  const closeLists = () => {
    if (inUl) {
      out.push('</ul>')
      inUl = false
    }
    if (inOl) {
      out.push('</ol>')
      inOl = false
    }
  }

  while (i < lines.length) {
    const line = lines[i].trim()
    if (!line) {
      closeLists()
      i++
      continue
    }

    // Markdown table support
    if (line.includes('|') && i + 1 < lines.length && /^\s*\|?\s*[-:]+[-| :]*\|?\s*$/.test(lines[i + 1])) {
      closeLists()
      const tableLines: string[] = [line]
      i += 2
      while (i < lines.length && lines[i].includes('|')) {
        tableLines.push(lines[i].trim())
        i++
      }

      const headerCells = tableLines[0].split('|').map((c) => c.trim()).filter(Boolean)
      out.push('<table><thead><tr>')
      headerCells.forEach((c) => out.push(`<th>${c}</th>`))
      out.push('</tr></thead><tbody>')
      tableLines.slice(1).forEach((row) => {
        const cells = row.split('|').map((c) => c.trim()).filter(Boolean)
        out.push('<tr>')
        cells.forEach((c) => out.push(`<td>${c}</td>`))
        out.push('</tr>')
      })
      out.push('</tbody></table>')
      continue
    }

    if (/^###\s+/.test(line)) {
      closeLists()
      out.push(`<h3>${linkifyInlineText(line.replace(/^###\s+/, ''))}</h3>`)
      i++
      continue
    }
    if (/^##\s+/.test(line)) {
      closeLists()
      out.push(`<h2>${linkifyInlineText(line.replace(/^##\s+/, ''))}</h2>`)
      i++
      continue
    }
    if (/^#\s+/.test(line)) {
      closeLists()
      out.push(`<h2>${linkifyInlineText(line.replace(/^#\s+/, ''))}</h2>`)
      i++
      continue
    }

    if (/^[-*•]\s+/.test(line)) {
      if (!inUl) {
        closeLists()
        out.push('<ul>')
        inUl = true
      }
      out.push(`<li>${linkifyInlineText(line.replace(/^[-*•]\s+/, ''))}</li>`)
      i++
      continue
    }

    if (/^\d+[.)]\s+/.test(line)) {
      if (!inOl) {
        closeLists()
        out.push('<ol>')
        inOl = true
      }
      out.push(`<li>${linkifyInlineText(line.replace(/^\d+[.)]\s+/, ''))}</li>`)
      i++
      continue
    }

    closeLists()
    // Promote short label-like lines as subheadings.
    if (line.endsWith(':') && line.length < 80) {
      out.push(`<h3>${linkifyInlineText(line)}</h3>`)
    } else {
      out.push(`<p>${linkifyInlineText(line)}</p>`)
    }
    i++
  }

  closeLists()
  out.push('</div>')
  return out.join('')
}

interface BlogArticle {
  id?: string
  slug: string
  title: string
  description: string
  content: string
  category: string
  pillar: string
  keywords: string[]
  tags: string[]
  image_url: string | null
  featured: boolean
  status: 'draft' | 'published' | 'archived'
  read_time: string
  author: string
  meta_title: string
  meta_description: string
  views: number
  search_position: number | null
  performing_keywords: string[]
  published_at: string | null
  created_at?: string
  updated_at?: string
}

const CATEGORIES = [
  'Getting Started',
  'Income & Profitability',
  'Education & Training',
  'Deal Analysis Tools',
  'Tenant Management',
  'Compliance & Legal',
  'Scaling',
]

const emptyArticle: Omit<BlogArticle, 'id' | 'created_at' | 'updated_at' | 'views' | 'search_position' | 'performing_keywords' | 'published_at'> = {
  slug: '',
  title: '',
  description: '',
  content: '',
  category: 'Getting Started',
  pillar: '',
  keywords: [],
  tags: [],
  image_url: null,
  featured: false,
  status: 'draft',
  read_time: '',
  author: 'Section 8 Landlord Cashflow Academy Team',
  meta_title: '',
  meta_description: '',
}

export function AdminBlogManager() {
  const [articles, setArticles] = useState<BlogArticle[]>([])
  const [loading, setLoading] = useState(true)
  const [total, setTotal] = useState(0)
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [filterCategory, setFilterCategory] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')

  // Editor state
  const [showEditor, setShowEditor] = useState(false)
  const [editingArticle, setEditingArticle] = useState<BlogArticle | null>(null)
  const [form, setForm] = useState(emptyArticle)
  const [saving, setSaving] = useState(false)
  const [seeding, setSeeding] = useState(false)
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false)
  const [contentTab, setContentTab] = useState<'html' | 'smart' | 'wysiwyg'>('html')
  const [smartSource, setSmartSource] = useState('')
  const [seoManuallyEdited, setSeoManuallyEdited] = useState({
    metaTitle: false,
    metaDescription: false,
    keywords: false,
    tags: false,
  })

  // Image upload
  const [uploading, setUploading] = useState(false)

  const fetchArticles = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (filterStatus !== 'all') params.set('status', filterStatus)
      if (filterCategory !== 'all') params.set('category', filterCategory)
      const res = await fetch(`/api/admin/blog?${params.toString()}`)
      if (!res.ok) throw new Error('fetch failed')
      const data = await res.json()
      setArticles(data.articles || [])
      setTotal(data.total || 0)
    } catch {
      toast.error('Failed to load articles')
    } finally {
      setLoading(false)
    }
  }, [filterStatus, filterCategory])

  useEffect(() => { fetchArticles() }, [fetchArticles])

  const filteredArticles = articles.filter((a) => {
    if (!searchQuery) return true
    const q = searchQuery.toLowerCase()
    return a.title.toLowerCase().includes(q) || a.slug.toLowerCase().includes(q)
  })

  // Seed database with predefined articles
  const handleSeed = async () => {
    setSeeding(true)
    try {
      const res = await fetch('/api/admin/blog/seed', { method: 'POST' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      toast.success(data.message)
      fetchArticles()
    } catch (err: any) {
      toast.error(err.message || 'Seed failed')
    } finally {
      setSeeding(false)
    }
  }

  // Open editor for new or existing article
  const openEditor = (article?: BlogArticle) => {
    if (article) {
      setEditingArticle(article)
      setContentTab('html')
      setSmartSource(article.content || '')
      setSlugManuallyEdited(true)
      setSeoManuallyEdited({
        metaTitle: true,
        metaDescription: true,
        keywords: true,
        tags: true,
      })
      setForm({
        slug: article.slug,
        title: article.title,
        description: article.description,
        content: article.content,
        category: article.category,
        pillar: article.pillar,
        keywords: article.keywords || [],
        tags: article.tags || [],
        image_url: article.image_url,
        featured: article.featured,
        status: article.status,
        read_time: article.read_time,
        author: article.author,
        meta_title: article.meta_title,
        meta_description: article.meta_description,
      })
    } else {
      setEditingArticle(null)
      setContentTab('html')
      setSmartSource('')
      setSlugManuallyEdited(false)
      setSeoManuallyEdited({
        metaTitle: false,
        metaDescription: false,
        keywords: false,
        tags: false,
      })
      setForm({ ...emptyArticle })
    }
    setShowEditor(true)
  }

  useEffect(() => {
    if (!showEditor) return

    if (!slugManuallyEdited && form.title) {
      const generatedSlug = toSlug(form.title)
      if (generatedSlug && generatedSlug !== form.slug) {
        setForm((f) => ({ ...f, slug: generatedSlug }))
      }
    }

    const inferred = inferSeoFromContent(form.title, form.description, form.content)
    setForm((f) => ({
      ...f,
      meta_title: seoManuallyEdited.metaTitle ? f.meta_title : inferred.metaTitle,
      meta_description: seoManuallyEdited.metaDescription ? f.meta_description : inferred.metaDescription,
      keywords: seoManuallyEdited.keywords ? f.keywords : inferred.keywords,
      tags: seoManuallyEdited.tags ? f.tags : inferred.tags,
    }))
  }, [
    showEditor,
    form.title,
    form.description,
    form.content,
    form.slug,
    slugManuallyEdited,
    seoManuallyEdited,
  ])

  // Save (create or update)
  const handleSave = async () => {
    const normalizedContent = smartFormatContent(form.content)
    if (!form.slug || !form.title || !normalizedContent) {
      toast.error('Slug, title, and content are required')
      return
    }

    const inferred = inferSeoFromContent(form.title, form.description, normalizedContent)
    const payload = {
      ...form,
      content: normalizedContent,
      meta_title: form.meta_title || inferred.metaTitle,
      meta_description: form.meta_description || inferred.metaDescription,
      keywords: form.keywords?.length ? form.keywords : inferred.keywords,
      tags: form.tags?.length ? form.tags : inferred.tags,
    }

    setSaving(true)
    try {
      const url = editingArticle ? `/api/admin/blog/${editingArticle.slug}` : '/api/admin/blog'
      const method = editingArticle ? 'PUT' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!res.ok) {
        const d = await res.json()
        throw new Error(d.error || 'Save failed')
      }
      toast.success(editingArticle ? 'Article updated' : 'Article created')
      setShowEditor(false)
      fetchArticles()
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  // Toggle status
  const handleStatusChange = async (slug: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/admin/blog/${slug}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })
      if (!res.ok) throw new Error('Status update failed')
      toast.success(`Article ${newStatus}`)
      fetchArticles()
    } catch {
      toast.error('Failed to update status')
    }
  }

  // Delete
  const handleDelete = async (slug: string) => {
    if (!confirm('Delete this article permanently?')) return
    try {
      const res = await fetch(`/api/admin/blog/${slug}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Delete failed')
      toast.success('Article deleted')
      fetchArticles()
    } catch {
      toast.error('Failed to delete')
    }
  }

  // Image upload via presigned URL
  const buildImageEmbedHtml = (imageUrl: string, altText: string) => {
    return `\n<p><img src="${imageUrl}" alt="${altText}" /></p>\n`
  }

  const embedImageIntoContent = (imageUrl: string) => {
    setForm((f) => {
      if (!imageUrl) return f
      // Prevent duplicate embeds for the same URL.
      if (f.content.includes(`src="${imageUrl}"`)) return f
      const altText = f.title || 'Article image'
      return {
        ...f,
        content: `${f.content || ''}${buildImageEmbedHtml(imageUrl, altText)}`,
      }
    })
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      // Get presigned URL
      const res = await fetch('/api/upload/presigned', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: file.name,
          contentType: file.type,
          isPublic: true,
          uploadContext: 'blog-hero',
        }),
      })
      if (!res.ok) throw new Error('Failed to get upload URL')
      const { uploadUrl, cloudStoragePath, publicUrl } = await res.json()

      // Upload to S3
      const uploadRes = await fetch(uploadUrl, {
        method: 'PUT',
        headers: { 'Content-Type': file.type },
        body: file,
      })
      if (!uploadRes.ok) throw new Error('Upload failed')

      const finalUrl = publicUrl || cloudStoragePath
      setForm((f) => ({ ...f, image_url: finalUrl }))
      embedImageIntoContent(finalUrl)
      toast.success('Image uploaded and embedded in content')
    } catch (err: any) {
      toast.error(err.message || 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  const handlePasteFromClipboard = async () => {
    try {
      if (!navigator?.clipboard?.readText) {
        toast.error('Clipboard access is not supported in this browser')
        return
      }

      const clipboardText = await navigator.clipboard.readText()
      if (!clipboardText?.trim()) {
        toast.error('Clipboard is empty')
        return
      }

      setSmartSource(clipboardText)
      const formatted = smartFormatContent(clipboardText)
      setForm((f) => ({ ...f, content: formatted }))
      setContentTab('wysiwyg')
      toast.success('Pasted from clipboard, smart-formatted, and opened in WYSIWYG')
    } catch {
      toast.error('Could not read clipboard. Allow clipboard permission and try again.')
    }
  }

  // Stats
  const publishedCount = articles.filter((a) => a.status === 'published').length
  const draftCount = articles.filter((a) => a.status === 'draft').length
  const totalViews = articles.reduce((s, a) => s + (a.views || 0), 0)

  return (
    <div className="space-y-6">
      {/* Stats Row */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">Total Articles</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold">{total}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">Published</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold text-green-600">{publishedCount}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">Drafts</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold text-yellow-600">{draftCount}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">Total Views</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold">{totalViews.toLocaleString()}</p></CardContent>
        </Card>
      </div>

      {/* Toolbar */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search articles..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-[130px]"><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="published">Published</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="archived">Archived</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterCategory} onValueChange={setFilterCategory}>
              <SelectTrigger className="w-[180px]"><SelectValue placeholder="Category" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
            <Button onClick={() => openEditor()} size="sm">
              <Plus className="h-4 w-4 mr-1" /> New Article
            </Button>
            <Button onClick={handleSeed} variant="outline" size="sm" disabled={seeding}>
              {seeding ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <FileText className="h-4 w-4 mr-1" />}
              Seed Blog Library
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Article List */}
      <Card>
        <CardHeader>
          <CardTitle>Blog Articles</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : filteredArticles.length === 0 ? (
            <p className="text-center text-muted-foreground py-12">
              No articles found. Click &quot;Seed Blog Library&quot; to populate published and draft articles, or create a new article.
            </p>
          ) : (
            <div className="space-y-3">
              {filteredArticles.map((article) => (
                <div
                  key={article.slug}
                  className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-4 rounded-lg border hover:bg-accent/30 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <h4 className="font-medium truncate">{article.title}</h4>
                      <Badge variant={article.status === 'published' ? 'default' : article.status === 'draft' ? 'secondary' : 'outline'}>
                        {article.status}
                      </Badge>
                      {article.featured && <Badge variant="outline" className="text-yellow-600 border-yellow-300">Featured</Badge>}
                    </div>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span>{article.category}</span>
                      <span>{article.read_time}</span>
                      <span className="flex items-center gap-1"><Eye className="h-3 w-3" /> {article.views || 0} views</span>
                      {article.search_position != null && (
                        <span className="flex items-center gap-1"><TrendingUp className="h-3 w-3" /> Pos {article.search_position}</span>
                      )}
                      {article.performing_keywords?.length > 0 && (
                        <span className="flex items-center gap-1"><BarChart3 className="h-3 w-3" /> {article.performing_keywords.length} keywords</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {article.status === 'draft' && (
                      <Button size="sm" variant="default" onClick={() => handleStatusChange(article.slug, 'published')}>
                        Publish
                      </Button>
                    )}
                    {article.status === 'published' && (
                      <Button size="sm" variant="outline" onClick={() => handleStatusChange(article.slug, 'draft')}>
                        Unpublish
                      </Button>
                    )}
                    {article.status === 'archived' && (
                      <Button size="sm" variant="outline" onClick={() => handleStatusChange(article.slug, 'draft')}>
                        Restore
                      </Button>
                    )}
                    <Button size="sm" variant="ghost" onClick={() => openEditor(article)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <a href={`/blog/${article.slug}`} target="_blank" rel="noopener noreferrer">
                      <Button size="sm" variant="ghost"><Eye className="h-4 w-4" /></Button>
                    </a>
                    <Button size="sm" variant="ghost" className="text-destructive" onClick={() => handleDelete(article.slug)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Editor Dialog */}
      <Dialog open={showEditor} onOpenChange={setShowEditor}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingArticle ? 'Edit Article' : 'Create New Article'}</DialogTitle>
            <DialogDescription>
              {editingArticle ? 'Update the article content and metadata.' : 'Fill in the details to create a new blog article.'}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            {/* Row 1: Title + Slug */}
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label>Title *</Label>
                <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Article title" />
              </div>
              <div>
                <Label>Slug *</Label>
                <Input
                  value={form.slug}
                  onChange={(e) => {
                    setSlugManuallyEdited(true)
                    setForm({ ...form, slug: toSlug(e.target.value) })
                  }}
                  placeholder="url-friendly-slug"
                />
              </div>
            </div>

            {/* Row 2: Category, Status, Read Time */}
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <Label>Category</Label>
                <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Status</Label>
                <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v as any })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Read Time</Label>
                <Input value={form.read_time} onChange={(e) => setForm({ ...form, read_time: e.target.value })} placeholder="e.g. 8 min read" />
              </div>
            </div>

            {/* Description */}
            <div>
              <Label>Description</Label>
              <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} placeholder="Brief article summary" />
            </div>

            {/* Content Workspace */}
            <div>
              <Label className="mb-2 block">Content Workspace</Label>
              <Tabs value={contentTab} onValueChange={(v) => setContentTab(v as 'html' | 'smart' | 'wysiwyg')}>
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="html">HTML</TabsTrigger>
                  <TabsTrigger value="smart">Smart Format</TabsTrigger>
                  <TabsTrigger value="wysiwyg">Full WYSIWYG</TabsTrigger>
                </TabsList>

                <TabsContent value="html" className="mt-4 space-y-2">
                  <p className="text-xs text-muted-foreground">
                    Edit raw HTML directly. This is useful for precise layout control.
                  </p>
                  <Textarea
                    value={form.content}
                    onChange={(e) => setForm({ ...form, content: e.target.value })}
                    rows={14}
                    placeholder="<div class='article-content'>...</div>"
                    className="font-mono text-sm"
                  />
                </TabsContent>

                <TabsContent value="smart" className="mt-4 space-y-3">
                  <p className="text-xs text-muted-foreground">
                    Paste content from LLM/Word/text. Smart Format preserves structure (headings, bullets, tables, URLs), then converts to clean HTML.
                  </p>
                  <Textarea
                    value={smartSource}
                    onChange={(e) => setSmartSource(e.target.value)}
                    rows={10}
                    placeholder="Paste source content here..."
                    className="font-mono text-sm"
                  />
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="default"
                      size="sm"
                      onClick={handlePasteFromClipboard}
                    >
                      Paste from Word/LLM
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        const source = smartSource || form.content
                        const formatted = smartFormatContent(source)
                        setForm((f) => ({ ...f, content: formatted }))
                        toast.success('Smart formatting applied')
                      }}
                    >
                      Smart Format Button
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setForm((f) => ({ ...f, content: stripHtml(f.content) }))
                        toast.success('Smart formatting cleared to plain text')
                      }}
                    >
                      Clear Smart Format
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setContentTab('wysiwyg')}
                    >
                      Open in WYSIWYG
                    </Button>
                  </div>
                </TabsContent>

                <TabsContent value="wysiwyg" className="mt-4 space-y-2">
                  <p className="text-xs text-muted-foreground">
                    Rich editor view. All edits are saved to the same content field.
                  </p>
                  <LexicalBlogEditor
                    value={form.content}
                    onChange={(content) => setForm((f) => ({ ...f, content }))}
                  />
                </TabsContent>
              </Tabs>
            </div>

            {/* Image Upload */}
            <div>
              <Label>Featured Image</Label>
              <div className="flex items-center gap-3">
                <Input
                  value={form.image_url || ''}
                  onChange={(e) => setForm({ ...form, image_url: e.target.value || null })}
                  placeholder="Image URL or upload..."
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    if (!form.image_url) {
                      toast.error('Add an image URL first')
                      return
                    }
                    embedImageIntoContent(form.image_url)
                    toast.success('Image URL embedded in content')
                  }}
                >
                  Embed URL
                </Button>
                <label className="cursor-pointer">
                  <Button variant="outline" size="sm" asChild disabled={uploading}>
                    <span>
                      {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4 mr-1" />}
                      Upload
                    </span>
                  </Button>
                  <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                </label>
              </div>
            </div>

            {/* SEO */}
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label>Meta Title</Label>
                <Input
                  value={form.meta_title}
                  onChange={(e) => {
                    setSeoManuallyEdited((s) => ({ ...s, metaTitle: true }))
                    setForm({ ...form, meta_title: e.target.value })
                  }}
                  placeholder="SEO title"
                />
              </div>
              <div>
                <Label>Meta Description</Label>
                <Input
                  value={form.meta_description}
                  onChange={(e) => {
                    setSeoManuallyEdited((s) => ({ ...s, metaDescription: true }))
                    setForm({ ...form, meta_description: e.target.value })
                  }}
                  placeholder="SEO description"
                />
              </div>
            </div>

            {/* Keywords & Tags */}
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label>Keywords (comma separated)</Label>
                <Input
                  value={(form.keywords || []).join(', ')}
                  onChange={(e) => {
                    setSeoManuallyEdited((s) => ({ ...s, keywords: true }))
                    setForm({ ...form, keywords: e.target.value.split(',').map((k) => k.trim()).filter(Boolean) })
                  }}
                  placeholder="section 8 landlord, how to..."
                />
              </div>
              <div>
                <Label>Tags (comma separated)</Label>
                <Input
                  value={(form.tags || []).join(', ')}
                  onChange={(e) => {
                    setSeoManuallyEdited((s) => ({ ...s, tags: true }))
                    setForm({ ...form, tags: e.target.value.split(',').map((t) => t.trim()).filter(Boolean) })
                  }}
                  placeholder="beginner, guide, section 8"
                />
              </div>
            </div>

            {/* Author + Featured */}
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label>Author</Label>
                <Input value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} />
              </div>
              <div className="flex items-end gap-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    className="rounded border-slate-300"
                  />
                  <span className="text-sm font-medium">Featured Article</span>
                </label>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={() => setShowEditor(false)}>Cancel</Button>
              <Button onClick={handleSave} disabled={saving}>
                {saving ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : null}
                {editingArticle ? 'Update Article' : 'Create Article'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
