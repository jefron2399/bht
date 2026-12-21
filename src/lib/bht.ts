export const categories = [
  { value: 'building', label: 'Building Materials', icon: 'brick' },
  { value: 'tools', label: 'Tools & Hardware', icon: 'hammer' },
  { value: 'plumbing', label: 'Plumbing', icon: 'pipe' },
  { value: 'electrical', label: 'Electrical', icon: 'bolt' },
  { value: 'paint', label: 'Paint & Finishes', icon: 'roller' },
  { value: 'garden', label: 'Garden & Outdoor', icon: 'leaf' },
] as const

export const stockOptions = [
  { value: 'in-stock', label: 'In stock' },
  { value: 'low-stock', label: 'Low stock' },
  { value: 'out-of-stock', label: 'Out of stock' },
  { value: 'check', label: 'Check availability' },
] as const

export const catalogTag = 'bht-public-catalog'
export const facebook = 'https://www.facebook.com/photo/?fbid=122093162192085930&set=a.122093156312085930'
export const contactEmail = 'info@bhthardware.co.za'
export const backupEmail = 'bhthardwaretemp@gmail.com'
export const phoneDisplay = '079 506 4090'
export const phoneTel = '+27795064090'
export const whatsappNumber = '27795064090'
export const address = '266 Voortrekker Road, Cape Town, South Africa, 7405'
export const mapLink = 'https://www.google.com/maps?q=-33.92331,18.48558'
export const whatsappLink = (message: string) => `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`
export const requestChannel = 'bhtStorefrontRequest'

export function getFallbackImage(productName: string = '', category: string = ''): string {
  const nameLower = productName.toLowerCase()
  if (nameLower.includes('cement')) return '/bht/sample-cement.jpg'
  if (nameLower.includes('brick')) return '/bht/sample-brick.jpg'
  if (nameLower.includes('block')) return '/bht/sample-block.jpg'
  if (nameLower.includes('hose')) return '/bht/sample-hose.jpg'
  if (nameLower.includes('paint')) return '/bht/sample-paint.svg'
  if (nameLower.includes('bulb') || nameLower.includes('led')) return '/bht/sample-bulb.svg'
  if (nameLower.includes('pipe') || nameLower.includes('pvc')) return '/bht/sample-pipe.svg'
  if (nameLower.includes('hammer') || nameLower.includes('claw') || nameLower.includes('tool')) return '/bht/sample-hammer.svg'
  if (nameLower.includes('wire') || nameLower.includes('cable')) return '/bht/sample-wire.svg'

  switch (category) {
    case 'building': return '/bht/sample-cement.jpg'
    case 'tools': return '/bht/sample-hammer.svg'
    case 'plumbing': return '/bht/sample-pipe.svg'
    case 'electrical': return '/bht/sample-bulb.svg'
    case 'paint': return '/bht/sample-paint.svg'
    case 'garden': return '/bht/sample-hose.jpg'
    default: return '/bht/sample-hammer.svg'
  }
}

