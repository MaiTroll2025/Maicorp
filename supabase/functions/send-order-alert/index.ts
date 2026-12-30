// Sends a transactional SMS to the MAI Corp owner when a customer creates an order.
// Required secrets: TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM_NUMBER, ORDER_ALERT_PHONE
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

function e164(value: string) {
  return /^\+[1-9]\d{7,14}$/.test(value)
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ ok: false, error: 'method_not_allowed' }, 405)

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? ''
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  const accountSid = Deno.env.get('TWILIO_ACCOUNT_SID') ?? ''
  const authToken = Deno.env.get('TWILIO_AUTH_TOKEN') ?? ''
  const from = Deno.env.get('TWILIO_FROM_NUMBER') ?? ''
  const to = Deno.env.get('ORDER_ALERT_PHONE') ?? ''
  if (!supabaseUrl || !anonKey || !serviceRoleKey || !accountSid || !authToken || !from || !to) {
    console.error('[send-order-alert] Required Supabase or Twilio secrets are not configured')
    return json({ ok: false, error: 'sms_not_configured' }, 503)
  }
  if (!e164(from) || !e164(to)) {
    console.error('[send-order-alert] Twilio sender or alert recipient is not in E.164 format')
    return json({ ok: false, error: 'invalid_phone_configuration' }, 503)
  }

  const authorization = req.headers.get('Authorization')
  if (!authorization) return json({ ok: false, error: 'authentication_required' }, 401)
  const accessToken = authorization.replace(/^Bearer\s+/i, '')
  if (!accessToken) return json({ ok: false, error: 'authentication_required' }, 401)

  const authClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authorization } },
  })
  const { data: authData, error: authError } = await authClient.auth.getUser(accessToken)
  if (authError || !authData.user) return json({ ok: false, error: 'authentication_required' }, 401)

  let orderId: string
  try {
    const body: unknown = await req.json()
    if (!body || typeof body !== 'object' || Array.isArray(body) || !('order_id' in body) || typeof body.order_id !== 'string' || !body.order_id) {
      return json({ ok: false, error: 'missing_order_id' }, 400)
    }
    orderId = body.order_id
  } catch {
    return json({ ok: false, error: 'invalid_json' }, 400)
  }

  const admin = createClient(supabaseUrl, serviceRoleKey)
  const markFailed = async (orderId: string, reason: string) => {
    const { error } = await admin.from('order_sms_alerts').update({
      status: 'FAILED',
      error: reason.slice(0, 1000),
      updated_at: new Date().toISOString(),
    }).eq('order_id', orderId).eq('status', 'SENDING')
    if (error) console.error('[send-order-alert] Failed to record SMS failure', error)
  }
  const { data: order, error: orderError } = await admin
    .from('orders')
    .select('id,customer_id,amount_cents,currency,status,products(name)')
    .eq('id', orderId)
    .maybeSingle()
  if (orderError) {
    console.error('[send-order-alert] Failed to load the order', orderError)
    return json({ ok: false, error: 'order_lookup_failed' }, 500)
  }
  if (!order) return json({ ok: false, error: 'order_not_found' }, 404)
  if (order.customer_id !== authData.user.id) return json({ ok: false, error: 'not_order_owner' }, 403)

  const { error: claimError } = await admin.from('order_sms_alerts').insert({
    order_id: order.id,
    status: 'SENDING',
    attempt_count: 1,
  })
  let claimed = !claimError
  if (claimError?.code === '23505') {
    const { data: failedAlert, error: previousError } = await admin
      .from('order_sms_alerts')
      .select('attempt_count,status')
      .eq('order_id', order.id)
      .maybeSingle()
    if (previousError) {
      console.error('[send-order-alert] Failed to inspect previous alert state', previousError)
      return json({ ok: false, error: 'alert_state_lookup_failed' }, 500)
    }
    if (failedAlert?.status !== 'FAILED') return json({ ok: true, duplicate: true })

    const { data: retry, error: retryError } = await admin
      .from('order_sms_alerts')
      .update({
        status: 'SENDING',
        attempt_count: failedAlert.attempt_count + 1,
        error: null,
        updated_at: new Date().toISOString(),
      })
      .eq('order_id', order.id)
      .eq('status', 'FAILED')
      .select('order_id')
      .maybeSingle()
    if (retryError) {
      console.error('[send-order-alert] Failed to claim a retry', retryError)
      return json({ ok: false, error: 'alert_claim_failed' }, 500)
    }
    claimed = Boolean(retry)
    if (!claimed) return json({ ok: true, duplicate: true })
  } else if (claimError) {
    console.error('[send-order-alert] Failed to claim order alert', claimError)
    return json({ ok: false, error: 'alert_claim_failed' }, 500)
  }

  if (!claimed) return json({ ok: true, duplicate: true })

  const relation = order.products
  const product = Array.isArray(relation) ? relation[0] : relation
  const amount = `${(order.amount_cents / 100).toFixed(2)} ${order.currency}`
  const message = `New MAI Corp order: ${product?.name ?? 'Order'} - ${amount} (${order.status}). Order ${order.id.slice(0, 8)}.`
  const form = new URLSearchParams({ To: to, From: from, Body: message })
  let response: Response
  try {
    response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(accountSid)}/Messages.json`, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${btoa(`${accountSid}:${authToken}`)}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: form,
    })
  } catch (error) {
    const reason = String(error)
    console.error('[send-order-alert] Twilio request failed', reason)
    await markFailed(order.id, reason)
    return json({ ok: false, error: 'twilio_request_failed' }, 502)
  }

  const responseText = await response.text()
  let result: { sid?: string; message?: string; code?: number } = {}
  try {
    result = JSON.parse(responseText)
  } catch {
    result = { message: 'Twilio returned an invalid response' }
  }
  if (!response.ok || !result.sid) {
    const reason = result.message ?? `Twilio returned HTTP ${response.status}`
    console.error('[send-order-alert] Twilio rejected the SMS', response.status, reason)
    await markFailed(order.id, reason)
    return json({ ok: false, error: 'twilio_send_failed' }, 502)
  }

  const { error: sentError } = await admin.from('order_sms_alerts').update({
    status: 'SENT',
    twilio_message_sid: result.sid,
    error: null,
    updated_at: new Date().toISOString(),
  }).eq('order_id', order.id)
  if (sentError) {
    console.error('[send-order-alert] SMS sent but alert status could not be saved', sentError)
    return json({ ok: false, error: 'alert_status_update_failed' }, 500)
  }
  return json({ ok: true, message_sid: result.sid })
})
