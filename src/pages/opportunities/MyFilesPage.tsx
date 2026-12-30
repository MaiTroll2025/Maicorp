import { useState, useEffect, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/auth'
import { Container, Card, H1, Eyebrow, Chip } from '@/components/ui'
import {
  FolderPlus, Upload, Trash2, Copy, Edit3, Download, Search, LayoutGrid, List, ChevronRight,
  FileText, FileSpreadsheet, Presentation, FileType2, File, RefreshCw, X
} from 'lucide-react'
import clsx from 'clsx'

const CATEGORIES = ['Business Plans', 'Documents', 'Spreadsheets', 'Presentations', 'PDFs', 'Grant Documents', 'Signed Documents', 'Other']

const FILE_ICONS: Record<string, any> = {
  'Business Plans': FileText,
  'Documents': FileText,
  'Spreadsheets': FileSpreadsheet,
  'Presentations': Presentation,
  'PDFs': FileType2,
  'Grant Documents': FileText,
  'Signed Documents': FileText,
  'Other': File,
}

export function MyFilesPage() {
  const { user } = useAuth()
  const [docs, setDocs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState<'list' | 'grid'>('list')
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [folder, setFolder] = useState('')
  const [folders, setFolders] = useState<string[]>([])
  const [showNewFolder, setShowNewFolder] = useState(false)
  const [newFolderName, setNewFolderName] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const loadDocs = async () => {
    setLoading(true)
    let query = supabase.from('documents').select('*').order('updated_at', { ascending: false })
    if (categoryFilter) query = query.eq('folder', categoryFilter)
    if (folder) query = query.eq('folder', folder)
    const { data } = await query
    if (data) {
      const filtered = search ? data.filter(d => d.title.toLowerCase().includes(search.toLowerCase())) : data
      setDocs(filtered)
      const uniqueFolders = Array.from(new Set(data.map((d: any) => d.folder).filter(Boolean))) as string[]
      setFolders(uniqueFolders)
    }
    setLoading(false)
  }

  useEffect(() => { loadDocs() }, [categoryFilter, folder])

  const createFolder = async () => {
    if (!newFolderName.trim()) return
    setFolder(newFolderName.trim())
    setNewFolderName('')
    setShowNewFolder(false)
  }

  const uploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    const { data, error } = await supabase.storage.from('documents').upload(`${user?.id}/${Date.now()}_${file.name}`, file)
    if (!error && data) {
      const { error: insertError } = await supabase.from('documents').insert({
        title: file.name,
        file_name: file.name,
        file_type: file.type || 'application/octet-stream',
        file_size_bytes: file.size,
        storage_path: data.path,
        folder: categoryFilter || folder || 'Other',
      })
      if (!insertError) loadDocs()
    }
    setUploading(false)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const deleteDoc = async (id: string) => {
    await supabase.from('documents').delete().eq('id', id)
    loadDocs()
  }

  const duplicateDoc = async (doc: any) => {
    const { error } = await supabase.from('documents').insert({
      title: `${doc.title} (Copy)`,
      content: doc.content,
      file_type: doc.file_type,
      folder: doc.folder,
      shared: doc.shared,
    })
    if (!error) loadDocs()
  }

  const startEdit = (doc: any) => {
    setEditingId(doc.id)
    setEditTitle(doc.title)
  }

  const saveEdit = async () => {
    if (!editingId) return
    await supabase.from('documents').update({ title: editTitle }).eq('id', editingId)
    setEditingId(null)
    loadDocs()
  }

  const downloadDoc = async (doc: any) => {
    if (doc.storage_path) {
      const { data } = await supabase.storage.from('documents').createSignedUrl(doc.storage_path, 60)
      if (data?.signedUrl) {
        const a = document.createElement('a')
        a.href = data.signedUrl
        a.download = doc.file_name || doc.title
        a.click()
      }
    } else if (doc.content) {
      const blob = new Blob([doc.content], { type: 'text/html' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${doc.title}.html`
      a.click()
      URL.revokeObjectURL(url)
    }
  }

  const getFileIcon = (doc: any) => {
    const cat = doc.folder || 'Other'
    const Icon = FILE_ICONS[cat] || File
    return <Icon size={20} className="text-muted" />
  }

  return (
    <Container className="py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <Eyebrow>Files</Eyebrow>
          <H1 className="chrome-text">My Files</H1>
        </div>
        <div className="flex items-center gap-2">
          <input ref={fileInputRef} type="file" className="hidden" onChange={uploadFile} />
          <button onClick={() => fileInputRef.current?.click()} disabled={uploading} className="btn-primary text-xs px-3 py-1.5">
            <Upload size={14} className="mr-1" /> {uploading ? 'Uploading...' : 'Upload'}
          </button>
          <button onClick={() => setShowNewFolder(true)} className="btn-ghost text-xs px-3 py-1.5"><FolderPlus size={14} className="mr-1" /> New Folder</button>
        </div>
      </div>

      {showNewFolder && (
        <Card className="mb-4">
          <div className="flex items-center gap-2">
            <input
              value={newFolderName}
              onChange={e => setNewFolderName(e.target.value)}
              placeholder="Folder name..."
              className="input text-sm"
              onKeyDown={e => e.key === 'Enter' && createFolder()}
              autoFocus
            />
            <button onClick={createFolder} className="btn-primary text-xs px-3 py-1.5">Create</button>
            <button onClick={() => setShowNewFolder(false)} className="btn-ghost text-xs px-3 py-1.5"><X size={14} /></button>
          </div>
        </Card>
      )}

      <div className="flex flex-wrap items-center gap-3 mb-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search files..."
            className="input pl-9 text-sm"
          />
        </div>
        <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} className="input text-sm w-auto">
          <option value="">All Categories</option>
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <div className="flex items-center border border-line/40 rounded-lg overflow-hidden">
          <button onClick={() => setView('list')} className={clsx('p-2 text-xs', view === 'list' ? 'bg-white/10 text-hi' : 'text-muted hover:text-hi')}><List size={16} /></button>
          <button onClick={() => setView('grid')} className={clsx('p-2 text-xs', view === 'grid' ? 'bg-white/10 text-hi' : 'text-muted hover:text-hi')}><LayoutGrid size={16} /></button>
        </div>
        <button onClick={loadDocs} className="btn-ghost text-xs px-3 py-1.5"><RefreshCw size={14} /></button>
      </div>

      <div className="flex items-center gap-2 text-xs text-muted mb-4">
        <button onClick={() => setFolder('')} className="hover:text-hi">All Files</button>
        {folders.map(f => (
          <button key={f} onClick={() => setFolder(folder === f ? '' : f)} className={clsx('hover:text-hi flex items-center gap-1', folder === f && 'text-hi')}>
            <ChevronRight size={12} /> {f}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center text-muted py-12">Loading files...</div>
      ) : docs.length === 0 ? (
        <Card className="text-center py-12">
          <FileText size={48} className="mx-auto text-muted mb-3 opacity-50" />
          <p className="text-muted">No files found. Upload a file or create a document to get started.</p>
        </Card>
      ) : view === 'list' ? (
        <Card className="overflow-hidden p-0">
          <table className="w-full">
            <thead>
              <tr className="border-b border-line/40 text-xs text-muted">
                <th className="text-left p-3 font-medium">Name</th>
                <th className="text-left p-3 font-medium">Category</th>
                <th className="text-left p-3 font-medium">Size</th>
                <th className="text-left p-3 font-medium">Modified</th>
                <th className="text-right p-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {docs.map(doc => (
                <tr key={doc.id} className="border-b border-line/20 hover:bg-white/[0.02]">
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      {getFileIcon(doc)}
                      {editingId === doc.id ? (
                        <input value={editTitle} onChange={e => setEditTitle(e.target.value)} onBlur={saveEdit} onKeyDown={e => e.key === 'Enter' && saveEdit()} className="input text-sm py-1 px-2 w-64" autoFocus />
                      ) : (
                        <span className="text-sm text-hi">{doc.title}</span>
                      )}
                    </div>
                  </td>
                  <td className="p-3"><Chip tone="default" className="text-xs">{doc.folder || 'Other'}</Chip></td>
                  <td className="p-3 text-xs text-muted">{doc.file_size_bytes ? `${(doc.file_size_bytes / 1024).toFixed(1)} KB` : '—'}</td>
                  <td className="p-3 text-xs text-muted">{new Date(doc.updated_at).toLocaleDateString()}</td>
                  <td className="p-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => downloadDoc(doc)} className="p-1.5 rounded hover:bg-white/10 text-muted hover:text-hi" title="Download"><Download size={14} /></button>
                      <button onClick={() => duplicateDoc(doc)} className="p-1.5 rounded hover:bg-white/10 text-muted hover:text-hi" title="Duplicate"><Copy size={14} /></button>
                      <button onClick={() => startEdit(doc)} className="p-1.5 rounded hover:bg-white/10 text-muted hover:text-hi" title="Rename"><Edit3 size={14} /></button>
                      <button onClick={() => deleteDoc(doc.id)} className="p-1.5 rounded hover:bg-white/10 text-err hover:text-err" title="Delete"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {docs.map(doc => (
            <Card key={doc.id} className="group relative p-4 hover:border-primary/30 transition-colors cursor-pointer" onClick={() => downloadDoc(doc)}>
              <div className="flex flex-col items-center text-center">
                <div className="w-12 h-12 rounded-xl bg-ink/40 border border-line/30 flex items-center justify-center mb-3">
                  {getFileIcon(doc)}
                </div>
                <div className="text-sm text-hi truncate w-full">{doc.title}</div>
                <div className="text-xs text-muted mt-1">{doc.folder || 'Other'}</div>
              </div>
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                <button onClick={(e) => { e.stopPropagation(); duplicateDoc(doc) }} className="p-1 rounded bg-ink/80 text-muted hover:text-hi"><Copy size={12} /></button>
                <button onClick={(e) => { e.stopPropagation(); deleteDoc(doc.id) }} className="p-1 rounded bg-ink/80 text-muted hover:text-err"><Trash2 size={12} /></button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </Container>
  )
}
