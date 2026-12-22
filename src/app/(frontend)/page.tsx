import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'
import config from '@payload-config'
import { catalogTag, categories as builtInCategories } from '@/lib/bht'
import Storefront, { type CatalogCategory, type CatalogProduct } from './storefront'

export const dynamic = 'force-dynamic'

const readCatalog = unstable_cache(async (): Promise<{ products: CatalogProduct[]; categories: CatalogCategory[] }> => {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'products',
    depth: 1,
    overrideAccess: false,
    pagination: false,
    sort: 'sku',
  })
  const { docs: categoryDocs } = await payload.find({
    collection: 'categories',
    overrideAccess: true,
    pagination: false,
    sort: 'name',
  })
  const productList = docs.map((doc: any) => {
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
  })
  const categoryList = categoryDocs.length
    ? categoryDocs.map((item: any) => ({ value: item.slug, label: item.name, icon: item.icon || 'box' }))
    : builtInCategories.map(item => ({ value: item.value, label: item.label, icon: item.icon }))
  return { products: productList, categories: categoryList }
}, [catalogTag], { tags: [catalogTag], revalidate: 300 })

export default async function HomePage() {
  try {
    const catalog = await readCatalog()
    return <Storefront products={catalog.products} categories={catalog.categories} />
  } catch (error) {
    console.error('BHT catalog unavailable', error instanceof Error ? error.name : 'Unknown error')
    return <Storefront products={[]} categories={builtInCategories.map(item => ({ value: item.value, label: item.label, icon: item.icon }))} unavailable />
  }
}
