// Supabase Edge Function: send-opportunity-email
// Sends transactional emails for MAI Opportunities events.
// Required secret: RESEND_API_KEY
// Optional:        MAIL_FROM (defaults to "MAI Opportunities <opportunities@mai-corp.com>")
//
// POST body:
//   { kind, user_id, data }
//
// kind may be one of:
//   COURSE_AVAILABLE, PROGRAM_COMPLETED, GRANT_APPROVED, GRANT_DENIED, CERTIFICATE_READY
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const FROM_ADDRESS = Deno.env.get('MAIL_FROM') ?? 'MAI Opportunities <opportunities@mai-corp.com>'
const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY') ?? ''
const SITE_URL = Deno.env.get('PUBLIC_SITE_URL') ?? 'https://maicorp.online'

interface ReqBody { kind: string; user_id: string; data?: any }

function emailShell(title: string, body: string, ctaText: string, ctaUrl: string): string {
  return `<!doctype html><html><body style="margin:0;padding:0;background:#0b1220;color:#e6edf7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0b1220;padding:32px 0">
    <tr><td align="center">
      <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="background:#111a2c;border:1px solid #1f2a44;border-radius:14px;overflow:hidden">
        <tr><td style="background:linear-gradient(135deg,#7c3aed,#06b6d4);padding:24px 28px;color:#fff">
          <div style="font-size:11px;letter-spacing:.25em;text-transform:uppercase;opacity:.85">MAI Opportunities</div>
          <div style="font-size:22px;font-weight:600;margin-top:4px">${title}</div>
        </td></tr>
        <tr><td style="padding:24px 28px;font-size:15px;line-height:1.55">${body}</td></tr>
        <tr><td style="padding:0 28px 24px 28px"><a href="${ctaUrl}" style="display:inline-block;background:#06b6d4;color:#001020;padding:12px 18px;border-radius:8px;text-decoration:none;font-weight:600">${ctaText}</a></td></tr>
        <tr><td style="padding:18px 28px;border-top:1px solid #1f2a44;font-size:11px;color:#9aa6c2">
          MAI Opportunities · Nonprofit Entrepreneur Support · This is a transactional message.
        </td></tr>
      </table>
    </td></tr>
  </table></body></html>`
}

async function sendViaResend(to: string, subject: string, html: string) {
  if (!RESEND_API_KEY) return { ok: false, error: 'RESEND_API_KEY not configured' }
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ from: FROM_ADDRESS, to: [to], subject, html }),
  })
  const text = await res.text()
  if (!res.ok) return { ok: false, error: text }
  try { return { ok: true, ...JSON.parse(text) } } catch { return { ok: true, raw: text } }
}

function buildEmail(kind: string, data: any): { subject: string; title: string; body: string; ctaText: string; ctaUrl: string } {
  const baseUrl = SITE_URL
  switch (kind) {
    case 'COURSE_AVAILABLE':
      return {
        subject: 'New Course Available - MAI Opportunities',
        title: 'New Course Available',
        body: `Great news! A new course module is now available in your Entrepreneur Readiness Program. Continue your journey toward launching your business.<br><br><strong>Day ${data.day_number}: ${data.title}</strong>`,
        ctaText: 'Continue Program',
        ctaUrl: `${baseUrl}/opportunities/program`,
      }
    case 'PROGRAM_COMPLETED':
      return {
        subject: 'Congratulations! Program Completed - MAI Opportunities',
        title: 'Program Completed!',
        body: `Congratulations! You have completed the MAI Opportunities Entrepreneur Readiness Program. You are now eligible to apply for Business Launch Grants and receive MAI Corp graduate benefits.<br><br>Download your certificate and explore next steps.`,
        ctaText: 'View Certificate',
        ctaUrl: `${baseUrl}/opportunities/certificate`,
      }
    case 'GRANT_APPROVED':
      return {
        subject: 'Grant Application Approved - MAI Opportunities',
        title: 'Grant Approved!',
        body: `Your grant application has been approved. Award amount: <strong>$${data.amount ? (data.amount / 100).toFixed(2) : '0.00'}</strong>. We will contact you with disbursement details.`,
        ctaText: 'View Application',
        ctaUrl: `${baseUrl}/opportunities/grants`,
      }
    case 'GRANT_DENIED':
      return {
        subject: 'Grant Application Update - MAI Opportunities',
        title: 'Application Update',
        body: `Your grant application has been reviewed. Unfortunately, we are unable to award funding at this time. We encourage you to apply again in future cycles.`,
        ctaText: 'View Application',
        ctaUrl: `${baseUrl}/opportunities/grants`,
      }
    case 'CERTIFICATE_READY':
      return {
        subject: 'Your Certificate is Ready - MAI Opportunities',
        title: 'Certificate Ready',
        body: `Your MAI Opportunities Entrepreneur Readiness Certificate is ready for download. Show it to partners, funders, and customers as proof of your commitment.`,
        ctaText: 'Download Certificate',
        ctaUrl: `${baseUrl}/opportunities/certificate`,
      }
    default:
      return {
        subject: 'MAI Opportunities Update',
        title: 'Update',
        body: data?.message || 'You have a new update from MAI Opportunities.',
        ctaText: 'View Dashboard',
        ctaUrl: `${baseUrl}/opportunities/dashboard`,
      }
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return new Response('method not allowed', { status: 405, headers: corsHeaders })

  try {
    const body: ReqBody = await req.json()
    const { kind, user_id, data } = body

    if (!user_id || !kind) {
      return new Response(JSON.stringify({ error: 'user_id and kind are required' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const supabaseClient = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '')

    const { data: user } = await supabaseClient.from('users').select('email, full_name').eq('id', user_id).maybeSingle()
    if (!user?.email) {
      return new Response(JSON.stringify({ error: 'User not found' }), { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const email = buildEmail(kind, data)
    const result = await sendViaResend(user.email, email.subject, emailShell(email.title, email.body, email.ctaText, email.ctaUrl))

    await supabaseClient.from('notifications').insert({
      user_id,
      title: email.title,
      body: email.body.replace(/<[^>]*>/g, ' ').trim(),
    })

    return new Response(JSON.stringify({ ok: true, email: result }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }
})
