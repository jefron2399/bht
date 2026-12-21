import type { CollectionConfig } from 'payload'
import { createFolderField, createTagField } from 'payload'
import { isStaff } from './Products'
import { invalidateCatalog } from '@/lib/catalog-invalidation'

export const Media: CollectionConfig = {
  slug: 'media',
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
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
    createFolderField({ relationTo: 'folders' }),
    createTagField({ relationTo: 'tags' }),
  ],
  upload: {
    modifyResponseHeaders: ({ headers }) => {
      headers.set('Cache-Control', 'public, max-age=0, must-revalidate')
      return headers
    },
  },
}
