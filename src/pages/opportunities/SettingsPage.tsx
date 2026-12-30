import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/auth'
import { Container, Card, H1, Eyebrow } from '@/components/ui'
import { User, Mail, Shield } from 'lucide-react'

export function SettingsPage() {
  const { user } = useAuth()
  const [profile, setProfile] = useState<any>(null)
  const [entrepreneurProfile, setEntrepreneurProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadProfile()
  }, [])

  const loadProfile = async () => {
    setLoading(true)
    const { data: userData } = await supabase.from('users').select('*').eq('id', user?.id).maybeSingle()
    if (userData) setProfile(userData)

    const { data: ep } = await supabase.from('entrepreneur_profiles').select('*').eq('user_id', user?.id).maybeSingle()
    if (ep) setEntrepreneurProfile(ep)
    setLoading(false)
  }

  if (loading) return <Container className="py-12 text-center text-muted">Loading settings...</Container>

  return (
    <Container className="py-6">
      <div className="mb-6">
        <Eyebrow>Settings</Eyebrow>
        <H1 className="chrome-text">Account Settings</H1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-ink/40 border border-line/30 flex items-center justify-center">
              <User size={24} className="text-primary" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-hi">{profile?.full_name || 'User'}</h3>
              <p className="text-xs text-muted">{user?.email}</p>
            </div>
          </div>
          <div className="space-y-2 text-xs text-muted">
            <div className="flex items-center gap-2"><Shield size={12} /> Role: {profile?.role}</div>
            <div className="flex items-center gap-2"><Mail size={12} /> {user?.email}</div>
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <h3 className="text-sm font-semibold text-hi mb-4">Location & Preferences</h3>
          {entrepreneurProfile ? (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-muted block mb-1">Country</label>
                  <input value={entrepreneurProfile.location_country || ''} className="input text-sm" readOnly />
                </div>
                <div>
                  <label className="text-xs text-muted block mb-1">State</label>
                  <input value={entrepreneurProfile.location_state || ''} className="input text-sm" readOnly />
                </div>
                <div>
                  <label className="text-xs text-muted block mb-1">City</label>
                  <input value={entrepreneurProfile.location_city || ''} className="input text-sm" readOnly />
                </div>
                <div>
                  <label className="text-xs text-muted block mb-1">Zip</label>
                  <input value={entrepreneurProfile.location_zip || ''} className="input text-sm" readOnly />
                </div>
              </div>
              <p className="text-xs text-muted">Update your location from the Local Resources page for more relevant results.</p>
            </div>
          ) : (
            <p className="text-xs text-muted">No entrepreneur profile found. Please contact support.</p>
          )}
        </Card>
      </div>
    </Container>
  )
}
