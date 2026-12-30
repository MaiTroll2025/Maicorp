import { useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Container, H1, Card, Eyebrow, Chip } from '@/components/ui'
import { supabase } from '@/lib/supabase'

export function ResetPasswordPage() {
  const [step, setStep] = useState<'request' | 'reset' | 'done'>('request')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [err, setErr] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const nav = useNavigate()
  const [params] = useSearchParams()

  useEffect(() => {
    const hasToken = params.has('access_token') && params.get('type') === 'password_recovery'
    if (hasToken && step === 'request') setStep('reset')
  }, [params, step])

  const requestReset = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(null); setLoading(true)
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    })
    setLoading(false)
    if (error) { setErr(error.message); return }
    setStep('done')
  }

  const resetPassword = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(null); setLoading(true)
    if (password !== confirm) { setLoading(false); setErr('Passwords do not match'); return }
    if (password.length < 8) { setLoading(false); setErr('Password must be at least 8 characters'); return }
    const { error } = await supabase.auth.updateUser({ password })
    setLoading(false)
    if (error) { setErr(error.message); return }
    setStep('done')
    setTimeout(() => nav('/login'), 1500)
  }

  if (step === 'done') {
    return (
      <div className="min-h-screen grid place-items-center px-5 py-16">
        <Container className="max-w-md w-full">
          <Card className="mt-6 text-center">
            <Chip tone="ok">Password reset complete.</Chip>
            <p className="text-muted mt-3">You can sign in with your new password.</p>
            <Link to="/login" className="btn-primary mt-6 inline-block">Sign in</Link>
          </Card>
        </Container>
      </div>
    )
  }

  return (
    <div className="min-h-screen grid place-items-center px-5 py-16">
      <Container className="max-w-md w-full">
        <Card className="mt-6">
          {step === 'request' ? (
            <>
              <Eyebrow>Reset password</Eyebrow>
              <H1 className="mt-2 chrome-text text-4xl">Forgot your password?</H1>
              <p className="text-muted mb-6">Enter your email and we’ll send a reset link.</p>
              <form onSubmit={requestReset} className="space-y-4">
                <div>
                  <label className="label">Email</label>
                  <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                {err && <Chip tone="err">{err}</Chip>}
                <button className="btn-primary w-full justify-center" disabled={loading}>
                  {loading ? 'Sending…' : 'Send reset link'}
                </button>
              </form>
              <div className="mt-5 text-sm text-muted flex justify-between">
                <Link to="/login" className="hover:text-hi">Back to sign in</Link>
              </div>
            </>
          ) : (
            <>
              <Eyebrow>Set new password</Eyebrow>
              <H1 className="mt-2 chrome-text text-4xl">Choose a new password</H1>
              <form onSubmit={resetPassword} className="space-y-4">
                <div>
                  <label className="label">New password</label>
                  <input className="input" type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} />
                </div>
                <div>
                  <label className="label">Confirm new password</label>
                  <input className="input" type="password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
                </div>
                {err && <Chip tone="err">{err}</Chip>}
                <button className="btn-primary w-full justify-center" disabled={loading}>
                  {loading ? 'Resetting…' : 'Reset password'}
                </button>
              </form>
            </>
          )}
        </Card>
      </Container>
    </div>
  )
}
