import type { CollectionConfig } from 'payload'
import { isStaff } from './Products'

export const Tags: CollectionConfig = {
  slug: 'tags',
  access: {
    read: isStaff,
    create: isStaff,
    update: isStaff,
    delete: isStaff,
  },
  admin: {
    useAsTitle: 'name',
  },
  tags: true,
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
  ],
}
