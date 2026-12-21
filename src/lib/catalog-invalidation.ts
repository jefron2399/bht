import { revalidateTag } from 'next/cache'
import { catalogTag } from './bht'

export function invalidateCatalog() {
  try {
    revalidateTag(catalogTag, { expire: 0 })
  } catch (error) {
    // CLI writes do not run inside a Next.js request.
    if (!(error instanceof Error) || !error.message.includes('static generation store missing')) throw error
  }
}
