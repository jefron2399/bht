import { APIError, type CollectionConfig } from 'payload'
import { backupEmail, contactEmail, requestChannel } from '@/lib/bht'
import { isStaff } from './Products'
import { sendEmail } from '@/lib/email'
import {
  customerConfirmationTemplate,
  customerStatusUpdateTemplate,
  newRequestAdminTemplate,
} from '@/lib/email-templates'

const adminEmails = [...new Set([
  process.env.ADMIN_NOTIFICATION_EMAIL ?? contactEmail,
  process.env.BACKUP_NOTIFICATION_EMAIL ?? backupEmail,
].map(email => email.trim()).filter(Boolean))]

function siteUrl() {
  return process.env.NEXT_PUBLIC_SITE_URL ?? 'https://yourdomain.co.za'
}

export const ProductRequests: CollectionConfig = {
  slug: 'product-requests',
  labels: { singular: 'Customer Request', plural: 'Customer Requests' },
  admin: {
    group: 'BHT Store',
    useAsTitle: 'customerName',
    defaultColumns: ['customerName', 'productName', 'quantity', 'status', 'createdAt'],
  },
  access: {
    create: ({ req }) => req.user?.collection === 'admins' || req.context[requestChannel] === true,
    read: isStaff,
    update: isStaff,
    delete: isStaff,
  },
  hooks: {
    beforeChange: [async ({ operation, data, req }) => {
      if (operation !== 'create' || !data) return data
      if (req.context[requestChannel] === true) data.status = 'new'
      if (data.product != null) {
        const id = data.product
        if ((typeof id !== 'string' && typeof id !== 'number') || !Number.isInteger(data.quantity) || data.quantity < 1 || data.quantity > 100000) {
          throw new APIError('Choose an item and enter a valid quantity.', 400)
        }
        const item = await req.payload.findByID({ collection: 'products', id, depth: 0, disableErrors: true, overrideAccess: false, user: req.user, req })
        if (!item?.listed) throw new APIError('This item is no longer listed.', 400)
        data.productName = item.name
      } else {
        if (typeof data.message !== 'string' || data.message.trim().length < 5) {
          throw new APIError('Tell us what you are looking for.', 400)
        }
        data.productName = 'General enquiry'
        data.quantity = null
      }
      return data
    }],
    afterChange: [async ({ operation, doc, previousDoc, req }) => {
      const baseUrl = siteUrl()
      const requestUrl = `${baseUrl}/admin/collections/product-requests/${doc.id}`

      if (operation === 'create' && adminEmails.length) {
        try {
          await sendEmail({
            to: adminEmails,
            subject: `New customer request: ${doc.productName}`,
            html: newRequestAdminTemplate({
              customerName: doc.customerName,
              email: doc.email,
              phone: doc.phone,
              productName: doc.productName,
              quantity: doc.quantity,
              message: doc.message,
              createdAt: doc.createdAt,
              requestUrl,
            }),
          })
        } catch (error) {
          req.payload.logger?.error(`Failed to send admin notification email: ${error instanceof Error ? error.message : String(error)}`)
        }

        try {
          await sendEmail({
            to: doc.email,
            subject: `Request received — ${doc.productName}`,
            html: customerConfirmationTemplate({
              customerName: doc.customerName,
              productName: doc.productName,
              requestUrl: baseUrl,
            }),
          })
        } catch (error) {
          req.payload.logger?.error(`Failed to send customer confirmation email: ${error instanceof Error ? error.message : String(error)}`)
        }
      }

      if (operation === 'update' && previousDoc && previousDoc.status !== doc.status && adminEmails.length) {
        try {
          await sendEmail({
            to: doc.email,
            subject: `Update on your request — ${doc.productName}`,
            html: customerStatusUpdateTemplate({
              customerName: doc.customerName,
              productName: doc.productName,
              status: doc.status,
              requestUrl: baseUrl,
            }),
          })
        } catch (error) {
          req.payload.logger?.error(`Failed to send status update email: ${error instanceof Error ? error.message : String(error)}`)
        }
      }
    }]},
  fields: [
    { name: 'customerName', type: 'text', required: true, maxLength: 100 },
    { name: 'email', type: 'email', required: true },
    { name: 'phone', type: 'text', maxLength: 30 },
    { name: 'product', type: 'relationship', relationTo: 'products', filterOptions: { listed: { equals: true } }, access: { update: () => false } },
    { name: 'productName', label: 'Requested item (at submission)', type: 'text', admin: { readOnly: true }, access: { create: () => false, update: () => false } },
    { name: 'quantity', type: 'number', min: 1, max: 100000 },
    { name: 'message', type: 'textarea', maxLength: 1600, admin: { rows: 3 } },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'new',
      options: ['new', 'contacted', 'closed'],
      access: { create: ({ req }) => req.user?.collection === 'admins' || req.context[requestChannel] === true, update: ({ req }) => req.user?.collection === 'admins' },
      admin: { position: 'sidebar' },
    },
  ],
}

