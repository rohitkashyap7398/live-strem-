export const OWNER_GMAIL = 'thecodespark3464@gmail.com';
export const OWNER_WHATSAPP_NUMBER = '917398839769';

export interface StudentLeadInput {
  formType: string;
  name: string;
  email: string;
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

export interface LeadSubmissionResult {
  ok: boolean;
  gmailSent: boolean;
  gmailChannel: string;
  whatsappServerSent: boolean;
  whatsappChannel: string;
  whatsappDirectUrl: string;
  mailtoUrl: string;
}

export function normalizeIndianPhone(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  return digits.length > 10 ? digits.slice(-10) : digits;
}

export function buildLeadSummaryText(lead: StudentLeadInput): string {
  const phone = normalizeIndianPhone(lead.phone || '');
  const submittedAtIst = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

  return [
    `*TheCodeSpark Technologies Private Limited*`,
    `*New Student Lead*`,
    `Form: ${lead.formType}`,
    `Name: ${lead.name.trim()}`,
    phone ? `Mobile: +91 ${phone}` : '',
    `Email: ${lead.email.trim()}`,
    lead.courseName ? `Course: ${lead.courseName.trim()}` : '',
    lead.enquiryFor && lead.enquiryFor !== lead.courseName
      ? `Enquiry: ${lead.enquiryFor.trim()}`
      : '',
    lead.batch ? `Batch: ${lead.batch.trim()}` : '',
    lead.amount ? `Fee/Amount: ${lead.amount.trim()}` : '',
    lead.couponCode ? `Coupon: ${lead.couponCode.trim()}` : '',
    lead.city ? `City: ${lead.city.trim()}` : '',
    lead.role ? `Role: ${lead.role.trim()}` : '',
    lead.experience ? `Experience: ${lead.experience.trim()}` : '',
    lead.portfolioUrl ? `Portfolio: ${lead.portfolioUrl.trim()}` : '',
    lead.message?.trim() ? `Message: ${lead.message.trim()}` : '',
    `Time (IST): ${submittedAtIst}`,
  ]
    .filter(Boolean)
    .join('\n');
}

export function buildWhatsAppDirectUrl(lead: StudentLeadInput): string {
  const summaryText = buildLeadSummaryText(lead);
  return `https://wa.me/${OWNER_WHATSAPP_NUMBER}?text=${encodeURIComponent(summaryText)}`;
}

export function buildMailtoDirectUrl(lead: StudentLeadInput): string {
  const phone = normalizeIndianPhone(lead.phone || '');
  const phoneTag = phone ? ` (+91 ${phone})` : '';
  const subject = encodeURIComponent(`[${lead.formType}] ${lead.name.trim()}${phoneTag}`);
  const body = encodeURIComponent(buildLeadSummaryText(lead).replace(/\*/g, ''));
  return `mailto:${OWNER_GMAIL}?subject=${subject}&body=${body}`;
}

async function submitViaStaticFormSubmit(fields: Record<string, string>) {
  try {
    const relayPromise = fetch(
      `https://formsubmit.co/ajax/${encodeURIComponent(OWNER_GMAIL)}`,
      {
        method: 'POST',
        keepalive: true,
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(fields),
      }
    ).then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return 'ok' as const;
    });

    const outcome = await Promise.race([
      relayPromise,
      new Promise<'pending'>((resolve) => setTimeout(() => resolve('pending'), 5000)),
    ]);

    if (outcome === 'pending') {
      void relayPromise.catch(() => undefined);
    }
  } catch {
    // Fallback to hidden HTML form submission when third-party AJAX is blocked
    const iframeName = `tcs_lead_${Date.now()}`;
    const iframe = document.createElement('iframe');
    iframe.name = iframeName;
    iframe.className = 'hidden';
    document.body.appendChild(iframe);

    const form = document.createElement('form');
    form.method = 'POST';
    form.action = `https://formsubmit.co/${encodeURIComponent(OWNER_GMAIL)}`;
    form.target = iframeName;
    form.className = 'hidden';

    Object.entries(fields).forEach(([key, value]) => {
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = key;
      input.value = value;
      form.appendChild(input);
    });

    document.body.appendChild(form);
    form.submit();

    window.setTimeout(() => {
      form.remove();
      iframe.remove();
    }, 15000);
  }
}

export async function submitStudentLead(input: StudentLeadInput): Promise<LeadSubmissionResult> {
  const name = input.name.trim();
  const email = input.email.trim();
  const phone = normalizeIndianPhone(input.phone || '');
  const allowMissingPhone = Boolean(input.allowMissingPhone);

  if (!name || !email) {
    throw new Error('Please enter your Name and Email address.');
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Please enter a valid email address.');
  }

  if (!allowMissingPhone && !/^\d{10}$/.test(phone)) {
    throw new Error('Please enter a valid 10-digit mobile number.');
  }

  const normalizedInput: StudentLeadInput = {
    ...input,
    name,
    email,
    phone,
  };

  const fallbackWhatsappUrl = buildWhatsAppDirectUrl(normalizedInput);
  const mailtoUrl = buildMailtoDirectUrl(normalizedInput);

  try {
    const response = await fetch('/api/lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...normalizedInput,
        phone,
      }),
    });

    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data?.ok) {
        throw new Error(data?.error || 'Unable to submit your details right now.');
      }
      return {
        ok: true,
        gmailSent: Boolean(data.gmailSent),
        gmailChannel: String(data.gmailChannel || 'smtp'),
        whatsappServerSent: Boolean(data.whatsappServerSent),
        whatsappChannel: String(data.whatsappChannel || 'direct-link-only'),
        whatsappDirectUrl:
          typeof data.whatsappDirectUrl === 'string' && data.whatsappDirectUrl.startsWith('https://wa.me/')
            ? data.whatsappDirectUrl
            : fallbackWhatsappUrl,
        mailtoUrl,
      };
    }
  } catch (err) {
    // Re-throw explicit validation errors returned by server or validation step
    if (
      err instanceof Error &&
      (err.message.includes('10-digit') ||
        err.message.includes('Name and Email') ||
        err.message.includes('valid email'))
    ) {
      throw err;
    }
  }

  // Static/offline fallback relay to owner Gmail
  const submittedAt = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
  const phoneTag = phone ? ` (+91 ${phone})` : '';

  const fallbackFields: Record<string, string> = {
    form_type: input.formType,
    name,
    email,
    phone: phone ? `+91 ${phone}` : 'Not provided',
    enquiry_for: input.enquiryFor || input.courseName || input.role || input.formType,
    message: input.message?.trim() || 'Please contact me regarding details.',
    submitted_at_ist: `${submittedAt} IST`,
    _subject: `[${input.formType}] ${name}${phoneTag}`,
    _replyto: email,
    _template: 'table',
    _captcha: 'false',
  };

  if (input.courseName) fallbackFields.course = input.courseName;
  if (input.batch) fallbackFields.batch = input.batch;
  if (input.amount) fallbackFields.amount = input.amount;
  if (input.couponCode) fallbackFields.coupon_code = input.couponCode;
  if (input.city) fallbackFields.city = input.city;
  if (input.role) fallbackFields.role = input.role;
  if (input.experience) fallbackFields.experience = input.experience;
  if (input.portfolioUrl) fallbackFields.portfolio_url = input.portfolioUrl;

  await submitViaStaticFormSubmit(fallbackFields);

  return {
    ok: true,
    gmailSent: true,
    gmailChannel: 'formsubmit',
    whatsappServerSent: false,
    whatsappChannel: 'direct-link-only',
    whatsappDirectUrl: fallbackWhatsappUrl,
    mailtoUrl,
  };
}
