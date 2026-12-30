import { supabase } from './supabase'

export async function loadEntrepreneurProfile(userId: string) {
  const { data, error } = await supabase
    .from('entrepreneur_profiles')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle()
  if (error) {
    console.warn('[opportunity-auth] loadEntrepreneurProfile error', error.message)
    return null
  }
  return data
}

export async function getOpportunityRole(userId: string): Promise<string | null> {
  const { data, error } = await supabase
    .from('opportunity_admin_roles')
    .select('role')
    .eq('user_id', userId)
    .eq('active', true)
    .maybeSingle()
  if (error) {
    console.warn('[opportunity-auth] getOpportunityRole error', error.message)
    return null
  }
  return data?.role ?? null
}

export async function isOpportunityAdmin(userId: string): Promise<boolean> {
  const role = await getOpportunityRole(userId)
  if (role) return true
  const { data, error } = await supabase
    .from('users')
    .select('role')
    .eq('id', userId)
    .maybeSingle()
  if (error || !data) return false
  return data.role === 'CEO' || data.role === 'NONPROFIT_ADMIN'
}

export async function subscribeOpportunityNotifications(userId: string, handler: (payload: any) => void) {
  try {
    const ch = supabase.channel(`opportunity-notifications-${userId}`)
    ch.on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${userId}` }, (payload) => {
      handler(payload)
    })
    ch.subscribe()
    return () => { supabase.removeChannel(ch) }
  } catch {
    return () => {}
  }
}

export async function notifyOpportunityUser(userId: string, title: string, body: string) {
  try {
    await supabase.from('notifications').insert({
      user_id: userId,
      title,
      body,
    })
  } catch (e) {
    console.warn('[opportunity-auth] notifyOpportunityUser error', e)
  }
}
