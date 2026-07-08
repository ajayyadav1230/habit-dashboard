import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.8'
import Stripe from 'https://esm.sh/stripe@14.19.0?target=deno'

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') || '', {
  // Use Deno-compatible fetch HTTP client
  httpClient: Stripe.createFetchHttpClient(),
})

serve(async (req) => {
  const signature = req.headers.get('Stripe-Signature')

  try {
    if (!signature) {
      return new Response(JSON.stringify({ error: 'Missing Stripe Signature' }), { status: 400 })
    }

    const body = await req.text()
    const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET')
    let event

    if (webhookSecret) {
      event = await stripe.webhooks.constructEventAsync(body, signature, webhookSecret)
    } else {
      // In development / local testing environments without webhook secret configured
      event = JSON.parse(body)
    }

    // Initialize Supabase Client with Admin service role to bypass database RLS checks
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Handle Subscription & Checkout Completed events
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object
      const userId = session.client_reference_id // Received from frontend during checkout

      if (userId) {
        const { error } = await supabase
          .from('profiles')
          .update({ is_pro: true })
          .eq('id', userId)

        if (error) throw error
      }
    } else if (event.type === 'customer.subscription.deleted') {
      const subscription = event.data.object
      const userId = subscription.metadata?.userId // Configured on session subscription metadata

      if (userId) {
        const { error } = await supabase
          .from('profiles')
          .update({ is_pro: false })
          .eq('id', userId)

        if (error) throw error
      }
    }

    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    })

  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' }
    })
  }
})
