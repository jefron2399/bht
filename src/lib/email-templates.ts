interface AdminNotificationData {
  customerName: string
  email: string
  phone?: string | null
  productName: string
  quantity?: number | null
  message?: string | null
  createdAt: string
  requestUrl: string
}

interface CustomerConfirmationData {
  customerName: string
  productName: string
  requestUrl: string
}

interface CustomerStatusUpdateData {
  customerName: string
  productName: string
  status: string
  requestUrl: string
}

const siteName = 'BHT Hardware & Building Supplies'
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://yourdomain.co.za'

function baseTemplate(title: string, body: string, preview: string) {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${title}</title>
  <style>
    body { font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 0; background: #f4f6fa; color: #1a2530; }
    .wrapper { width: 100%; padding: 24px; background: #f4f6fa; }
    .card { max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #dce3ef; border-radius: 8px; overflow: hidden; }
    .header { background: #071226; color: #ffffff; padding: 24px 32px; text-align: center; }
    .header h1 { margin: 0; font-size: 20px; font-weight: 800; letter-spacing: -0.015em; }
    .body { padding: 24px 32px; }
    .body h2 { margin-top: 0; font-size: 18px; font-weight: 800; color: #071226; }
    .body p { margin: 0 0 12px; line-height: 1.6; font-size: 15px; color: #33404d; }
    .table { width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 14px; }
    .table td { padding: 8px 0; border-bottom: 1px solid #eef2f7; vertical-align: top; }
    .table td.label { width: 140px; font-weight: 700; color: #071226; padding-right: 16px; }
    .btn { display: inline-block; background: #d40a1e; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 5px; font-weight: 700; margin-top: 16px; }
    .footer { padding: 20px 32px; font-size: 13px; color: #7a8694; border-top: 1px solid #eef2f7; text-align: center; }
    .footer a { color: #2563eb; text-decoration: underline; }
    .muted { color: #7a8694; }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="card">
      <div class="header">
        <h1>${siteName}</h1>
      </div>
      <div class="body">
        ${body}
      </div>
      <div class="footer">
        <p class="muted">${siteName} &middot; Maitland, Cape Town</p>
        <p class="muted">You received this email because a request was submitted on <a href="${siteUrl}">${siteUrl}</a>.</p>
      </div>
    </div>
  </div>
</body>
</html>
`
}

export function newRequestAdminTemplate(data: AdminNotificationData) {
  const body = `
    <h2>New Customer Request</h2>
    <p>A new request has been submitted on the website.</p>
    <table class="table">
      <tr><td class="label">Customer</td><td>${data.customerName}</td></tr>
      <tr><td class="label">Email</td><td>${data.email}</td></tr>
      <tr><td class="label">Phone</td><td>${data.phone ?? '—'}</td></tr>
      <tr><td class="label">Item</td><td>${data.productName}</td></tr>
      <tr><td class="label">Quantity</td><td>${data.quantity != null ? String(data.quantity) : '—'}</td></tr>
      <tr><td class="label">Message</td><td>${data.message ?? '—'}</td></tr>
      <tr><td class="label">Received</td><td>${data.createdAt}</td></tr>
    </table>
    <a href="${data.requestUrl}" class="btn">View Request in Admin</a>
    <p class="muted" style="margin-top:16px;">Log in to the staff dashboard at <a href="${siteUrl}/admin">${siteUrl}/admin</a> to update the status and respond to the customer.</p>
  `
  return baseTemplate(`New request from ${data.customerName}`, body, `New customer request: ${data.productName}`)
}

export function customerConfirmationTemplate(data: CustomerConfirmationData) {
  const body = `
    <h2>Thank you for your request, ${data.customerName}</h2>
    <p>We&rsquo;ve received your request for <strong>${data.productName}</strong>.</p>
    <p>Our Maitland team will review it and get back to you using the contact details you provided. This request does not reserve stock.</p>
    <a href="${siteUrl}" class="btn">Visit BHT Hardware</a>
  `
  return baseTemplate(`Request received &mdash; ${data.productName}`, body, `Thank you for your request to BHT Hardware`)
}

export function customerStatusUpdateTemplate(data: CustomerStatusUpdateData) {
  const statusLabel = {
    new: 'New',
    contacted: 'Contacted',
    closed: 'Closed',
  }[data.status] ?? data.status

  const body = `
    <h2>Update on your request</h2>
    <p>Hi ${data.customerName},</p>
    <p>Your request for <strong>${data.productName}</strong> has been updated to <strong>${statusLabel}</strong>.</p>
    <p>We&rsquo;ll be in touch shortly if we need any further details.</p>
    <a href="${siteUrl}" class="btn">Visit BHT Hardware</a>
  `
  return baseTemplate(`Request update: ${data.productName}`, body, `Your BHT Hardware request has been updated`)
}