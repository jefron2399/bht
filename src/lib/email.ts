import nodemailer, { type Transporter } from 'nodemailer'

interface EmailOptions {
  to: string | string[]
  subject: string
  html: string
  text?: string
}

export function isEmailConfigured(): boolean {
  return Boolean(process.env.EMAIL_SMTP_HOST && process.env.EMAIL_SMTP_USER && process.env.EMAIL_SMTP_PASS)
}

/** Build a nodemailer SMTP transporter from environment variables. */
function buildTransporter(): Transporter {
  const host = process.env.EMAIL_SMTP_HOST
  const port = Number(process.env.EMAIL_SMTP_PORT ?? '587')
  const secure = port === 465
  const user = process.env.EMAIL_SMTP_USER
  const pass = process.env.EMAIL_SMTP_PASS

  if (!host || !user || !pass) {
    throw new Error(
      'SMTP email is not configured. Set EMAIL_SMTP_HOST, EMAIL_SMTP_USER, and EMAIL_SMTP_PASS in your environment variables.'
    )
  }

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
    // Allow self-signed certs on some shared hosts; disable in production if you have valid certs.
    tls: process.env.EMAIL_SMTP_TLS_REJECT_UNAUTHORIZED === 'false' ? { rejectUnauthorized: false } : undefined,
  })
}

/** Send a single email via SMTP. Returns the nodemailer message info. */
export async function sendEmail(options: EmailOptions) {
  if (!isEmailConfigured()) {
    console.warn('[Email] Skipping email delivery because SMTP is not configured in environment variables.')
    return null
  }
  const from = process.env.EMAIL_FROM ?? `BHT Hardware <noreply@${process.env.EMAIL_SMTP_HOST ?? 'bhthardware.co.za'}>`
  const transporter = buildTransporter()

  try {
    const info = await transporter.sendMail({
      from,
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text,
    })
    return info
  } finally {
    transporter.close()
  }
}

/** Verify SMTP connectivity. Useful for startup checks. */
export async function verifyEmailConfig() {
  if (!isEmailConfigured()) return false
  const transporter = buildTransporter()
  try {
    await transporter.verify()
    return true
  } catch {
    return false
  } finally {
    transporter.close()
  }
}
