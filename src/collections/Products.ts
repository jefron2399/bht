import type { Access, CollectionConfig } from 'payload'
import { categories, stockOptions } from '@/lib/bht'
import { invalidateCatalog } from '@/lib/catalog-invalidation'

export const isStaff: Access = ({ req }) => req.user?.collection === 'admins'

export const Products: CollectionConfig = {
  slug: 'products',
  admin: {
    group: 'BHT Store',
    useAsTitle: 'name',
    defaultColumns: ['name', 'sku', 'categoryRef', 'availability', 'price', 'listed', 'sample'],
  },
  access: {
    read: ({ req }) => req.user?.collection === 'admins' || { listed: { equals: true } },
    create: isStaff,
    update: isStaff,
    delete: isStaff,
  },
  hooks: {
    afterChange: [() => { invalidateCatalog() }],
    afterDelete: [() => { invalidateCatalog() }],
  },
  fields: [
    { name: 'name', type: 'text', required: true, maxLength: 100 },
    { name: 'sku', label: 'SKU / Item code', type: 'text', required: true, unique: true, maxLength: 60 },
    { name: 'category', type: 'select', index: true, options: categories.map(({ value, label }) => ({ value, label })), admin: { hidden: true } },
    { name: 'categoryRef', label: 'Category', type: 'relationship', relationTo: 'categories', index: true, admin: { description: 'Choose the category shown in the storefront.' } },
    { name: 'description', type: 'textarea', required: true, maxLength: 1600 },
    { name: 'image', type: 'upload', relationTo: 'media', admin: { description: 'Upload a media file, OR enter an Image URL link below.' } },
    { name: 'imageUrl', label: 'Image URL (link)', type: 'text', admin: { description: 'Direct image link (e.g. https://... or /bht/sample.jpg). Used if no uploaded file is selected.' } },
    { name: 'price', label: 'Price (ZAR, optional)', type: 'number', min: 0, admin: { step: 0.01, description: 'Leave empty to display “Ask for price”.' } },
    { name: 'unit', label: 'Unit (optional)', type: 'text', maxLength: 35, admin: { placeholder: 'e.g. bag, each, metre' } },
    { name: 'availability', type: 'select', required: true, defaultValue: 'check', options: stockOptions.map(option => ({ ...option })) },
    { name: 'listed', label: 'Visible in catalog', type: 'checkbox', defaultValue: true, index: true, admin: { position: 'sidebar' } },
    { name: 'sample', label: 'Sample listing', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar', description: 'Flag example photos, prices and availability as unconfirmed.' } },
  ],
}
