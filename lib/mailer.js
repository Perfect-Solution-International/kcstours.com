import nodemailer from 'nodemailer';

/**
 * Escapes HTML special characters in user-provided values before embedding in email markup.
 */
function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Creates a configured Nodemailer SMTP transporter from environment variables.
 */
export function createTransporter() {
  const host = process.env.SMTP_HOST || 'smtp.stackmail.com';
  const port = Number(process.env.SMTP_PORT || 465);
  const secure = process.env.SMTP_SECURE !== undefined
    ? process.env.SMTP_SECURE === 'true'
    : port === 465;

  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!user || !pass) {
    throw new Error('SMTP_USER and SMTP_PASS must be configured in environment variables.');
  }

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });
}

function formatRows(rows) {
  return rows
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(
      ([label, value]) => `
        <tr>
          <td style="padding: 8px 12px; border: 1px solid #E2E8F0; background: #F8FAFC; font-weight: 600; color: #002D59; width: 180px;">${escapeHtml(label)}</td>
          <td style="padding: 8px 12px; border: 1px solid #E2E8F0; color: #334155;">${escapeHtml(value)}</td>
        </tr>`
    )
    .join('');
}

function wrapEmailLayout(title, subtitle, rowsHtml, footerNote = '') {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 640px; margin: 0 auto; color: #1E293B;">
      <div style="background: #002D59; color: #ffffff; padding: 20px 24px; border-radius: 12px 12px 0 0;">
        <h2 style="margin: 0 0 4px 0; font-size: 20px;">${escapeHtml(title)}</h2>
        <p style="margin: 0; font-size: 13px; color: #CBD5E1;">${escapeHtml(subtitle)}</p>
      </div>
      <div style="border: 1px solid #E2E8F0; border-top: none; padding: 20px 24px; border-radius: 0 0 12px 12px; background: #ffffff;">
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          ${rowsHtml}
        </table>
        ${footerNote ? `<p style="margin-top: 16px; font-size: 12px; color: #64748B;">${escapeHtml(footerNote)}</p>` : ''}
      </div>
    </div>
  `;
}

/**
 * Formats subject and HTML/text bodies for a given form submission type.
 */
export function buildEmailContent(type, data) {
  switch (type) {
    case 'contact': {
      const subject = `New Contact Inquiry from ${data.name || 'Website Visitor'}`;
      const rows = [
        ['Name', data.name],
        ['Email', data.email],
        ['Phone / WhatsApp', data.phone],
        ['Country', data.country],
        ['Travel Month', data.travelMonth],
        ['Message', data.message],
      ];
      return {
        subject,
        replyTo: data.email,
        html: wrapEmailLayout(
          'New Contact Inquiry',
          'Submitted via KCSTours Contact Us page',
          formatRows(rows)
        ),
        text: rows.map(([k, v]) => `${k}: ${v || '-'}`).join('\n'),
      };
    }

    case 'booking': {
      const subject = `New Booking (${data.bookingRef || 'Pending'}) - ${data.itemTitle || 'Tour Experience'}`;
      const addonsText = Array.isArray(data.addons) && data.addons.length > 0
        ? data.addons.map((a) => a.label || a).join(', ')
        : 'None';
      const rows = [
        ['Booking Reference', data.bookingRef],
        ['Experience / Item', data.itemTitle],
        ['Category', data.itemType],
        ['Traveler Name', data.name],
        ['Email', data.email],
        ['Phone / WhatsApp', data.phone],
        ['Country', data.country],
        ['Start Date', data.startDate],
        ['Guests', `${data.adults || 0} Adults, ${data.children || 0} Children`],
        ['VIP Upgrades', addonsText],
        ['Payment Choice', data.paymentMethod],
        ['Special Requests', data.specialRequests],
      ];
      return {
        subject,
        replyTo: data.email,
        html: wrapEmailLayout(
          'New Booking Request',
          `Reference: ${data.bookingRef || 'N/A'}`,
          formatRows(rows)
        ),
        text: rows.map(([k, v]) => `${k}: ${v || '-'}`).join('\n'),
      };
    }

    case 'custom-tour': {
      const subject = `New Custom Trip Request from ${data.name || 'Traveler'} (${data.durationDays || '?'} Days)`;
      const rows = [
        ['Traveler Name', data.name],
        ['Email', data.email],
        ['Phone / WhatsApp', data.phone],
        ['Duration', `${data.durationDays || ''} Days`],
        ['Travel Month', data.travelMonth],
        ['Traveler Type', data.travelerType],
        ['Hotel Tier', data.hotelTier],
        ['Selected Destinations', Array.isArray(data.selectedDests) ? data.selectedDests.join(', ') : data.selectedDests],
        ['Interests', Array.isArray(data.interests) ? data.interests.join(', ') : data.interests],
        ['Notes', data.notes],
      ];
      return {
        subject,
        replyTo: data.email,
        html: wrapEmailLayout(
          'New Custom Trip Request',
          'Submitted via KCSTours Custom Trip Builder',
          formatRows(rows)
        ),
        text: rows.map(([k, v]) => `${k}: ${v || '-'}`).join('\n'),
      };
    }

    case 'newsletter': {
      const subject = `New Newsletter Subscriber: ${data.email}`;
      const rows = [['Subscriber Email', data.email]];
      return {
        subject,
        replyTo: data.email,
        html: wrapEmailLayout(
          'New Newsletter Subscription',
          'Submitted via KCSTours Homepage',
          formatRows(rows)
        ),
        text: `Subscriber Email: ${data.email}`,
      };
    }

    default:
      throw new Error(`Unsupported email type: ${type}`);
  }
}

/**
 * Sends an email via the configured Stackmail SMTP server.
 */
export async function sendEmail({ type, data }) {
  const transporter = createTransporter();
  const from = process.env.SMTP_FROM || `KCSTours <${process.env.SMTP_USER}>`;
  const to = process.env.EMAIL_TO || process.env.SMTP_USER;
  const content = buildEmailContent(type, data);

  return transporter.sendMail({
    from,
    to,
    replyTo: content.replyTo || undefined,
    subject: content.subject,
    text: content.text,
    html: content.html,
  });
}
