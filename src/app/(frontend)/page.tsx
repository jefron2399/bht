import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'
import config from '@payload-config'
import { catalogTag } from '@/lib/bht'
import Storefront, { type CatalogProduct } from './storefront'

export const revalidate = 300

const readCatalog = unstable_cache(async (): Promise<CatalogProduct[]> => {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'products',
    depth: 1,
    overrideAccess: false,
    pagination: false,
    sort: 'sku',
  })
  return docs.map((doc: any) => {
    const { id, name, sku, category, description, image, imageUrl, availability, price, unit, sample } = doc
    const imgUrl = typeof image === 'object' && image?.url ? image.url : (typeof imageUrl === 'string' && imageUrl.trim() ? imageUrl.trim() : null)
    const imgAlt = typeof image === 'object' && image?.alt ? image.alt : name
    return {
      id, name, sku, category, description, availability, price, unit, sample,
      image: imgUrl ? { url: imgUrl, alt: imgAlt } : null,
    }
  })
}, [catalogTag], { tags: [catalogTag], revalidate: 300 })

export default async function HomePage() {
  try {
    const products = await readCatalog()
    return <Storefront products={products} />
  } catch (error) {
    console.error('BHT catalog unavailable', error instanceof Error ? error.name : 'Unknown error')
    return <Storefront products={[]} unavailable />
  }
}
