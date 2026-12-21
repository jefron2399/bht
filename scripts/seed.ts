import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { randomBytes } from 'node:crypto'

// Ensure local environment variables are loaded before loading payload.config
const envPath = path.resolve(process.cwd(), '.env.local')
let envContents = existsSync(envPath) ? readFileSync(envPath, 'utf8') : ''
let payloadSecret = envContents.match(/^\s*PAYLOAD_SECRET\s*=\s*(.*)\s*$/m)?.[1]

if (!payloadSecret) {
  payloadSecret = randomBytes(48).toString('base64url')
  envContents += `${envContents && !envContents.endsWith('\n') ? '\n' : ''}PAYLOAD_SECRET=${payloadSecret}\n`
  writeFileSync(envPath, envContents, { flag: 'w' })
}
process.env.PAYLOAD_SECRET = process.env.PAYLOAD_SECRET || payloadSecret

const sampleProducts = [
  {
    name: 'PPC Surebuild Cement 50kg',
    sku: 'CEM-50',
    category: 'building',
    description: 'General purpose 42.5N cement suitable for all concrete, plaster, and mortar applications.',
    imageUrl: '/bht/sample-cement.jpg',
    price: 125.00,
    unit: '50kg bag',
    availability: 'in-stock',
    listed: true,
    sample: true,
  },
  {
    name: 'Red Clay Facing Bricks (Pallet of 500)',
    sku: 'BRK-RED-500',
    category: 'building',
    description: 'High strength, weather-resistant structural clay bricks for walling and building projects.',
    imageUrl: '/bht/sample-brick.jpg',
    price: 1850.00,
    unit: 'pallet',
    availability: 'in-stock',
    listed: true,
    sample: true,
  },
  {
    name: 'Standard Concrete Building Blocks',
    sku: 'BLK-190',
    category: 'building',
    description: '190mm hollow concrete blocks ideal for residential and commercial foundation walls.',
    imageUrl: '/bht/sample-block.jpg',
    price: 18.50,
    unit: 'each',
    availability: 'in-stock',
    listed: true,
    sample: true,
  },
  {
    name: 'Heavy Duty Reinforced Garden Hose Pipe 20m',
    sku: 'HSE-20M',
    category: 'garden',
    description: 'UV-resistant 3-layer reinforced garden hose pipe with brass fittings.',
    imageUrl: '/bht/sample-hose.jpg',
    price: 295.00,
    unit: 'each',
    availability: 'in-stock',
    listed: true,
    sample: true,
  },
  {
    name: 'Steel Claw Hammer 20oz Ergonomic Grip',
    sku: 'HMR-20OZ',
    category: 'tools',
    description: 'Drop-forged solid steel construction with anti-vibration rubberized cushion grip.',
    imageUrl: '/bht/sample-hammer.svg',
    price: 195.00,
    unit: 'each',
    availability: 'in-stock',
    listed: true,
    sample: true,
  },
  {
    name: 'Underground PVC Pressure Pipe 20mm & 110mm x 6m',
    sku: 'PVC-110-6M',
    category: 'plumbing',
    description: 'Heavy duty SABS approved PVC underground sewer, pressure and drainage pipe.',
    imageUrl: '/bht/sample-pipe.svg',
    price: 340.00,
    unit: '6m length',
    availability: 'in-stock',
    listed: true,
    sample: true,
  },
  {
    name: 'LED Bulb 9 W E27 Warm White',
    sku: 'BULB-9W-E27',
    category: 'electrical',
    description: 'Energy-saving 9W LED bulb with standard E27 screw fitting, 806 lumens output.',
    imageUrl: '/bht/sample-bulb.svg',
    price: 35.00,
    unit: 'each',
    availability: 'in-stock',
    listed: true,
    sample: true,
  },
  {
    name: 'Twin & Earth Electrical Wire 2.5mm² 100m Roll',
    sku: 'CBL-2.5-100',
    category: 'electrical',
    description: 'Copper house wiring cable for power sockets and electrical installations.',
    imageUrl: '/bht/sample-wire.svg',
    price: 980.00,
    unit: '100m roll',
    availability: 'in-stock',
    listed: true,
    sample: true,
  },
  {
    name: 'Matt Acrylic PVA Interior & Exterior Paint White 20L',
    sku: 'PNT-WHT-20L',
    category: 'paint',
    description: 'Durable weather-resistant washable wall coating with high coverage opacity.',
    imageUrl: '/bht/sample-paint.svg',
    price: 680.00,
    unit: '20L bucket',
    availability: 'in-stock',
    listed: true,
    sample: true,
  },
]

async function seed() {
  console.log('Seeding initial BHT Hardware sample catalog products...')
  const { default: configPromise } = await import('../src/payload.config')
  const { getPayload } = await import('payload')
  const payloadConfig = await configPromise
  const payload = await getPayload({ config: payloadConfig })

  const existing = await payload.find({
    collection: 'products',
    limit: 1,
  })

  if (existing.totalDocs > 0) {
    console.log(`Database already has ${existing.totalDocs} products. Skipping seeding.`)
    setTimeout(() => process.exit(0), 100)
    return
  }

  for (const item of sampleProducts) {
    await payload.create({
      collection: 'products',
      data: item as any,
    })
    console.log(`Created product: ${item.name} (${item.sku})`)
  }

  console.log('Seeding complete! 8 sample products created.')
  setTimeout(() => process.exit(0), 100)
}

seed().catch((err) => {
  console.error('Seeding failed:', err)
  process.exit(1)
})
