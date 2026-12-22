import path from 'path'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { mcpPlugin } from '@payloadcms/plugin-mcp'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { en as adminLanguage } from '@payloadcms/translations/languages/en'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import { Admins } from './collections/Admins'
import { Categories } from './collections/Categories'
import { Media } from './collections/Media'
import { Folders } from './collections/Folders'
import { Tags } from './collections/Tags'
import { Products } from './collections/Products'
import { ProductRequests } from './collections/ProductRequests'
import { createSmtpEmailAdapter } from '@/lib/email-adapter'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

if (!process.env.PAYLOAD_SECRET) {
  throw new Error('PAYLOAD_SECRET is required. Run `pnpm dev` to create a local secret, or set it in your hosting environment.')
}

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'

export default buildConfig({
  secret: process.env.PAYLOAD_SECRET!,
  admin: {
    user: Admins.slug,
    meta: {
      titleSuffix: ' - BHT Hardware Admin',
      icons: [
        {
          rel: 'icon',
          type: 'image/svg+xml',
          url: '/bht/icon.svg',
        },
      ],
    },
    components: {
      graphics: {
        Logo: '/components/AdminLogo#AdminLogo',
        Icon: '/components/AdminIcon#AdminIcon',
      },
    },
    constrainWidth: true,
    dashboard: {
      widgets: [],
      defaultLayout: [
        { widgetSlug: 'activity', width: 'full' },
        { widgetSlug: 'collections', width: 'full' },
      ],
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  cors: [siteUrl].filter(Boolean),
  csrf: [siteUrl].filter(Boolean),
  editor: lexicalEditor(),
  db: sqliteAdapter({
    client: { url: process.env.DATABASE_URL || 'file:./bht-local.sqlite' },
  }),
  email: createSmtpEmailAdapter,
  i18n: {
    fallbackLanguage: 'en',
    supportedLanguages: { en: adminLanguage },
  },
  collections: [
    Admins,
    Categories,
    {
      ...Media,
      upload: {
        ...(typeof Media.upload === 'object' ? Media.upload : {}),
        staticDir: path.resolve(dirname, '../public/uploads'),
      },
    },
    Folders,
    Tags,
    Products,
    ProductRequests,
  ],
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  localization: {
    locales: [{ code: 'en', label: 'English' }],
    fallback: true,
    defaultLocale: 'en',
  },
  plugins: process.env.NODE_ENV === 'production' ? [] : [mcpPlugin({})],
})
