import type { NextApiRequest, NextApiResponse } from 'next';
import { supabase } from '@/lib/supabase';
import { Resend } from 'resend';
import type { NotificationConfig } from '@/lib/schema';

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

interface SubmitRequest {
  formId: string;
  table: string;
  data: Record<string, any>;
  notifications?: NotificationConfig;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Handle CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { formId, table, data, notifications }: SubmitRequest = req.body;

    if (!formId || !table || !data) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Add metadata
    const submission = {
      ...data,
      metadata: {
        ip: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
        userAgent: req.headers['user-agent'],
        referer: req.headers['referer'],
        submittedAt: new Date().toISOString(),
      },
    };

    // Save to Supabase
    const { error: dbError } = await supabase.from(table).insert([submission]);

    if (dbError) {
      console.error('Supabase error:', dbError);
      return res.status(500).json({ error: 'Failed to save submission' });
    }

    // Send email notification if configured
    if (notifications?.enabled && resend) {
      try {
        const emailBody = buildEmailBody(data, notifications.template, formId);

        await resend.emails.send({
          from: 'Form Submission <onboarding@resend.dev>', // Update this with your verified domain
          to: notifications.to,
          subject: notifications.subject,
          html: emailBody,
        });
      } catch (emailError) {
        console.error('Email error:', emailError);
        // Don't fail the submission if email fails
      }
    }

    return res.status(200).json({ success: true });
  } catch (error: any) {
    console.error('Submission error:', error);
    return res.status(500).json({ error: error.message || 'Internal server error' });
  }
}

// Build email body from template or default
function buildEmailBody(
  data: Record<string, any>,
  template: string | undefined,
  formId: string
): string {
  if (template) {
    // Replace {{fieldName}} with actual values
    let body = template;
    Object.keys(data).forEach((key) => {
      const value = Array.isArray(data[key]) ? data[key].join(', ') : data[key];
      body = body.replace(new RegExp(`{{${key}}}`, 'g'), String(value));
    });
    return body.replace(/\n/g, '<br>');
  }

  // Default template
  let html = `<h2>New submission for ${formId}</h2><br>`;
  html += '<table style="border-collapse: collapse; width: 100%;">';

  Object.entries(data).forEach(([key, value]) => {
    if (key !== 'metadata') {
      const displayValue = Array.isArray(value) ? value.join(', ') : String(value);
      html += `
        <tr style="border-bottom: 1px solid #ddd;">
          <td style="padding: 8px; font-weight: bold;">${key}</td>
          <td style="padding: 8px;">${displayValue}</td>
        </tr>
      `;
    }
  });

  html += '</table>';

  if (data.metadata) {
    html += '<br><p style="color: #666; font-size: 12px;">Submitted at: ' +
            data.metadata.submittedAt + '</p>';
  }

  return html;
}
