import { supabase } from './supabase'

const OPPORTUNITY_EMAIL_FUNCTION = 'send-opportunity-email'

export async function sendOpportunityEmail(userId: string, kind: string, data: any = {}) {
  try {
    const { data: user } = await supabase.from('users').select('email').eq('id', userId).maybeSingle()
    if (!user?.email) return

    const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/${OPPORTUNITY_EMAIL_FUNCTION}`
    const key = import.meta.env.VITE_SUPABASE_ANON_KEY ?? ''

    await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${key}`,
        'Content-Type': 'application/json',
        'apikey': key,
      },
      body: JSON.stringify({ kind, user_id: userId, data }),
    })
  } catch (e) {
    console.warn('[email] sendOpportunityEmail failed', e)
  }
}
