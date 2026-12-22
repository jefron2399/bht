import type { CollectionConfig } from 'payload'
import { isStaff } from './Products'
import { invalidateCatalog } from '@/lib/catalog-invalidation'

export const Categories: CollectionConfig = {
  slug: 'categories',
  admin: {
    group: 'BHT Store',
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug', 'icon'],
  },
  access: {
    read: () => true,
    create: isStaff,
    update: isStaff,
    delete: isStaff,
  },
  hooks: {
    afterChange: [() => { invalidateCatalog() }],
    afterDelete: [() => { invalidateCatalog() }],
  },
  fields: [
    { name: 'name', type: 'text', required: true, unique: true, maxLength: 80 },
    { name: 'slug', type: 'text', required: true, unique: true, maxLength: 80, admin: { description: 'Lowercase URL style identifier, for example building-materials.' } },
    {
      name: 'icon',
      type: 'select',
      required: true,
      defaultValue: 'box',
      options: [
        { label: 'Box', value: 'box' },
        { label: 'Brick', value: 'brick' },
        { label: 'Hammer', value: 'hammer' },
        { label: 'Pipe', value: 'pipe' },
        { label: 'Electrical', value: 'bolt' },
        { label: 'Paint roller', value: 'roller' },
        { label: 'Garden', value: 'leaf' },
      ],
    },
  ],
}
