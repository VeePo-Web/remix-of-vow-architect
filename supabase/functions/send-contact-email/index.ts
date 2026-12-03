import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { buildInquiryEmail } from '../_shared/email-template.ts';

const GATEWAY_URL = 'https://connector-gateway.lovable.dev/resend';
const TO_EMAIL = 'parker@veepo.ca';

interface Payload {
  name: string;
  email: string;
  message?: string;
  vertical?: 'weddings' | 'events' | 'teaching' | string;
  date?: string;
  venue?: string;
  website?: string;
}

const SERVICE_LABELS: Record<string, string> = {
  weddings: 'Weddings',
  events: 'Events',
  teaching: 'Teaching',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!LOVABLE_API_KEY) throw new Error('LOVABLE_API_KEY is not configured');
    if (!RESEND_API_KEY) throw new Error('RESEND_API_KEY is not configured');
    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error('Database credentials are not configured');
    }

    const body = (await req.json()) as Payload;
    if ((body.website || '').toString().trim()) {
      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const name = (body.name || '').toString().trim().slice(0, 200);
    const email = (body.email || '').toString().trim().slice(0, 320);
    const message = (body.message || '').toString().trim().slice(0, 5000);
    const rawVertical = (body.vertical || '').toString().trim().toLowerCase().slice(0, 40);
    const vertical = rawVertical || 'general';
    const serviceLabel = SERVICE_LABELS[rawVertical];

    if (name.length < 2 || !/^\S+@\S+\.\S+$/.test(email) || !message) {
      return new Response(JSON.stringify({ error: 'Invalid input' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: inserted, error: insertError } = await admin
      .from('contact_submissions')
      .insert({
        service: vertical,
        name,
        email,
        date: null,
        venue: null,
        message,
        email_status: 'pending',
      })
      .select('id')
      .single();

    if (insertError) {
      console.error('Failed to store contact submission:', insertError.message);
    }
    const submissionId = inserted?.id ?? null;

    const subject = serviceLabel
      ? `New inquiry — ${name} (${serviceLabel})`
      : `New inquiry — ${name}`;
    const timestamp = new Date().toLocaleString('en-CA', {
      timeZone: 'America/Edmonton',
      dateStyle: 'long',
      timeStyle: 'short',
    });

    const html = buildInquiryEmail({
      name,
      email,
      message,
      serviceLabel,
      timestamp,
    });

    const res = await fetch(`${GATEWAY_URL}/emails`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        'X-Connection-Api-Key': RESEND_API_KEY,
      },
      body: JSON.stringify({
        from: 'Gawryletz Music Services <noreply@gawryletzmusic.com>',
        to: [TO_EMAIL],
        reply_to: email,
        subject,
        html,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      console.error('Resend error', res.status, data);
      if (submissionId) {
        await admin
          .from('contact_submissions')
          .update({
            email_status: 'failed',
            email_error: JSON.stringify(data).slice(0, 500),
          })
          .eq('id', submissionId);
      }
      return new Response(JSON.stringify({ error: 'Send failed', details: data, submissionId }), {
        status: 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (submissionId) {
      await admin
        .from('contact_submissions')
        .update({ email_status: 'sent', email_error: null })
        .eq('id', submissionId);
    }

    return new Response(JSON.stringify({ success: true, id: data.id, submissionId }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown error';
    console.error('send-contact-email error:', msg);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});