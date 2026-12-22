import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@payload-config'
import type { Metadata } from 'next'
import StorefrontProductDetail from './product-detail-view'
import { catalogTag, categories as builtInCategories } from '@/lib/bht'
import type { CatalogProduct } from '../../storefront'

export const revalidate = 300

async function getProductAndCatalog(idStr: string) {
  try {
    const payload = await getPayload({ config })

    // Fetch target product
    let targetDoc: any = null
    try {
      targetDoc = await payload.findByID({
        collection: 'products',
        id: idStr,
        depth: 1,
        overrideAccess: false,
      })
    } catch {
      // Try string vs number matching
      const { docs } = await payload.find({
        collection: 'products',
        where: { id: { equals: isNaN(Number(idStr)) ? idStr : Number(idStr) } },
        limit: 1,
        depth: 1,
      })
      if (docs.length > 0) targetDoc = docs[0]
    }

    if (!targetDoc || targetDoc.listed === false) {
      return null
    }

    // Fetch catalog for related products
    const { docs: catalogDocs } = await payload.find({
      collection: 'products',
      depth: 1,
      overrideAccess: false,
      pagination: false,
      sort: 'sku',
    })

    const mapDoc = (doc: any): CatalogProduct => {
      const { id, name, sku, category, categoryRef, description, image, imageUrl, availability, price, unit, sample } = doc
      const categoryValue = typeof categoryRef === 'object' && categoryRef?.slug ? categoryRef.slug : category
      const categoryLabel = typeof categoryRef === 'object' && categoryRef?.name
        ? categoryRef.name
        : builtInCategories.find(item => item.value === category)?.label || category
      const imgUrl = typeof image === 'object' && image?.url ? image.url : (typeof imageUrl === 'string' && imageUrl.trim() ? imageUrl.trim() : null)
      const imgAlt = typeof image === 'object' && image?.alt ? image.alt : name
      return {
        id, name, sku, category: categoryValue, categoryLabel, description, availability, price, unit, sample,
        image: imgUrl ? { url: imgUrl, alt: imgAlt } : null,
      }
    }

    const product = mapDoc(targetDoc)
    const catalog = catalogDocs.map(mapDoc)

    return { product, catalog }
  } catch (error) {
    console.error('Error fetching product details:', error)
    return null
  }
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const data = await getProductAndCatalog(id)
  if (!data) return { title: 'Product Not Found | BHT Hardware' }

  return {
    title: `${data.product.name} | BHT Hardware`,
    description: data.product.description.slice(0, 160),
    openGraph: {
      title: `${data.product.name} | BHT Hardware Maitland`,
      description: data.product.description,
      images: data.product.image?.url ? [{ url: data.product.image.url }] : [],
    },
  }
}

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const data = await getProductAndCatalog(id)

  if (!data) {
    notFound()
  }

  return <StorefrontProductDetail initialProduct={data.product} catalog={data.catalog} />
}
