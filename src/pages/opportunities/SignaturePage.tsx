import { useState, useRef, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/auth'
import { Container, Card, H1, Eyebrow, Chip } from '@/components/ui'
import clsx from 'clsx'
import {
  PenSquare, Type, Upload, Download, CheckCircle, Clock, Save, Trash2
} from 'lucide-react'

type SignatureMethod = 'draw' | 'type' | 'upload'

interface Signature {
  id: string
  type: SignatureMethod
  data: string
  created_at: string
}

export function SignaturePage() {
  const { user } = useAuth()
  const [method, setMethod] = useState<SignatureMethod>('draw')
  const [typedName, setTypedName] = useState('')
  const [savedSignatures, setSavedSignatures] = useState<Signature[]>([])
  const [selectedSignature, setSelectedSignature] = useState<string | null>(null)
  const [documents, setDocuments] = useState<any[]>([])
  const [selectedDoc, setSelectedDoc] = useState<string | null>(null)
  const [signHistory, setSignHistory] = useState<any[]>([])
  const [placedSignatures, setPlacedSignatures] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isDrawing, setIsDrawing] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    if (method === 'draw' && canvasRef.current) {
      const canvas = canvasRef.current
      const ctx = canvas.getContext('2d')
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        ctx.strokeStyle = '#F8FAFC'
        ctx.lineWidth = 2
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'
      }
    }
  }, [method])

  const loadData = async () => {
    setLoading(true)
    const { data: docs } = await supabase.from('documents').select('*').order('updated_at', { ascending: false })
    if (docs) setDocuments(docs)

    const { data: sigs } = await supabase.from('document_signatures').select('*, documents(title)').order('signed_at', { ascending: false })
    if (sigs) setSignHistory(sigs)

    const { data: saved } = await supabase.from('document_signatures').select('*').eq('signed_by', user?.id).order('signed_at', { ascending: false })
    if (saved) setSavedSignatures(saved)
    setLoading(false)
  }

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    setIsDrawing(true)
    const rect = canvas.getBoundingClientRect()
    ctx.beginPath()
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top)
  }

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const rect = canvas.getBoundingClientRect()
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top)
    ctx.stroke()
  }

  const stopDrawing = () => setIsDrawing(false)

  const clearCanvas = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height)
  }

  const getCanvasData = () => {
    const canvas = canvasRef.current
    if (!canvas) return ''
    return canvas.toDataURL('image/png')
  }

  const saveSignature = async (data: string, type: SignatureMethod) => {
    const { error } = await supabase.from('document_signatures').insert({
      signature_type: type.toUpperCase(),
      signature_data: data,
      signed_by: user?.id,
      ip_address: '127.0.0.1',
      user_agent: navigator.userAgent,
    })
    if (!error) {
      loadData()
      setSelectedSignature(null)
    }
  }

  const uploadSignatureImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const data = reader.result as string
      setSavedSignatures([...savedSignatures, { id: Date.now().toString(), type: 'upload', data, created_at: new Date().toISOString() }])
    }
    reader.readAsDataURL(file)
  }

  const signDocument = async () => {
    if (!selectedDoc || !selectedSignature) return
    const sig = savedSignatures.find(s => s.id === selectedSignature)
    if (!sig) return

    const { error } = await supabase.from('document_signatures').insert({
      document_id: selectedDoc,
      signature_type: sig.type.toUpperCase(),
      signature_data: sig.data,
      signed_by: user?.id,
      ip_address: '127.0.0.1',
      user_agent: navigator.userAgent,
    })
    if (!error) {
      loadData()
      setSelectedDoc(null)
      setSelectedSignature(null)
      setPlacedSignatures([])
    }
  }

  const downloadSignature = (sig: Signature) => {
    const link = document.createElement('a')
    link.href = sig.data
    link.download = `signature-${sig.type}.png`
    link.click()
  }

  if (loading) return <Container className="py-12 text-center text-muted">Loading signatures...</Container>

  return (
    <Container className="py-6">
      <div className="mb-6">
        <Eyebrow>Signatures</Eyebrow>
        <H1 className="chrome-text">Electronic Signatures</H1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <div className="flex items-center gap-2 mb-4 pb-4 border-b border-line/40">
              <button onClick={() => setMethod('draw')} className={clsx('flex items-center gap-2 px-3 py-2 rounded-lg text-sm', method === 'draw' ? 'bg-white/10 text-hi' : 'text-muted hover:text-hi')}><PenSquare size={16} /> Draw</button>
              <button onClick={() => setMethod('type')} className={clsx('flex items-center gap-2 px-3 py-2 rounded-lg text-sm', method === 'type' ? 'bg-white/10 text-hi' : 'text-muted hover:text-hi')}><Type size={16} /> Type</button>
              <button onClick={() => setMethod('upload')} className={clsx('flex items-center gap-2 px-3 py-2 rounded-lg text-sm', method === 'upload' ? 'bg-white/10 text-hi' : 'text-muted hover:text-hi')}><Upload size={16} /> Upload</button>
            </div>

            {method === 'draw' && (
              <div className="space-y-3">
                <canvas
                  ref={canvasRef}
                  width={600}
                  height={200}
                  className="w-full h-48 rounded-xl bg-ink/30 border border-line/20 cursor-crosshair"
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                />
                <div className="flex items-center gap-2">
                  <button onClick={clearCanvas} className="btn-ghost text-xs px-3 py-1.5"><Trash2 size={14} className="mr-1" /> Clear</button>
                  <button onClick={() => saveSignature(getCanvasData(), 'draw')} className="btn-primary text-xs px-3 py-1.5"><Save size={14} className="mr-1" /> Save Drawing</button>
                </div>
              </div>
            )}

            {method === 'type' && (
              <div className="space-y-3">
                <input
                  value={typedName}
                  onChange={e => setTypedName(e.target.value)}
                  placeholder="Type your full name..."
                  className="input text-lg"
                />
                <div className="p-6 rounded-xl bg-ink/30 border border-line/20 text-center">
                  <span className="text-3xl font-signature text-hi" style={{ fontFamily: 'cursive' }}>{typedName || 'Your Signature'}</span>
                </div>
                <button onClick={() => saveSignature(typedName, 'type')} disabled={!typedName.trim()} className="btn-primary text-xs px-3 py-1.5"><Save size={14} className="mr-1" /> Save Typed Signature</button>
              </div>
            )}

            {method === 'upload' && (
              <div className="space-y-3">
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={uploadSignatureImage} />
                <div onClick={() => fileInputRef.current?.click()} className="p-8 rounded-xl border-2 border-dashed border-line/40 flex flex-col items-center justify-center cursor-pointer hover:border-primary/50 transition-colors">
                  <Upload size={32} className="text-muted mb-2" />
                  <p className="text-sm text-muted">Click to upload signature image</p>
                </div>
              </div>
            )}
          </Card>

          <Card>
            <h3 className="text-sm font-semibold text-hi mb-3">Sign a Document</h3>
            <div className="space-y-3">
              <select value={selectedDoc || ''} onChange={e => setSelectedDoc(e.target.value)} className="input text-sm">
                <option value="">Select a document...</option>
                {documents.map(doc => <option key={doc.id} value={doc.id}>{doc.title}</option>)}
              </select>
              {selectedDoc && (
                <div className="p-4 rounded-xl bg-ink/30 border border-line/20">
                  <div className="text-sm text-hi mb-3">{documents.find(d => d.id === selectedDoc)?.title}</div>
                  <div className="flex flex-wrap gap-2">
                    {savedSignatures.map(sig => (
                      <button
                        key={sig.id}
                        onClick={() => setSelectedSignature(sig.id)}
                        className={clsx('p-2 rounded-lg border', selectedSignature === sig.id ? 'border-primary bg-white/5' : 'border-line/40 hover:border-line')}
                      >
                        <img src={sig.data} alt="sig" className="h-8 w-auto" />
                      </button>
                    ))}
                    {savedSignatures.length === 0 && <p className="text-xs text-muted">Save a signature first.</p>}
                  </div>
                  <button onClick={signDocument} disabled={!selectedSignature} className="btn-primary text-xs mt-3 w-full"><CheckCircle size={14} className="mr-1" /> Sign Document</button>
                </div>
              )}
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <h3 className="text-sm font-semibold text-hi mb-3">My Signatures</h3>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {savedSignatures.map(sig => (
                <div key={sig.id} className="flex items-center justify-between p-3 rounded-lg bg-ink/30 border border-line/20">
                  <img src={sig.data} alt="sig" className="h-10 w-auto" />
                  <button onClick={() => downloadSignature(sig)} className="p-1.5 rounded hover:bg-white/10 text-muted hover:text-hi"><Download size={14} /></button>
                </div>
              ))}
              {savedSignatures.length === 0 && <p className="text-xs text-muted">No signatures saved yet.</p>}
            </div>
          </Card>

          <Card>
            <h3 className="text-sm font-semibold text-hi mb-3">Signing History</h3>
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {signHistory.map(entry => (
                <div key={entry.id} className="p-3 rounded-lg bg-ink/30 border border-line/20">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-hi">{entry.documents?.title || 'Document'}</span>
                    <Chip tone="ok" className="text-[10px]">Signed</Chip>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-muted">
                    <Clock size={10} /> {new Date(entry.signed_at).toLocaleString()}
                  </div>
                  {entry.ip_address && <div className="text-[10px] text-muted mt-1">IP: {entry.ip_address}</div>}
                </div>
              ))}
              {signHistory.length === 0 && <p className="text-xs text-muted">No signing activity yet.</p>}
            </div>
          </Card>
        </div>
      </div>
    </Container>
  )
}
