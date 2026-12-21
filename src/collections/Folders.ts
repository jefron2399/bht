import type { CollectionConfig } from 'payload'
import { isStaff } from './Products'

export const Folders: CollectionConfig = {
  slug: 'folders',
  access: {
    read: isStaff,
    create: isStaff,
    update: isStaff,
    delete: isStaff,
  },
  admin: {
    useAsTitle: 'name',
  },
  folders: true,
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
  ],
}
