import { supabase } from '@/lib/supabase'

export async function sendOrderCreatedAlert(orderId: string): Promise<void> {
  try {
    const { data, error } = await supabase.functions.invoke('send-order-alert', {
      body: { order_id: orderId },
    })
    if (error) {
      console.error('[order-alert] Could not request the owner SMS alert', error)
      return
    }
    if (!data?.ok) console.error('[order-alert] The owner SMS alert was not sent', data?.error ?? 'Unknown error')
  } catch (error) {
    console.error('[order-alert] Could not request the owner SMS alert', error)
  }
}
