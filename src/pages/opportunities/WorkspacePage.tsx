import { useState, useRef, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { Container, Card, H1, Eyebrow, Chip } from '@/components/ui'
import {
  Bold, Italic, Underline, Heading1, Heading2, List, ListOrdered, Table, Image, Undo2, Redo2,
  Save, Download, Printer, FileType2, Plus, Eye, PenSquare, FileSpreadsheet, Presentation
} from 'lucide-react'
import clsx from 'clsx'

type Tab = 'write' | 'sheets' | 'present' | 'pdf'

interface SheetData {
  id: string
  name: string
  cells: Record<string, string>
  selectedCell: string
}

interface SlideData {
  id: string
  title: string
  content: string
  layout: 'title' | 'content' | 'image'
  notes: string
}

export function WorkspacePage() {
  const [activeTab, setActiveTab] = useState<Tab>('write')
  const [documents, setDocuments] = useState<any[]>([])
  const [currentDoc, setCurrentDoc] = useState<any>(null)
  const [docTitle, setDocTitle] = useState('Untitled Document')
  const [isShared, setIsShared] = useState(false)
  const [saving, setSaving] = useState(false)
  const [lastSaved, setLastSaved] = useState<Date | null>(null)
  const editorRef = useRef<HTMLDivElement>(null)

  const [sheets, setSheets] = useState<SheetData[]>([
    { id: '1', name: 'Sheet 1', cells: {}, selectedCell: 'A1' }
  ])
  const [activeSheetId, setActiveSheetId] = useState('1')

  const [slides, setSlides] = useState<SlideData[]>([
    { id: '1', title: 'New Slide', content: '', layout: 'title', notes: '' }
  ])
  const [activeSlideId, setActiveSlideId] = useState('1')
  const [presentationMode, setPresentationMode] = useState(false)
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0)

  const [pdfText, setPdfText] = useState('')

  const loadDocuments = useCallback(async () => {
    const { data } = await supabase.from('documents').select('*').order('updated_at', { ascending: false })
    if (data) setDocuments(data)
  }, [])

  useEffect(() => {
    loadDocuments()
  }, [loadDocuments])

  const autosaveTimer = useRef<ReturnType<typeof setTimeout>>(null)

  const triggerAutosave = useCallback(() => {
    if (autosaveTimer.current) clearTimeout(autosaveTimer.current)
    autosaveTimer.current = setTimeout(() => {
      saveDocument(true)
    }, 30000)
  }, [])

  const saveDocument = async (silent = false) => {
    if (!editorRef.current) return
    const content = editorRef.current.innerHTML
    if (!silent) setSaving(true)

    const docData: any = {
      title: docTitle,
      content,
      file_type: 'text/html',
      shared: isShared,
      updated_at: new Date().toISOString(),
    }

    if (currentDoc) {
      const { error } = await supabase.from('documents').update(docData).eq('id', currentDoc.id)
      if (!error) {
        setLastSaved(new Date())
        loadDocuments()
      }
    } else {
      const { data, error } = await supabase.from('documents').insert({
        ...docData,
        title: docTitle,
        content,
        file_type: 'text/html',
        shared: isShared,
      }).select().single()
      if (!error && data) {
        setCurrentDoc(data)
        setLastSaved(new Date())
        loadDocuments()
      }
    }

    if (!silent) setSaving(false)
  }

  const execCmd = (cmd: string, val?: string) => {
    document.execCommand(cmd, false, val)
    editorRef.current?.focus()
  }

  const downloadDoc = () => {
    if (!editorRef.current) return
    const blob = new Blob([editorRef.current.innerHTML], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${docTitle}.html`
    a.click()
    URL.revokeObjectURL(url)
  }

  const printDoc = () => {
    const content = editorRef.current?.innerHTML || ''
    const win = window.open('', '_blank')
    if (win) {
      win.document.write(`<html><head><title>${docTitle}</title><style>body{font-family:Inter,sans-serif;max-width:800px;margin:40px auto;padding:0 20px;}</style></head><body>${content}</body></html>`)
      win.document.close()
      win.print()
    }
  }

  const exportPdf = () => {
    printDoc()
  }

  // Sheets helpers
  const getCellValue = (sheet: SheetData, cellId: string): string => {
    const raw = sheet.cells[cellId] || ''
    if (raw.startsWith('=')) {
      try {
        const expr = raw.slice(1).toUpperCase()
        const rangeMatch = expr.match(/^([A-Z]+)(\d+):([A-Z]+)(\d+)$/)
        if (rangeMatch) {
          const [, startCol, startRow, endCol, endRow] = rangeMatch
          const values: number[] = []
          const startRowNum = parseInt(startRow)
          const endRowNum = parseInt(endRow)
          const startColNum = colToIndex(startCol)
          const endColNum = colToIndex(endCol)
          for (let r = startRowNum; r <= endRowNum; r++) {
            for (let c = startColNum; c <= endColNum; c++) {
              const cell = `${indexToCol(c)}${r}`
              const v = parseFloat(sheet.cells[cell])
              if (!isNaN(v)) values.push(v)
            }
          }
          if (expr.startsWith('SUM')) return String(values.reduce((a, b) => a + b, 0))
          if (expr.startsWith('AVG')) return values.length ? String(values.reduce((a, b) => a + b, 0) / values.length) : '0'
        }
        const nums = expr.match(/\d+\.?\d*/g)?.map(Number) || []
        if (expr.startsWith('SUM')) return String(nums.reduce((a, b) => a + b, 0))
        if (expr.startsWith('AVG')) return nums.length ? String(nums.reduce((a, b) => a + b, 0) / nums.length) : '0'
      } catch { return '#ERROR' }
    }
    return raw
  }

  const colToIndex = (col: string) => col.split('').reduce((acc, char) => acc * 26 + (char.charCodeAt(0) - 64), 0)
  const indexToCol = (index: number) => {
    let col = ''
    while (index > 0) { index--; col = String.fromCharCode(65 + (index % 26)) + col; index = Math.floor(index / 26) }
    return col
  }

  // Presentation mode navigation
  const activeSlide = slides.find(s => s.id === activeSlideId)
  const currentPresentSlide = slides[currentSlideIndex]

  const tabs = [
    { id: 'write', label: 'MAI Write', icon: PenSquare },
    { id: 'sheets', label: 'MAI Sheets', icon: FileSpreadsheet },
    { id: 'present', label: 'MAI Present', icon: Presentation },
    { id: 'pdf', label: 'MAI PDF', icon: FileType2 },
  ]

  if (presentationMode && currentPresentSlide) {
    return (
      <div className="fixed inset-0 bg-black z-50 flex items-center justify-center">
        <div className="w-full h-full p-12 flex flex-col">
          <div className="flex-1 flex flex-col items-center justify-center text-center">
            <h1 className="text-5xl font-bold mb-4 text-white">{currentPresentSlide.title}</h1>
            <p className="text-xl text-gray-300 whitespace-pre-wrap">{currentPresentSlide.content}</p>
            {currentPresentSlide.notes && (
              <div className="mt-8 text-left text-sm text-gray-500 border-t border-gray-700 pt-4 w-full max-w-2xl">
                <strong>Speaker Notes:</strong> {currentPresentSlide.notes}
              </div>
            )}
          </div>
          <div className="flex justify-between items-center text-gray-400 text-sm">
            <span>Slide {currentSlideIndex + 1} / {slides.length}</span>
            <div className="flex gap-4">
              <button onClick={() => setCurrentSlideIndex(Math.max(0, currentSlideIndex - 1))} disabled={currentSlideIndex === 0} className="btn-ghost px-4 py-2 disabled:opacity-30">Previous</button>
              <button onClick={() => setPresentationMode(false)} className="btn-ghost px-4 py-2">Exit</button>
              <button onClick={() => setCurrentSlideIndex(Math.min(slides.length - 1, currentSlideIndex + 1))} disabled={currentSlideIndex === slides.length - 1} className="btn-ghost px-4 py-2 disabled:opacity-30">Next</button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <Container className="py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <Eyebrow>Workspace</Eyebrow>
          <H1 className="chrome-text">Productivity Tools</H1>
        </div>
      </div>

      <div className="flex rounded-xl bg-ink/40 border border-line/40 p-1 mb-6">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as Tab)}
            className={clsx(
              'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors',
              activeTab === tab.id ? 'bg-white/10 text-hi shadow-sm' : 'text-muted hover:text-hi'
            )}
          >
            <tab.icon size={16} />
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      {activeTab === 'write' && (
        <div className="space-y-4">
          <Card>
            <div className="flex flex-wrap items-center gap-2 mb-4 pb-4 border-b border-line/40">
              <input
                type="text"
                value={docTitle}
                onChange={e => { setDocTitle(e.target.value); triggerAutosave() }}
                className="bg-transparent border border-line/40 rounded-lg px-3 py-1.5 text-sm text-hi flex-1 min-w-[200px] focus:border-primary focus:outline-none"
              />
              <div className="flex items-center gap-2">
                <label className="flex items-center gap-2 text-xs text-muted cursor-pointer">
                  <input type="checkbox" checked={isShared} onChange={e => setIsShared(e.target.checked)} className="rounded border-line/40" />
                  Share
                </label>
              </div>
              <div className="flex-1" />
              <div className="flex items-center gap-1">
                <button onClick={() => execCmd('bold')} className="p-2 rounded hover:bg-white/10 text-muted hover:text-hi" title="Bold"><Bold size={16} /></button>
                <button onClick={() => execCmd('italic')} className="p-2 rounded hover:bg-white/10 text-muted hover:text-hi" title="Italic"><Italic size={16} /></button>
                <button onClick={() => execCmd('underline')} className="p-2 rounded hover:bg-white/10 text-muted hover:text-hi" title="Underline"><Underline size={16} /></button>
                <button onClick={() => execCmd('formatBlock', 'H1')} className="p-2 rounded hover:bg-white/10 text-muted hover:text-hi" title="Heading 1"><Heading1 size={16} /></button>
                <button onClick={() => execCmd('formatBlock', 'H2')} className="p-2 rounded hover:bg-white/10 text-muted hover:text-hi" title="Heading 2"><Heading2 size={16} /></button>
                <button onClick={() => execCmd('insertUnorderedList')} className="p-2 rounded hover:bg-white/10 text-muted hover:text-hi" title="Bullet List"><List size={16} /></button>
                <button onClick={() => execCmd('insertOrderedList')} className="p-2 rounded hover:bg-white/10 text-muted hover:text-hi" title="Numbered List"><ListOrdered size={16} /></button>
                <button onClick={() => execCmd('insertHorizontalRule')} className="p-2 rounded hover:bg-white/10 text-muted hover:text-hi" title="Table"><Table size={16} /></button>
                <button onClick={() => { const url = prompt('Image URL:'); if (url) execCmd('insertImage', url) }} className="p-2 rounded hover:bg-white/10 text-muted hover:text-hi" title="Insert Image"><Image size={16} /></button>
                <div className="w-px h-6 bg-line/40 mx-1" />
                <button onClick={() => execCmd('undo')} className="p-2 rounded hover:bg-white/10 text-muted hover:text-hi" title="Undo"><Undo2 size={16} /></button>
                <button onClick={() => execCmd('redo')} className="p-2 rounded hover:bg-white/10 text-muted hover:text-hi" title="Redo"><Redo2 size={16} /></button>
              </div>
            </div>
            <div
              ref={editorRef}
              contentEditable
              suppressContentEditableWarning
              onInput={triggerAutosave}
              className="min-h-[500px] p-6 rounded-xl bg-ink/30 border border-line/20 text-hi leading-relaxed focus:outline-none"
              style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
            />
          </Card>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-muted">
              {lastSaved && <span>Last saved: {lastSaved.toLocaleTimeString()}</span>}
              <Chip tone={currentDoc ? 'ok' : 'info'}>{currentDoc ? 'Saved' : 'Unsaved'}</Chip>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => saveDocument(false)} disabled={saving} className="btn-ghost text-xs px-3 py-1.5">
                <Save size={14} className="mr-1" /> {saving ? 'Saving...' : 'Save'}
              </button>
              <button onClick={downloadDoc} className="btn-ghost text-xs px-3 py-1.5"><Download size={14} className="mr-1" /> Download</button>
              <button onClick={printDoc} className="btn-ghost text-xs px-3 py-1.5"><Printer size={14} className="mr-1" /> Print</button>
              <button onClick={exportPdf} className="btn-primary text-xs px-3 py-1.5"><FileType2 size={14} className="mr-1" /> Export PDF</button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'sheets' && (
        <div className="space-y-4">
          <Card>
            <div className="flex items-center gap-2 mb-4 pb-4 border-b border-line/40">
              {sheets.map(sheet => (
                <button
                  key={sheet.id}
                  onClick={() => setActiveSheetId(sheet.id)}
                  className={clsx('px-3 py-1.5 rounded-lg text-sm', activeSheetId === sheet.id ? 'bg-white/10 text-hi' : 'text-muted hover:text-hi')}
                >
                  {sheet.name}
                </button>
              ))}
              <button onClick={() => setSheets([...sheets, { id: Date.now().toString(), name: `Sheet ${sheets.length + 1}`, cells: {}, selectedCell: 'A1' }])} className="p-1.5 rounded-lg text-muted hover:text-hi hover:bg-white/10"><Plus size={16} /></button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr>
                    <th className="w-12 p-2 text-left text-xs text-muted font-normal border-b border-line/40"></th>
                    {Array.from({ length: 10 }, (_, i) => (
                      <th key={i} className="p-2 text-left text-xs text-muted font-normal border-b border-line/40 min-w-[100px]">{indexToCol(i + 1)}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: 20 }, (_, r) => (
                    <tr key={r}>
                      <td className="p-2 text-xs text-muted border-b border-line/20">{r + 1}</td>
                      {Array.from({ length: 10 }, (_, c) => {
                        const cellId = `${indexToCol(c + 1)}${r + 1}`
                        const sheet = sheets.find(s => s.id === activeSheetId)
                        const value = sheet ? getCellValue(sheet, cellId) : ''
                        return (
                          <td key={c} className="border-b border-line/20 p-0">
                            <input
                              value={value}
                              onChange={e => {
                                setSheets(sheets.map(s => s.id === activeSheetId ? { ...s, cells: { ...s.cells, [cellId]: e.target.value } } : s))
                              }}
                              className="w-full h-8 px-2 bg-transparent text-hi focus:bg-white/5 focus:outline-none text-xs"
                            />
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 flex items-center gap-2 text-xs text-muted">
              <span>Formulas: =SUM(A1:A10), =AVG(A1:A10)</span>
            </div>
          </Card>
        </div>
      )}

      {activeTab === 'present' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-4">
            {slides.map((slide, idx) => (
              <button
                key={slide.id}
                onClick={() => setActiveSlideId(slide.id)}
                className={clsx('p-2 rounded-lg border text-xs', activeSlideId === slide.id ? 'border-primary bg-white/5' : 'border-line/40 hover:border-line')}
              >
                {idx + 1}
              </button>
            ))}
            <button onClick={() => setSlides([...slides, { id: Date.now().toString(), title: 'New Slide', content: '', layout: 'title', notes: '' }])} className="p-2 rounded-lg border border-line/40 text-muted hover:text-hi"><Plus size={16} /></button>
            <div className="flex-1" />
            <button onClick={() => { setCurrentSlideIndex(slides.findIndex(s => s.id === activeSlideId)); setPresentationMode(true) }} className="btn-primary text-xs px-3 py-1.5"><Eye size={14} className="mr-1" /> Present</button>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card className="lg:col-span-2">
              <input
                value={activeSlide?.title || ''}
                onChange={e => setSlides(slides.map(s => s.id === activeSlideId ? { ...s, title: e.target.value } : s))}
                className="w-full bg-transparent text-2xl font-bold text-hi mb-4 focus:outline-none border-b border-transparent focus:border-line/40 pb-2"
                placeholder="Slide Title"
              />
              <textarea
                value={activeSlide?.content || ''}
                onChange={e => setSlides(slides.map(s => s.id === activeSlideId ? { ...s, content: e.target.value } : s))}
                className="w-full h-64 bg-transparent text-hi resize-none focus:outline-none"
                placeholder="Slide content..."
              />
            </Card>
            <Card>
              <h3 className="text-sm font-semibold text-hi mb-3">Slide Properties</h3>
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-muted block mb-1">Layout</label>
                  <select
                    value={activeSlide?.layout || 'title'}
                    onChange={e => setSlides(slides.map(s => s.id === activeSlideId ? { ...s, layout: e.target.value as any } : s))}
                    className="input text-xs"
                  >
                    <option value="title">Title Slide</option>
                    <option value="content">Content Slide</option>
                    <option value="image">Image Slide</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-muted block mb-1">Speaker Notes</label>
                  <textarea
                    value={activeSlide?.notes || ''}
                    onChange={e => setSlides(slides.map(s => s.id === activeSlideId ? { ...s, notes: e.target.value } : s))}
                    className="input h-24 text-xs resize-none"
                    placeholder="Notes for presenter..."
                  />
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}

      {activeTab === 'pdf' && (
        <div className="space-y-4">
          <Card>
            <h3 className="text-lg font-semibold text-hi mb-4">PDF Workspace</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-muted block mb-2">Your Documents</label>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {documents.map(doc => (
                    <div key={doc.id} className="flex items-center justify-between p-3 rounded-lg bg-ink/30 border border-line/20">
                      <div>
                        <div className="text-sm text-hi">{doc.title}</div>
                        <div className="text-xs text-muted">{doc.file_type || 'Document'}</div>
                      </div>
                      <button onClick={() => { setPdfText(doc.content || ''); printDoc() }} className="btn-ghost text-xs px-2 py-1">Export PDF</button>
                    </div>
                  ))}
                  {documents.length === 0 && <p className="text-xs text-muted">No documents yet. Create one in MAI Write.</p>}
                </div>
              </div>
              <div>
                <label className="text-xs text-muted block mb-2">Add Text to PDF</label>
                <textarea
                  value={pdfText}
                  onChange={e => setPdfText(e.target.value)}
                  className="input h-40 text-xs resize-none mb-2"
                  placeholder="Text to include in PDF export..."
                />
                <button onClick={() => printDoc()} className="btn-primary text-xs w-full">Generate PDF</button>
                <p className="text-[10px] text-muted mt-2">PDF generation uses browser print. Combine PDFs requires server-side processing.</p>
              </div>
            </div>
          </Card>
        </div>
      )}
    </Container>
  )
}
