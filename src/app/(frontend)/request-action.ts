'use server'

import { headers } from 'next/headers'
import { APIError, getPayload } from 'payload'
import config from '@payload-config'
import type { Product } from '@/payload-types'
import { requestChannel } from '@/lib/bht'

export async function sendRequest(form: FormData) {
  const text = (key: string) => {
    const value = form.get(key)
    return typeof value === 'string' ? value.trim() : ''
  }
  const customerName = text('customerName')
  const email = text('email').toLowerCase()
  const phone = text('phone')
  const message = text('message')
  const selected = text('product')
  const qty = text('quantity')
  if (text('website')) return { ok: false, message: 'Please try submitting the form again.' }
  if (!customerName || customerName.length > 100 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, message: 'Enter your name and a valid email address.' }
  }
  if (phone && (phone.length > 30 || !/^[+\d().\s-]+$/.test(phone))) {
    return { ok: false, message: 'Enter a valid phone number or leave it blank.' }
  }
  if (message.length > 1600 || (!selected && message.length < 5)) {
    return { ok: false, message: 'Tell us what you need (5–1,600 characters for a general enquiry).' }
  }
  if (selected && (!/^[a-zA-Z0-9_-]{1,100}$/.test(selected) || !/^\d{1,6}$/.test(qty) || Number(qty) < 1 || Number(qty) > 100000)) {
    return { ok: false, message: 'Enter a whole quantity between 1 and 100,000.' }
  }

  try {
    const payload = await getPayload({ config })
    const { user } = await payload.auth({ headers: await headers() })
    // Use the actual document ID after looking up the submitted identifier.
    const product: Product | null = selected ? await payload.findByID({
      collection: 'products',
      id: selected,
      user,
      overrideAccess: false,
      disableErrors: true,
      depth: 0,
    }) : null
    if (selected && !product?.listed) return { ok: false, message: 'This item is no longer listed. Try a general enquiry instead.' }
    await payload.create({
      collection: 'product-requests',
      data: {
        customerName, email, phone: phone || undefined, message: message || undefined,
        product: product?.id, quantity: product ? Number(qty) : undefined, status: 'new',
      },
      depth: 0,
      overrideAccess: false,
      context: { [requestChannel]: true },
      user,
    })
    return { ok: true, message: 'The BHT team can now review your request and get back to you using the details you provided.' }
  } catch (error) {
    if (error instanceof APIError && error.status === 400) {
      return { ok: false, message: 'Please check the details and make sure the item is still listed.' }
    }
    return { ok: false, message: "We couldn't send your request. Please try again shortly." }
  }
}
