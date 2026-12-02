import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import {
  BRAND,
  emailWrapper,
  emailHeader,
  detailRows,
  messageBlock,
  ctaBlock,
  emailFooter,
  escapeHtml,
} from '../_shared/email-template.ts';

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

const verticalLabel: Record<string, { eyebrow: string; title: string }> = {
  weddings: { eyebrow: 'A New Ceremony Inquiry', title: 'A wedding has arrived.' },
  events: { eyebrow: 'A New Event Inquiry', title: 'A new room awaits.' },
  teaching: { eyebrow: 'A New Mentorship Inquiry', title: 'A new student approaches.' },
  general: { eyebrow: 'A New Inquiry', title: 'A new message has arrived.' },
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
    const vertical = (body.vertical || 'general').toString().slice(0, 40);
    const date = (body.date || '').toString().trim().slice(0, 80);
    const venue = (body.venue || '').toString().trim().slice(0, 200);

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
        date: date || null,
        venue: venue || null,
        message,
        email_status: 'pending',
      })
      .select('id')
      .single();

    if (insertError) {
      console.error('Failed to store contact submission:', insertError.message);
    }
    const submissionId = inserted?.id ?? null;

    const subject = `New ${vertical} inquiry — ${name}`;
    const meta = verticalLabel[vertical] || verticalLabel.general;
    const timestamp = new Date().toLocaleString('en-CA', {
      timeZone: 'America/Edmonton',
      dateStyle: 'long',
      timeStyle: 'short',
    });

    const content =
      emailHeader(meta.eyebrow, meta.title) +
      `<tr><td style="padding:8px 56px 0;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
          ${detailRows([
            ['Name', escapeHtml(name)],
            ['Email', `<a href="mailto:${escapeHtml(email)}" style="color:${BRAND.colors.ink};text-decoration:none;border-bottom:1px solid ${BRAND.colors.gold};">${escapeHtml(email)}</a>`],
            ['Inquiry', escapeHtml(vertical)],
            ...(date ? [['Date', escapeHtml(date)] as [string, string]] : []),
            ...(venue ? [['Venue', escapeHtml(venue)] as [string, string]] : []),
            ['Received', escapeHtml(timestamp) + ' <span style="color:#9c958a;">MT</span>'],
          ])}
        </table>
      </td></tr>` +
      messageBlock(message) +
      ctaBlock(`Reply to ${name.split(' ')[0] || 'sender'}`, `mailto:${email}`, 'Replying sends a message directly to the visitor.') +
      emailFooter('You received this because a visitor submitted the contact form on gawryletzmusic.com.');

    const html = emailWrapper(content, `New ${vertical} inquiry from ${name}`);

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