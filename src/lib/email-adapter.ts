import nodemailer, { type Transporter, type SendMailOptions } from 'nodemailer'
import type { Payload } from 'payload'

/** Create a Payload EmailAdapter backed by SMTP (HostAfrica or any SMTP host). */
export function createSmtpEmailAdapter({ payload }: { payload: Payload }) {
  const host = process.env.EMAIL_SMTP_HOST
  const port = Number(process.env.EMAIL_SMTP_PORT ?? '587')
  const secure = port === 465
  const user = process.env.EMAIL_SMTP_USER
  const pass = process.env.EMAIL_SMTP_PASS
  const fromAddress = process.env.EMAIL_FROM ?? `BHT Hardware <noreply@${host ?? 'yourdomain.co.za'}>`
  const fromName = 'BHT Hardware'

  if (!host || !user || !pass) {
    // Return a no-op adapter when SMTP is not configured, so Payload still builds.
    return {
      defaultFromAddress: fromAddress,
      defaultFromName: fromName,
      name: 'smtp',
      sendEmail: async () => {
        payload.logger?.warn('SMTP email is not configured. Set EMAIL_SMTP_HOST, EMAIL_SMTP_USER, EMAIL_SMTP_PASS.')
      },
    }
  }

  let transporter: Transporter | null = null

  function getTransporter(): Transporter {
    if (!transporter) {
      transporter = nodemailer.createTransport({
        host,
        port,
        secure,
        auth: { user, pass },
        tls: process.env.EMAIL_SMTP_TLS_REJECT_UNAUTHORIZED === 'false' ? { rejectUnauthorized: false } : undefined,
      })
    }
    return transporter
  }

  return {
    defaultFromAddress: fromAddress,
    defaultFromName: fromName,
    name: 'smtp',
    sendEmail: async (message: SendMailOptions) => {
      const info = await getTransporter().sendMail(message)
      getTransporter().close()
      return info
    },
  }
}