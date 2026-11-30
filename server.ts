import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';
import nodemailer from 'nodemailer';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const NOTIFY_EMAIL = process.env.NOTIFY_EMAIL || 'thecodespark3464@gmail.com';
const WHATSAPP_TO = (process.env.WHATSAPP_TO || '917398839769').replace(/\D/g, '') || '917398839769';
const FORMSUBMIT_ORIGIN = process.env.FORMSUBMIT_ORIGIN || 'http://localhost:3000';

interface LeadPayload {
  formType?: string;
  name?: string;
  email?: string;
  phone?: string;
  enquiryFor?: string;
  courseName?: string;
  batch?: string;
  amount?: string;
  couponCode?: string;
  city?: string;
  role?: string;
  experience?: string;
  portfolioUrl?: string;
  message?: string;
  allowMissingPhone?: boolean;
}

interface NormalizedLead {
  formType: string;
  name: string;
  email: string;
  phone: string;
  enquiryFor: string;
  courseName: string;
  batch: string;
  amount: string;
  couponCode: string;
  city: string;
  role: string;
  experience: string;
  portfolioUrl: string;
  message: string;
  submittedAtIst: string;
}

function cleanText(value: unknown, maxLen = 500): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function cleanHttpUrl(value: unknown): string {
  const raw = cleanText(value, 500);
  if (!raw) return '';
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    // Ignore non-URL strings
  }
  return '';
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function formatWhatsAppText(lead: NormalizedLead): string {
  const lines = [
    `*TheCodeSpark Technologies Private Limited*`,
    `*New Student Lead*`,
    `Form: ${lead.formType}`,
    `Name: ${lead.name}`,
    lead.phone ? `Mobile: +91 ${lead.phone}` : '',
    `Email: ${lead.email}`,
    lead.courseName ? `Course: ${lead.courseName}` : '',
    lead.enquiryFor && lead.enquiryFor !== lead.courseName ? `Enquiry: ${lead.enquiryFor}` : '',
    lead.batch ? `Batch: ${lead.batch}` : '',
    lead.amount ? `Fee/Amount: ${lead.amount}` : '',
    lead.couponCode ? `Coupon: ${lead.couponCode}` : '',
    lead.city ? `City: ${lead.city}` : '',
    lead.role ? `Role: ${lead.role}` : '',
    lead.experience ? `Experience: ${lead.experience}` : '',
    lead.portfolioUrl ? `Portfolio: ${lead.portfolioUrl}` : '',
    lead.message ? `Message: ${lead.message}` : '',
    `Time (IST): ${lead.submittedAtIst}`,
  ].filter(Boolean);

  return lines.join('\n');
}

function buildLeadRows(lead: NormalizedLead): Array<{ label: string; value: string; isMail?: boolean; isUrl?: boolean }> {
  const rows: Array<{ label: string; value: string; isMail?: boolean; isUrl?: boolean }> = [
    { label: 'Form Type', value: lead.formType },
    { label: 'Student Name', value: lead.name },
    { label: 'Email', value: lead.email, isMail: true },
  ];

  if (lead.phone) rows.push({ label: 'Mobile Number', value: `+91 ${lead.phone}` });
  if (lead.courseName) rows.push({ label: 'Course', value: lead.courseName });
  if (lead.enquiryFor && lead.enquiryFor !== lead.courseName) rows.push({ label: 'Enquiry For', value: lead.enquiryFor });
  if (lead.batch) rows.push({ label: 'Batch', value: lead.batch });
  if (lead.amount) rows.push({ label: 'Program Fee', value: lead.amount });
  if (lead.couponCode) rows.push({ label: 'Coupon Code', value: lead.couponCode });
  if (lead.city) rows.push({ label: 'City', value: lead.city });
  if (lead.role) rows.push({ label: 'Role', value: lead.role });
  if (lead.experience) rows.push({ label: 'Experience', value: lead.experience });
  if (lead.portfolioUrl) rows.push({ label: 'Portfolio / Resume', value: lead.portfolioUrl, isUrl: true });
  rows.push({ label: 'Time (IST)', value: lead.submittedAtIst });

  return rows;
}

async function sendViaSmtp(lead: NormalizedLead): Promise<'smtp' | null> {
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  if (!smtpUser || !smtpPass) {
    return null;
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });

  const rows = buildLeadRows(lead);
  const textLines = [
    `${lead.formType} — TheCodeSpark Technologies Private Limited`,
    '--------------------------------------------------------------------',
    ...rows.map((r) => `${r.label.padEnd(18, ' ')}: ${r.value}`),
    '',
    'Message / Notes:',
    lead.message || '(No additional message provided)',
  ];

  const htmlRows = rows
    .map((r) => {
      const safeLabel = escapeHtml(r.label);
      const safeVal = escapeHtml(r.value);
      let renderedVal = safeVal;
      if (r.isMail) {
        renderedVal = `<a href="mailto:${safeVal}" style="color:#ea580c;">${safeVal}</a>`;
      } else if (r.isUrl) {
        renderedVal = `<a href="${safeVal}" target="_blank" rel="noopener noreferrer" style="color:#ea580c;">${safeVal}</a>`;
      }
      return `<tr><td style="padding: 8px 0; color: #6b7280; width: 150px; vertical-align: top;"><strong>${safeLabel}:</strong></td><td style="padding: 8px 0;">${renderedVal}</td></tr>`;
    })
    .join('');

  const phoneTag = lead.phone ? ` (+91 ${lead.phone})` : '';

  await transporter.sendMail({
    from: `"TheCodeSpark Admissions" <${smtpUser}>`,
    to: NOTIFY_EMAIL,
    replyTo: lead.email,
    subject: `[${lead.formType}] ${lead.name}${phoneTag}`,
    text: textLines.join('\n'),
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 620px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden;">
        <div style="background: #ea580c; color: #ffffff; padding: 18px 24px;">
          <h2 style="margin: 0; font-size: 18px;">${escapeHtml(lead.formType)}</h2>
          <p style="margin: 4px 0 0; font-size: 12px; opacity: 0.9;">TheCodeSpark Technologies Private Limited</p>
        </div>
        <div style="padding: 20px 24px; color: #111827; font-size: 14px; line-height: 1.6;">
          <table style="width: 100%; border-collapse: collapse;">
            ${htmlRows}
          </table>
          <div style="margin-top: 16px; padding: 14px; background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px;">
            <div style="font-size: 12px; color: #6b7280; margin-bottom: 6px;"><strong>Message / Notes:</strong></div>
            <div style="white-space: pre-wrap;">${escapeHtml(lead.message || 'No additional message provided.')}</div>
          </div>
        </div>
      </div>
    `,
  });

  return 'smtp';
}

async function sendViaFormSubmit(lead: NormalizedLead) {
  const endpoint = `https://formsubmit.co/ajax/${encodeURIComponent(NOTIFY_EMAIL)}`;
  const phoneTag = lead.phone ? ` (+91 ${lead.phone})` : '';

  const payload: Record<string, string> = {
    form_type: lead.formType,
    name: lead.name,
    email: lead.email,
    phone: lead.phone ? `+91 ${lead.phone}` : 'Not provided',
    enquiry_for: lead.enquiryFor || lead.courseName || lead.role || lead.formType,
    submitted_at_ist: `${lead.submittedAtIst} IST`,
    message: lead.message || 'Please contact me regarding details.',
    _subject: `[${lead.formType}] ${lead.name}${phoneTag}`,
    _replyto: lead.email,
    _template: 'table',
    _captcha: 'false',
  };

  if (lead.courseName) payload.course = lead.courseName;
  if (lead.batch) payload.batch = lead.batch;
  if (lead.amount) payload.amount = lead.amount;
  if (lead.couponCode) payload.coupon_code = lead.couponCode;
  if (lead.city) payload.city = lead.city;
  if (lead.role) payload.role = lead.role;
  if (lead.experience) payload.experience = lead.experience;
  if (lead.portfolioUrl) payload.portfolio_url = lead.portfolioUrl;

  const response = await fetch(endpoint, {
    method: 'POST',
    signal: AbortSignal.timeout(15000),
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Origin: FORMSUBMIT_ORIGIN,
      Referer: `${FORMSUBMIT_ORIGIN}/`,
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(typeof data?.message === 'string' ? data.message : `FormSubmit HTTP ${response.status}`);
  }
  return data;
}

async function sendWhatsAppNotification(
  whatsappText: string
): Promise<{ sent: boolean; channel: string; error?: string }> {
  // 1. Meta WhatsApp Cloud API (if configured)
  const cloudToken = process.env.WHATSAPP_CLOUD_TOKEN;
  const cloudPhoneId = process.env.WHATSAPP_CLOUD_PHONE_NUMBER_ID;
  if (cloudToken && cloudPhoneId) {
    try {
      const response = await fetch(
        `https://graph.facebook.com/v20.0/${encodeURIComponent(cloudPhoneId)}/messages`,
        {
          method: 'POST',
          signal: AbortSignal.timeout(10000),
          headers: {
            Authorization: `Bearer ${cloudToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            to: WHATSAPP_TO,
            type: 'text',
            text: { body: whatsappText },
          }),
        }
      );
      if (response.ok) {
        return { sent: true, channel: 'meta-cloud-api' };
      }
      const errBody = await response.text().catch(() => '');
      return { sent: false, channel: 'meta-cloud-api', error: `HTTP ${response.status}: ${errBody.slice(0, 120)}` };
    } catch (err) {
      return {
        sent: false,
        channel: 'meta-cloud-api',
        error: err instanceof Error ? err.message : 'Meta Cloud request failed',
      };
    }
  }

  // 2. Twilio WhatsApp API (if configured)
  const twilioSid = process.env.TWILIO_ACCOUNT_SID;
  const twilioToken = process.env.TWILIO_AUTH_TOKEN;
  const twilioFrom = process.env.TWILIO_WHATSAPP_FROM;
  if (twilioSid && twilioToken && twilioFrom) {
    try {
      const toAddress = WHATSAPP_TO.startsWith('whatsapp:') ? WHATSAPP_TO : `whatsapp:+${WHATSAPP_TO}`;
      const fromAddress = twilioFrom.startsWith('whatsapp:') ? twilioFrom : `whatsapp:${twilioFrom}`;
      const auth = Buffer.from(`${twilioSid}:${twilioToken}`).toString('base64');

      const params = new URLSearchParams({
        From: fromAddress,
        To: toAddress,
        Body: whatsappText,
      });

      const response = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(twilioSid)}/Messages.json`,
        {
          method: 'POST',
          signal: AbortSignal.timeout(10000),
          headers: {
            Authorization: `Basic ${auth}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: params.toString(),
        }
      );

      if (response.ok) {
        return { sent: true, channel: 'twilio-whatsapp' };
      }
      const errBody = await response.text().catch(() => '');
      return { sent: false, channel: 'twilio-whatsapp', error: `HTTP ${response.status}: ${errBody.slice(0, 120)}` };
    } catch (err) {
      return {
        sent: false,
        channel: 'twilio-whatsapp',
        error: err instanceof Error ? err.message : 'Twilio request failed',
      };
    }
  }

  // 3. CallMeBot Free WhatsApp Gateway (if CALLMEBOT_APIKEY is configured)
  const callMeBotKey = process.env.CALLMEBOT_APIKEY;
  if (callMeBotKey) {
    try {
      const url = `https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(
        WHATSAPP_TO
      )}&text=${encodeURIComponent(whatsappText)}&apikey=${encodeURIComponent(callMeBotKey)}`;

      const response = await fetch(url, {
        method: 'GET',
        signal: AbortSignal.timeout(10000),
      });

      if (response.ok) {
        return { sent: true, channel: 'callmebot' };
      }
      const errBody = await response.text().catch(() => '');
      return { sent: false, channel: 'callmebot', error: `HTTP ${response.status}: ${errBody.slice(0, 120)}` };
    } catch (err) {
      return {
        sent: false,
        channel: 'callmebot',
        error: err instanceof Error ? err.message : 'CallMeBot request failed',
      };
    }
  }

  return { sent: false, channel: 'direct-link-only' };
}

async function handleLeadSubmission(req: Request, res: Response) {
  try {
    const body = (req.body || {}) as LeadPayload;
    const formType = cleanText(body.formType, 100) || 'Callback Request';
    const name = cleanText(body.name, 140);
    const email = cleanText(body.email, 180);
    const rawDigits = String(body.phone || '').replace(/\D/g, '');
    const phone = rawDigits.length > 10 ? rawDigits.slice(-10) : rawDigits;
    const allowMissingPhone = Boolean(body.allowMissingPhone) && formType.toLowerCase().includes('newsletter');

    if (!name || !email) {
      res.status(400).json({
        ok: false,
        error: 'Please enter your Name and Email address.',
      });
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({
        ok: false,
        error: 'Please enter a valid email address.',
      });
      return;
    }

    if (!allowMissingPhone && !/^\d{10}$/.test(phone)) {
      res.status(400).json({
        ok: false,
        error: 'Please enter a valid 10-digit mobile number.',
      });
      return;
    }

    const lead: NormalizedLead = {
      formType,
      name,
      email,
      phone: allowMissingPhone ? '' : phone,
      enquiryFor: cleanText(body.enquiryFor, 200) || 'Online Course (Website)',
      courseName: cleanText(body.courseName, 200),
      batch: cleanText(body.batch, 120),
      amount: cleanText(body.amount, 80),
      couponCode: cleanText(body.couponCode, 40),
      city: cleanText(body.city, 120),
      role: cleanText(body.role, 160),
      experience: cleanText(body.experience, 100),
      portfolioUrl: cleanHttpUrl(body.portfolioUrl),
      message: cleanText(body.message, 1500),
      submittedAtIst: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
    };

    const whatsappText = formatWhatsAppText(lead);
    const whatsappDirectUrl = `https://wa.me/${WHATSAPP_TO}?text=${encodeURIComponent(whatsappText)}`;

    console.info(
      `[Lead:${lead.formType}] ${lead.name} | ${lead.phone ? `+91 ${lead.phone}` : 'no-phone'} | ${lead.email}`
    );

    const whatsappPromise = sendWhatsAppNotification(whatsappText);

    let gmailChannel: 'smtp' | 'formsubmit' | 'failed' = 'formsubmit';
    let gmailSent = false;

    const smtpResult = await sendViaSmtp(lead).catch((err) => {
      console.error('SMTP email dispatch error:', err instanceof Error ? err.message : err);
      return null;
    });

    if (smtpResult) {
      gmailChannel = 'smtp';
      gmailSent = true;
    } else {
      try {
        await Promise.race([
          sendViaFormSubmit(lead).then(() => {
            gmailSent = true;
          }),
          new Promise<void>((resolve) => setTimeout(resolve, 4500)),
        ]);
        gmailChannel = 'formsubmit';
        gmailSent = true;
      } catch (err) {
        console.error('FormSubmit relay warning:', err instanceof Error ? err.message : err);
        gmailChannel = 'failed';
      }
    }

    const whatsappResult = await whatsappPromise;
    if (whatsappResult.error) {
      console.warn(`WhatsApp (${whatsappResult.channel}) warning:`, whatsappResult.error);
    }

    res.json({
      ok: true,
      gmailSent,
      gmailChannel,
      recipientEmail: NOTIFY_EMAIL,
      whatsappServerSent: whatsappResult.sent,
      whatsappChannel: whatsappResult.channel,
      whatsappTarget: `+${WHATSAPP_TO}`,
      whatsappDirectUrl,
      message: 'Your details have been received by TheCodeSpark admissions team.',
    });
  } catch (error) {
    const errMessage = error instanceof Error ? error.message : 'Unable to process request.';
    console.error('Lead submission error:', errMessage);
    res.status(502).json({
      ok: false,
      recipientEmail: NOTIFY_EMAIL,
      error: errMessage,
    });
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  app.post('/api/lead', handleLeadSubmission);
  app.post('/api/callback', handleLeadSubmission);

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    // Serve a lightweight /@vite/client shim when running in middleware mode
    // with HMR disabled so browsers never attempt a WebSocket connection to
    // unexposed port 24678 or trigger unhandled WebSocket rejections.
    app.get('/@vite/client', (_req: Request, res: Response) => {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache');
      res.send(`
const sheetsMap = new Map();
const linkSheetsMap = new Map();
if (typeof document !== 'undefined') {
  document.querySelectorAll('style[data-vite-dev-id]').forEach((el) => {
    sheetsMap.set(el.getAttribute('data-vite-dev-id'), el);
  });
  document.querySelectorAll('link[rel="stylesheet"][data-vite-dev-id]').forEach((el) => {
    linkSheetsMap.set(el.getAttribute('data-vite-dev-id'), el);
  });
}
let lastInsertedStyle;
export function updateStyle(id, content) {
  if (linkSheetsMap.has(id)) return;
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    if (!lastInsertedStyle) {
      document.head.appendChild(style);
      setTimeout(() => { lastInsertedStyle = undefined; }, 0);
    } else {
      lastInsertedStyle.insertAdjacentElement('afterend', style);
    }
    lastInsertedStyle = style;
  } else if (style.textContent !== content) {
    style.textContent = content;
  }
  sheetsMap.set(id, style);
}
export function removeStyle(id) {
  if (linkSheetsMap.has(id)) {
    document
      .querySelectorAll('link[rel="stylesheet"][data-vite-dev-id="' + CSS.escape(id) + '"]')
      .forEach((el) => el.remove());
    linkSheetsMap.delete(id);
  }
  const style = sheetsMap.get(id);
  if (style) {
    document.head.removeChild(style);
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    decline() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url, queryToInject) {
  if (url[0] !== '.' && url[0] !== '/') return url;
  const pathname = url.replace(/[?#].*$/, '');
  const { search, hash } = new URL(url, 'http://vite.dev');
  return pathname + '?' + queryToInject + (search ? '&' + search.slice(1) : '') + (hash || '');
}
export class ErrorOverlay {}
`);
    });

    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
        watch: null,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TheCodeSpark server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
