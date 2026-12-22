'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState, useTransition, type FormEvent, type ReactNode } from 'react'
import { address, backupEmail, contactEmail, facebook, getFallbackImage, mapLink, phoneDisplay, phoneTel, stockOptions, whatsappLink } from '@/lib/bht'
import type { Product } from '@/payload-types'
import { sendRequest } from './request-action'

export type CatalogCategory = { value: string; label: string; icon: string }

export type CatalogProduct = Pick<Product, 'id' | 'name' | 'sku' | 'description' | 'availability' | 'price' | 'unit' | 'sample'> & {
  category: string
  categoryLabel: string
  image: { url: string; alt: string } | null
}

export type QuoteItem = {
  product: CatalogProduct
  quantity: number
}

const icons: Record<string, ReactNode> = {
  arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
  pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
  quote: <><path d="M21 11.5a8.4 8.4 0 0 1-8.7 8.1H4l1.7-4A8 8 0 0 1 4 11.5a8.5 8.5 0 0 1 17 0Z"/><path d="M8 10h8m-8 4h5"/></>,
  brick: <><rect x="2.5" y="5" width="19" height="14" rx="1"/><path d="M3 12h18M8 5v7m8-7v7m-4 0v7"/></>,
  hammer: <><path d="m13 11-8.5 9a1.8 1.8 0 0 1-2.5-2.5l8.5-9m-.5-4 3-2a2 2 0 0 1 2.4.2l5 5a2 2 0 0 1 0 2.8l-2 2-8.4-8Z"/><path d="m15 6 2-2"/></>,
  pipe: <><path d="M3 4h9v4H3zm9 12h9v4h-9zM5 8v6a4 4 0 0 0 4 4h3m-2-10v5h8v3"/></>,
  bolt: <path d="m13 2-9 12h7l-1 8 10-12h-7l1-8Z"/>,
  roller: <><rect x="3" y="3" width="13" height="5" rx="1"/><path d="M16 5h4v5l-9 3v3"/><rect x="9" y="16" width="4" height="6" rx="1"/></>,
  leaf: <><path d="M20 4c-8 0-15 3-15 10a5 5 0 0 0 5 5c7 0 10-7 10-15ZM3 21l10-10"/></>,
  search: <><circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/></>,
  box: <><path d="m12 3 9 5v8l-9 5-9-5V8Zm-9 5 9 5 9-5m-9 5v8M7.5 5.5l9 5"/></>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  check: <path d="m5 12 4 4L19 6"/>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></>,
  phone: <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.8 2.1Z"/>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  whatsapp: <><path d="M20.5 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20l1.2-4.6a8.5 8.5 0 1 1 16.3-3.9Z"/><path d="M9 8.5c.3-.5.6-.5.9-.5h.4c.2 0 .4.1.5.4l.7 1.7c.1.2.1.4-.1.6l-.6.7c-.2.2-.2.4 0 .6.5.9 1.2 1.6 2.1 2.1.2.1.4.1.6-.1l.7-.8c.2-.2.4-.2.6-.1l1.6.8c.2.1.3.3.3.5 0 .4-.2 1-.6 1.3-.4.4-1 .6-1.7.5-1-.1-2.3-.7-3.6-1.8-1.1-.9-2-2.2-2.3-3.2-.3-1 0-2 .5-2.7Z"/></>,
  facebook: <path d="M14 8h3V4h-3a5 5 0 0 0-5 5v3H6v4h3v4h4v-4h3l1-4h-4V9a1 1 0 0 1 1-1Z"/>,
  grid: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></>,
  eye: <><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></>,
  plus: <path d="M12 5v14M5 12h14"/>,
  minus: <path d="M5 12h14"/>,
  trash: <><path d="M3 6h18m-2 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></>,
  sort: <path d="m3 16 4 4 4-4m-4 4V4m14 4-4-4-4 4m4-4v16"/>,
  cart: <><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/></>,
  external: <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6m4-3h6v6m-11 5L21 3"/>,
}

function Icon({ name, className = 'size-5' }: { name: string; className?: string }) {
  return <svg className={className} aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{icons[name]}</svg>
}

const wrap = 'mx-auto w-full max-w-[1328px] px-5 sm:px-8 lg:px-12'
const primary = 'inline-flex min-h-12 cursor-pointer items-center justify-center gap-2.5 rounded-[5px] bg-bht-red px-5 text-sm font-bold text-white transition-all hover:bg-[#a91120] hover:scale-[1.02] active:scale-95 disabled:cursor-wait disabled:bg-[#8b3440]'
const field = 'mt-1.5 min-h-11 w-full rounded-[5px] border border-[#aeb8c8] bg-white px-3 py-2 text-sm font-normal text-bht-ink focus:border-bht-blue focus:outline-none'

function Logo({ light = false }: { light?: boolean }) {
  const [failed, setFailed] = useState(false)
  return (
    <Link href="/" aria-label="BHT Hardware home" className={`inline-flex min-h-12 w-fit items-center gap-3 ${light ? 'text-white' : 'text-bht-blue'}`}>
      {failed ? <span className="text-3xl leading-none font-black">BHT</span> : <Image src="/bht/logo.webp" alt="" width={339} height={132} className="h-auto w-[91px] sm:w-[118px] animate-logo-blip" onError={() => setFailed(true)} />}
      <span className={`hidden border-l pl-3 text-sm leading-[1.15] font-extrabold tracking-[.04em] uppercase min-[400px]:inline ${light ? 'border-white/35 text-white' : 'border-[#c8d0dc] text-bht-ink'}`}>Hardware &<br />Building Supplies</span>
    </Link>
  )
}

function HeflexLogo({ className }: { className?: string } = {}) {
  return (
    <div className={`inline-flex items-center gap-2.5 ${className || ''}`}>
      <div className="grid h-7 w-8 place-items-center rounded bg-white/95 p-0.5 shadow-sm transition-transform group-hover:scale-110">
        <Image
          src="/bht/heflex-logo-raw.png"
          alt="Heflex IT Services"
          width={60}
          height={50}
          className="h-full w-auto object-contain"
        />
      </div>
      <span className="text-xs sm:text-sm font-black tracking-tight text-white">
        heflex<span className="text-[#f26522]">it</span>service.co.za
      </span>
    </div>
  )
}

function HeroImage() {
  const [failed, setFailed] = useState(false)
  return failed
    ? <div aria-hidden="true" className="absolute inset-0 bg-[repeating-linear-gradient(135deg,#172d57_0px,#172d57_22px,#102343_22px,#102343_44px)]" />
    : <Image src="/bht/yard.webp" alt="" fill sizes="100vw" className="hero-scene object-cover object-[64%_54%]" priority onError={() => setFailed(true)} />
}

function ProductPicture({ product }: { product: CatalogProduct }) {
  const [failed, setFailed] = useState(false)
  const imageUrl = (!failed && product.image?.url) ? product.image.url : getFallbackImage(product.name, product.category)

  return (
    <Image
      src={imageUrl}
      alt={product.image?.alt || product.name}
      fill
      sizes="(min-width: 1280px) 300px, (min-width: 1024px) 24vw, (min-width: 640px) 46vw, 90vw"
      className="img-pop-rotate object-cover"
      onError={() => setFailed(true)}
    />
  )
}

const priceFormat = new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR' })
const stockStyle = {
  'in-stock': 'bg-[#e6f6ec] text-[#17643c]',
  'low-stock': 'bg-[#fff0d5] text-[#784500]',
  'out-of-stock': 'bg-[#fce8eb] text-[#981d2b]',
  check: 'bg-[#edf1fa] text-[#223c77]',
}

function ProductCard({
  product,
  onRequest,
  onViewDetails,
  onAddToBasket,
  isInBasket,
}: {
  product: CatalogProduct
  onRequest: () => void
  onViewDetails: () => void
  onAddToBasket: () => void
  isInBasket: boolean
}) {
  const requestMessage = `Hi BHT Hardware, I would like to request ${product.name} (SKU ${product.sku}). Please confirm availability and price.`

  return (
    <article data-reveal className="group flex min-w-0 flex-col overflow-hidden rounded-[8px] border border-[#dce2ec] bg-white transition-all hover:border-bht-blue hover:shadow-xl">
      <div className="relative aspect-[1.58] cursor-pointer overflow-hidden bg-[#e9eff4]" onClick={onViewDetails}>
        <ProductPicture key={product.image?.url} product={product} />
        <span className={`absolute top-3 left-3 z-10 inline-flex min-h-7 items-center gap-1.5 rounded-full px-2.5 text-xs font-bold ${stockStyle[product.availability]}`}>
          <span className="size-1.5 rounded-full bg-current" />{stockOptions.find(option => option.value === product.availability)?.label}
        </span>
        <div className="absolute inset-0 flex items-center justify-center bg-bht-navy/40 opacity-0 transition-opacity group-hover:opacity-100">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-bht-blue shadow-md"><Icon name="eye" className="size-4" /> Quick View</span>
        </div>
      </div>
      <div className="flex grow flex-col px-4 pt-4 pb-4">
        <p className="text-xs font-bold tracking-[.06em] text-bht-blue uppercase">{product.categoryLabel}{product.sample ? ' · Sample' : ''}</p>
        <h3 onClick={onViewDetails} className="mt-1 cursor-pointer text-[18px] leading-tight font-extrabold wrap-break-word hover:text-bht-blue">{product.name}</h3>
        <p className="mt-2 mb-3 text-sm leading-6 wrap-break-word text-bht-muted line-clamp-2">{product.description}</p>

        {/* Full Details Page Link */}
        <Link href={`/products/${product.id}`} className="mb-3 inline-flex items-center gap-1 text-xs font-bold text-bht-blue hover:text-bht-red hover:underline">
          Full Details &amp; Specs <Icon name="external" className="size-3" />
        </Link>

        <p className="mt-auto mb-3 text-lg font-extrabold text-bht-blue">
          {product.price == null ? 'Ask for price' : priceFormat.format(product.price)}
          {product.price != null && product.unit && <span className="ml-1 text-sm font-medium text-bht-muted">/ {product.unit}</span>}
        </p>
        <div className="mt-auto grid grid-cols-[minmax(0,1fr)_auto] gap-2">
          <button onClick={onRequest} aria-label={`Open request form for ${product.name}`} className="flex min-h-11 cursor-pointer items-center justify-between gap-2 rounded-[5px] border border-[#b5c2d9] px-3 text-sm font-bold text-bht-blue hover:bg-[#edf2fc]">
            Request item <Icon name="arrow" className="size-4" />
          </button>
          <div className="flex gap-1.5">
            <button
              onClick={onAddToBasket}
              title={isInBasket ? 'In Quote List' : 'Add to Quote List'}
              aria-label={`Add ${product.name} to quote list`}
              className={`grid size-11 place-items-center rounded-[5px] border transition-colors ${isInBasket ? 'border-[#138b57] bg-[#e6f6ec] text-[#138b57]' : 'border-[#b5c2d9] text-bht-blue hover:bg-[#edf2fc]'}`}
            >
              <Icon name={isInBasket ? 'check' : 'plus'} />
            </button>
            <a href={whatsappLink(requestMessage)} target="_blank" rel="noreferrer" aria-label={`Request ${product.name} on WhatsApp`} title="Request on WhatsApp" className="grid size-11 place-items-center rounded-[5px] bg-[#138b57] text-white hover:bg-[#0e7448]">
              <Icon name="whatsapp" />
            </a>
          </div>
        </div>
      </div>
    </article>
  )
}

function RequestForm({
  product,
  basket,
  close,
  embedded = false,
}: {
  product: CatalogProduct | null
  basket?: QuoteItem[]
  close: () => void
  embedded?: boolean
}) {
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null)
  const [pending, start] = useTransition()
  const resultRef = useRef<HTMLDivElement>(null)

  const hasBasket = Boolean(basket && basket.length > 0)
  const basketNotes = hasBasket
    ? `Multi-Item Quote Request:\n` +
      basket!.map((item, idx) => `${idx + 1}. ${item.product.name} (SKU: ${item.product.sku}) - Qty: ${item.quantity}`).join('\n') +
      `\n\nAdditional notes: `
    : ''

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const data = new FormData(event.currentTarget)
    setResult(null)
    start(async () => {
      try {
        setResult(await sendRequest(data))
      } catch {
        setResult({ ok: false, message: 'The request could not be sent. Please try again.' })
      }
      requestAnimationFrame(() => resultRef.current?.focus())
    })
  }

  if (result?.ok) return (
    <div ref={resultRef} tabIndex={-1} className="pt-6" role="status">
      <div className="mb-4 grid size-12 place-items-center rounded-full bg-[#e6f6ec] text-[#17643c]"><Icon name="check" /></div>
      <p className="text-xl font-extrabold">Request sent</p>
      <p className="mt-2 text-sm leading-6 text-bht-muted">{result.message}</p>
      <button onClick={() => embedded ? setResult(null) : close()} className={`${primary} mt-6`}>{embedded ? 'Send another message' : 'Done'} <Icon name={embedded ? 'arrow' : 'check'} /></button>
    </div>
  )

  return (
    <form onSubmit={submit} className="mt-5 grid gap-4">
      {product && !hasBasket && <input type="hidden" name="product" value={String(product.id)} />}
      <div aria-hidden="true" className="hidden"><input name="website" tabIndex={-1} autoComplete="off" /></div>
      <label className="text-sm font-bold">Full name<input name="customerName" required maxLength={100} autoComplete="name" className={field} /></label>
      <label className="text-sm font-bold">Email address<input name="email" required type="email" maxLength={254} autoComplete="email" className={field} /></label>
      <div className={`grid gap-4 ${product && !hasBasket ? 'sm:grid-cols-[1fr_7rem]' : ''}`}>
        <label className="text-sm font-bold">Phone <span className="font-normal text-bht-muted">(optional)</span><input name="phone" type="tel" maxLength={30} autoComplete="tel" className={field} /></label>
        {product && !hasBasket && <label className="text-sm font-bold">Quantity<input name="quantity" required type="number" min={1} max={100000} defaultValue={1} className={field} /></label>}
      </div>
      <label className="text-sm font-bold">
        {hasBasket ? 'Requested Items & Notes' : product ? 'Notes (optional)' : 'What materials do you need?'}
        <textarea
          name="message"
          required={!product && !hasBasket}
          minLength={product && !hasBasket ? undefined : 5}
          maxLength={1600}
          rows={hasBasket ? 5 : 3}
          defaultValue={basketNotes}
          className={field}
          placeholder={product ? 'Sizes, delivery questions or other details' : 'List items, sizes and quantities'}
        />
      </label>
      {result && <div ref={resultRef} tabIndex={-1} className="rounded bg-[#fce8eb] p-3 text-sm text-[#981d2b]" role="alert">{result.message}</div>}
      <p className="text-sm leading-5 text-bht-muted">BHT will use your contact details to respond. This request does not reserve stock.</p>
      <button type="submit" disabled={pending} className={primary}>{pending ? 'Sending…' : 'Send request'} <Icon name="arrow" /></button>
    </form>
  )
}

export default function Storefront({ products, categories, unavailable = false }: { products: CatalogProduct[]; categories: CatalogCategory[]; unavailable?: boolean }) {
  const [category, setCategory] = useState<string>('all')
  const [query, setQuery] = useState('')
  const [stock, setStock] = useState(false)
  const [sortBy, setSortBy] = useState<'default' | 'price-asc' | 'price-desc' | 'name-asc' | 'name-desc'>('default')

  const [selectedProduct, setSelectedProduct] = useState<CatalogProduct | null>(null)
  const [detailProduct, setDetailProduct] = useState<CatalogProduct | null>(null)
  const [basket, setBasket] = useState<QuoteItem[]>([])
  const [isBasketOpen, setIsBasketOpen] = useState(false)

  const [formKey, setFormKey] = useState(0)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const elements = document.querySelectorAll<HTMLElement>('[data-reveal]')
    document.documentElement.classList.add('motion-ready')
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      elements.forEach(element => element.classList.add('is-visible'))
      return
    }
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      })
    }, { threshold: 0.12, rootMargin: '0px 0px -28px 0px' })
    elements.forEach(element => observer.observe(element))
    return () => observer.disconnect()
  }, [products.length, category, query, stock, sortBy])

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 500)
    return () => clearTimeout(timer)
  }, [products.length])

  const dialog = useRef<HTMLDialogElement>(null)
  const detailDialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLElement | null>(null)

  const needle = query.trim().toLowerCase()
  const filtered = products.filter(product =>
    (category === 'all' || product.category === category) &&
    (!stock || (!product.sample && ['in-stock', 'low-stock'].includes(product.availability))) &&
    (!needle || `${product.name} ${product.description} ${product.sku} ${product.categoryLabel}`.toLowerCase().includes(needle)),
  )

  const sortedProducts = [...filtered].sort((a, b) => {
    if (sortBy === 'price-asc') return (a.price ?? Infinity) - (b.price ?? Infinity)
    if (sortBy === 'price-desc') return (b.price ?? -1) - (a.price ?? -1)
    if (sortBy === 'name-asc') return a.name.localeCompare(b.name)
    if (sortBy === 'name-desc') return b.name.localeCompare(a.name)
    return 0
  })

  function request(product: CatalogProduct | null) {
    trigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    setSelectedProduct(product)
    setIsBasketOpen(false)
    setFormKey(key => key + 1)
    dialog.current?.showModal()
  }

  function requestBasket() {
    trigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    setSelectedProduct(null)
    setIsBasketOpen(true)
    setFormKey(key => key + 1)
    dialog.current?.showModal()
  }

  function toggleBasketItem(product: CatalogProduct) {
    setBasket(prev => {
      const exists = prev.some(item => item.product.id === product.id)
      if (exists) return prev.filter(item => item.product.id === product.id ? false : true)
      return [...prev, { product, quantity: 1 }]
    })
  }

  function updateBasketQty(productId: string | number, qty: number) {
    if (qty < 1) {
      setBasket(prev => prev.filter(item => item.product.id !== productId))
      return
    }
    setBasket(prev => prev.map(item => item.product.id === productId ? { ...item, quantity: qty } : item))
  }

  function viewDetails(product: CatalogProduct) {
    setDetailProduct(product)
    detailDialog.current?.showModal()
  }

  function resetFilters() {
    setCategory('all')
    setQuery('')
    setStock(false)
    setSortBy('default')
  }

  return (
    <div className="font-sans text-bht-ink">
      {isLoading && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-white">
          <Image
            src="/bht/logo.webp"
            alt="BHT Hardware Loading"
            width={339}
            height={132}
            priority
            className="h-auto w-44 sm:w-56 animate-logo-blip"
          />
        </div>
      )}

      {/* Top Notice Bar */}
      <div className="bg-bht-navy text-white">
        <div className={`${wrap} flex min-h-11 items-center justify-between gap-2 text-sm`}>
          <a href={mapLink} target="_blank" rel="noreferrer" className="inline-flex min-h-11 min-w-0 items-center gap-2 text-xs font-semibold hover:underline sm:text-sm">
            <Icon name="pin" className="size-4 shrink-0 text-[#ff5d67]" />
            <span className="truncate">266 Voortrekker Road, Cape Town</span>
          </a>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <span className="mr-2 hidden text-[#e0e7f4] lg:inline">Serving the trade &amp; home DIY</span>
            <a href={whatsappLink('Hi BHT Hardware, I have a question.')} target="_blank" rel="noreferrer" aria-label="Chat with BHT Hardware on WhatsApp" title="WhatsApp BHT Hardware" className="grid size-9 place-items-center rounded-full text-[#69e2a4] hover:bg-white/10">
              <Icon name="whatsapp" />
            </a>
            <a href={facebook} target="_blank" rel="noreferrer" aria-label="Visit BHT Hardware on Facebook" title="Facebook" className="grid size-9 place-items-center rounded-full text-white hover:bg-white/10">
              <Icon name="facebook" />
            </a>
          </div>
        </div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[#e2e7f0] bg-white/95 backdrop-blur-md">
        <div className={`${wrap} flex min-h-[82px] flex-wrap items-center justify-between gap-x-5 gap-y-1 py-2`}>
          <Logo />
          <nav aria-label="Main navigation" className="order-last flex min-w-0 grow flex-wrap items-center justify-center gap-x-2 sm:gap-x-3 md:order-0">
            <a href="#" aria-current="page" className="flex min-h-11 items-center rounded-[5px] border-b-[3px] border-bht-red bg-[#f1f5fc] px-3 text-base font-extrabold text-bht-blue transition-colors hover:bg-[#e7edf8]">Home</a>
            <a href="#products" className="flex min-h-11 items-center rounded-[5px] border-b-[3px] border-transparent px-3 text-base font-bold text-[#263854] transition-colors hover:border-bht-blue hover:bg-[#f1f5fc] hover:text-bht-blue">Products</a>
            <a href="#contact" className="flex min-h-11 items-center rounded-[5px] border-b-[3px] border-transparent px-3 text-base font-bold text-[#263854] transition-colors hover:border-bht-blue hover:bg-[#f1f5fc] hover:text-bht-blue">Contact</a>
          </nav>

          <div className="flex items-center gap-2">
            {basket.length > 0 && (
              <button onClick={requestBasket} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-[5px] border border-bht-blue bg-[#edf2fc] px-3 text-sm font-bold text-bht-blue hover:bg-bht-blue hover:text-white">
                <Icon name="cart" className="size-4" />
                <span>Quote List ({basket.length})</span>
              </button>
            )}
            <button onClick={() => request(null)} className={`${primary} max-sm:px-3`}>
              <Icon name="quote" className="hidden size-4 sm:block" /> Request a Quote
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Banner */}
        <section aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-bht-navy text-white">
          <HeroImage />
          <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(90deg,#071226_0%,#09162beb_24%,#0a1729b5_50%,#101c362b_100%)]" />
          <div className={`${wrap} relative flex min-h-[420px] items-center py-16 lg:min-h-[450px]`}>
            <div data-reveal className="hero-frame relative w-full max-w-[600px] bg-[#0b1730]/85 px-4 pt-8 pb-10 sm:px-7 sm:pt-10 sm:pb-12">
              <p className="absolute -top-4 left-3 inline-flex min-h-8 items-center gap-2 border-2 border-[#ed1c24] bg-bht-blue px-2 py-1 text-xs font-extrabold tracking-[.08em] uppercase sm:left-6 sm:px-3"><span className="size-2 shrink-0 bg-[#ff6873]" /> Your local hardware store</p>
              <h1 id="hero-title" className="font-display text-[clamp(2.55rem,7vw,4.75rem)] leading-[.94] font-extrabold tracking-[-.015em] uppercase">Built for the<br /><span className="text-[#ff646e]">job.</span></h1>
              <p className="mt-4 max-w-[430px] text-[16px] leading-7 text-[#ebf0fa]">From bricks and cement to tools and everyday hardware. Check stock and send a request to our Maitland team.</p>
              <a href="#products" className={`${primary} absolute right-3 -bottom-6 rounded-[5px] border-2 border-white/20 shadow-[0_4px_14px_rgba(0,0,0,.3)] sm:right-6`}>Browse Products <Icon name="arrow" className="size-4" /></a>
            </div>
          </div>
          <div aria-hidden="true" className="relative h-1 bg-bht-red after:block after:h-full after:w-2/5 after:skew-x-[-32deg] after:bg-[#2d61e5]" />
        </section>

        {/* Shop by Department / Flying Transitions */}
        <section data-reveal="fly-left" aria-labelledby="department-title" className="border-b border-[#e0e7f2] bg-white overflow-hidden">
          <div className={`${wrap} py-6 sm:py-8`}>
            <h2 id="department-title" className="mb-4 text-[18px] font-extrabold tracking-[.02em] text-bht-ink">Shop by department</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
              <button
                aria-pressed={category === 'all'}
                onClick={() => {
                  setCategory('all')
                  document.getElementById('products')?.scrollIntoView()
                }}
                className={`dept-card group flex min-h-[70px] min-w-0 cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-sm leading-tight font-bold transition-all xl:gap-3 xl:px-4 ${category === 'all' ? 'border-bht-blue bg-bht-blue text-white shadow-md' : 'border-[#dce4f1] bg-[#f5f8fe] text-bht-blue hover:border-bht-blue'}`}
              >
                <span className="dept-icon transition-transform duration-300 group-hover:scale-125 group-hover:rotate-6">
                  <Icon name="grid" className="size-[24px] shrink-0" />
                </span>
                <span>All Departments</span>
              </button>
              {categories.map(item => (
                <button
                  key={item.value}
                  aria-pressed={category === item.value}
                  onClick={() => {
                    setCategory(current => current === item.value ? 'all' : item.value)
                    document.getElementById('products')?.scrollIntoView()
                  }}
                  className={`dept-card group flex min-h-[70px] min-w-0 cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-sm leading-tight font-bold transition-all xl:gap-3 xl:px-4 ${category === item.value ? 'border-bht-blue bg-bht-blue text-white shadow-md' : 'border-[#dce4f1] bg-[#f5f8fe] text-bht-blue hover:border-bht-blue'}`}
                >
                  <span className="dept-icon transition-transform duration-300 group-hover:scale-125 group-hover:rotate-6">
                    <Icon name={item.icon} className="size-[24px] shrink-0" />
                  </span>
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Products Section */}
        <section data-reveal id="products" aria-labelledby="catalog-title" className="scroll-mt-4 bg-[#f4f6fa]">
          <div className={`${wrap} pt-8 pb-12 sm:pt-9 sm:pb-16`}>
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
              <div>
                <p className="flex items-center gap-2 text-xs font-extrabold tracking-[.12em] text-bht-blue uppercase"><span className="h-0.5 w-5 bg-bht-red" /> The BHT Catalog</p>
                <h2 id="catalog-title" className="mt-1.5 font-display text-[clamp(2.3rem,5vw,3.25rem)] leading-none font-extrabold tracking-[-.015em] uppercase">Browse products</h2>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <label className="flex min-h-12 w-full sm:w-auto max-w-[310px] items-center gap-2.5 rounded-[5px] border border-[#abb8ca] bg-white px-3 text-bht-blue focus-within:ring-2 focus-within:ring-bht-blue">
                  <Icon name="search" className="size-5 shrink-0" /><span className="sr-only">Search products</span>
                  <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search products…" className="min-h-11 min-w-0 grow text-sm text-bht-ink outline-none placeholder:text-bht-muted focus-visible:outline-none" />
                </label>
              </div>
            </div>

            {/* Filter and Sort Controls */}
            <div className="mt-4 mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-[#dce3ef] pb-3">
              <div className="flex flex-wrap items-center gap-x-3 text-sm">
                <p aria-live="polite" className="font-semibold text-bht-muted">
                  {unavailable ? 'Stock not available right now' : `${sortedProducts.length} ${sortedProducts.length === 1 ? 'product' : 'products'}${category === 'all' ? '' : ` · ${categories.find(item => item.value === category)?.label}`}`}
                </p>
                {(category !== 'all' || query || stock || sortBy !== 'default') && (
                  <button onClick={resetFilters} className="min-h-11 cursor-pointer font-bold text-bht-blue underline underline-offset-4 hover:text-bht-red">Clear filters</button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-4 text-sm font-bold text-bht-blue">
                <div className="flex items-center gap-2">
                  <Icon name="sort" className="size-4" />
                  <select
                    value={sortBy}
                    onChange={e => setSortBy(e.target.value as any)}
                    className="min-h-9 rounded border border-[#abb8ca] bg-white px-2 py-1 text-xs font-semibold text-bht-ink focus:outline-none focus:ring-1 focus:ring-bht-blue"
                  >
                    <option value="default">Sort by: Default</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="name-asc">Name: A to Z</option>
                    <option value="name-desc">Name: Z to A</option>
                  </select>
                </div>

                <label className="inline-flex min-h-11 cursor-pointer items-center gap-2">
                  <input type="checkbox" checked={stock} onChange={event => setStock(event.target.checked)} className="size-[18px] accent-bht-blue" />
                  In-stock only
                </label>
              </div>
            </div>

            {sortedProducts.some(product => product.sample) && <p className="mb-4 text-sm text-bht-muted">Sample listings are for illustration. Ask BHT to confirm prices and stock.</p>}

            {sortedProducts.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {sortedProducts.map(product => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onRequest={() => request(product)}
                    onViewDetails={() => viewDetails(product)}
                    onAddToBasket={() => toggleBasketItem(product)}
                    isInBasket={basket.some(item => item.product.id === product.id)}
                  />
                ))}
              </div>
            ) : (
              <div className="grid justify-items-center rounded-[8px] border border-dashed border-[#aebad0] bg-white p-8 text-center sm:p-12">
                <Icon name={products.length ? 'search' : 'box'} className="mb-3 size-8 text-bht-blue" />
                <h3 className="text-xl font-extrabold">{unavailable ? 'Catalog temporarily unavailable' : products.length ? 'No matching products' : 'No products listed yet'}</h3>
                <p className="mt-2 max-w-md text-sm leading-6 text-bht-muted">{products.length ? 'Try another search or clear your filters to see the full range.' : 'Send the Maitland team an enquiry to check availability for your project.'}</p>
                <button className={`${primary} mt-5`} onClick={products.length ? resetFilters : () => request(null)}>{products.length ? 'Show all products' : 'Send an enquiry'} <Icon name="arrow" className="size-4" /></button>
              </div>
            )}
          </div>
        </section>

        {/* Planning Section */}
        <section data-reveal="fly-right" id="contact-quote" aria-labelledby="contact-title" className="scroll-mt-4 border-t-4 border-bht-red bg-bht-blue text-white overflow-hidden">
          <div className={`${wrap} flex flex-wrap items-center justify-between gap-5 py-9`}>
            <div>
              <h2 id="contact-title" className="font-display text-[38px] leading-none font-extrabold uppercase">Planning your next project?</h2>
              <p className="mt-2 text-sm leading-6 text-[#eaf0ff]">Tell our Maitland team what you need, and we’ll help you take it from there.</p>
            </div>
            <button onClick={() => request(null)} className={primary}>Request a Quote <Icon name="arrow" className="size-4" /></button>
          </div>
        </section>

        {/* Contact Section */}
        <section data-reveal id="contact" aria-labelledby="contact-details-title" className="scroll-mt-4 bg-[#f4f6fa]">
          <div className={`${wrap} py-10 sm:py-14`}>
            <div className="mb-6 max-w-2xl">
              <p className="text-xs font-extrabold tracking-[.12em] text-bht-blue uppercase">Visit or contact us</p>
              <h2 id="contact-details-title" className="mt-1 font-display text-[clamp(2.3rem,5vw,3.2rem)] leading-none font-extrabold uppercase">We’re here to help</h2>
              <p className="mt-3 text-sm leading-6 text-bht-muted">Visit the store, message us on WhatsApp, or send a request using the form.</p>
            </div>
            <div className="grid items-start gap-5 lg:grid-cols-[.9fr_1.1fr]">
              <div className="rounded-[8px] border border-[#dce2ec] bg-white p-5 sm:p-7 shadow-sm">
                <h3 className="text-xl font-extrabold">BHT Hardware</h3>
                <div className="mt-5 grid gap-4 text-sm">
                  <a href={mapLink} target="_blank" rel="noreferrer" className="flex items-start gap-3 hover:text-bht-blue"><Icon name="pin" className="mt-0.5 size-5 shrink-0 text-bht-red" /><span>{address}<span className="mt-1 block text-xs text-bht-muted">Open directions</span></span></a>
                  <a href={`tel:${phoneTel}`} className="flex items-center gap-3 font-bold hover:text-bht-blue"><Icon name="phone" className="size-5 shrink-0 text-bht-red" />{phoneDisplay}</a>
                  <a href={`mailto:${contactEmail}`} className="flex items-center gap-3 font-bold hover:text-bht-blue"><Icon name="mail" className="size-5 shrink-0 text-bht-red" />{contactEmail}</a>
                  <a href={`mailto:${backupEmail}`} className="ml-8 -mt-3 break-all text-xs text-bht-muted hover:text-bht-blue">{backupEmail}</a>
                  <div className="flex items-start gap-3"><Icon name="clock" className="mt-0.5 size-5 shrink-0 text-bht-red" /><dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-1"><dt className="font-bold">Mon–Thu</dt><dd>08:00–17:30</dd><dt className="font-bold">Friday</dt><dd>08:00–12:00, 14:00–17:30</dd><dt className="font-bold">Saturday</dt><dd>08:00–17:00</dd><dt className="font-bold">Sunday</dt><dd>09:00–14:00</dd></dl></div>
                </div>
                <div className="mt-6 flex flex-wrap gap-2">
                  <a href={whatsappLink('Hi BHT Hardware, I would like to ask about your products.')} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-[5px] bg-[#138b57] px-4 text-sm font-bold text-white hover:bg-[#0e7448]"><Icon name="whatsapp" /> WhatsApp</a>
                  <a href={facebook} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-[5px] border border-[#b5c2d9] px-4 text-sm font-bold text-bht-blue hover:bg-[#edf2fc]"><Icon name="facebook" /> Facebook</a>
                </div>
                <div className="mt-5 overflow-hidden rounded-[6px] border border-[#dce2ec]">
                  <iframe
                    title="BHT Hardware Store Location Map"
                    width="100%"
                    height="220"
                    style={{ border: 0 }}
                    loading="lazy"
                    allowFullScreen
                    referrerPolicy="no-referrer-when-downgrade"
                    src="https://maps.google.com/maps?q=266+Voortrekker+Road,+Cape+Town,+South+Africa,+7405&t=&z=15&ie=UTF8&iwloc=&output=embed"
                  />
                </div>
              </div>
              <div className="rounded-[8px] border border-[#dce2ec] bg-white p-5 sm:p-7 shadow-sm">
                <h3 className="font-display text-3xl font-extrabold uppercase">Send us a message</h3>
                <p className="mt-1 text-sm text-bht-muted">We’ll reply using the email or phone number you provide.</p>
                <RequestForm key="contact-form" product={null} close={() => {}} embedded />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Floating Action Buttons */}
      <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
        {basket.length > 0 && (
          <button
            onClick={requestBasket}
            className="flex items-center gap-2 rounded-full bg-bht-blue px-4 py-3 text-sm font-extrabold text-white shadow-2xl transition-all hover:scale-110 active:scale-95"
          >
            <Icon name="cart" className="size-5" />
            <span>Quote List ({basket.length})</span>
          </button>
        )}
        <a
          href={whatsappLink('Hi BHT Hardware, I have an enquiry.')}
          target="_blank"
          rel="noreferrer"
          aria-label="Chat on WhatsApp"
          className="animate-pulse-ring grid size-13 place-items-center rounded-full bg-[#138b57] text-white shadow-2xl transition-all hover:scale-110 active:scale-95"
        >
          <Icon name="whatsapp" className="size-7" />
        </a>
      </div>

      {/* Footer with Heflex IT Services Credit */}
      <footer className="bg-bht-navy text-white">
        <div className={`${wrap} flex flex-wrap items-center justify-between gap-x-8 gap-y-4 py-7`}>
          <Logo light />
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-semibold text-[#e0e7f4]">
            <a href={mapLink} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 hover:underline"><Icon name="pin" className="size-4 text-bht-red" /> Find us</a>
            <a href={whatsappLink('Hi BHT Hardware, I have a question.')} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 hover:underline"><Icon name="whatsapp" className="size-4 text-[#69e2a4]" /> WhatsApp</a>
            <a href={facebook} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 hover:underline"><Icon name="facebook" className="size-4" /> Facebook</a>

            {/* Replaced staff dashboard with Heflex IT Services Credit link */}
            <a
              href="https://heflexitservice.co.za"
              target="_blank"
              rel="noreferrer"
              title="Website designed & built by Heflex IT Services"
              className="group inline-flex min-h-11 items-center gap-2.5 rounded-lg border border-white/15 bg-white/5 px-3.5 py-1.5 transition-all hover:border-[#00f2fe]/60 hover:bg-white/10 hover:scale-105 shadow-sm"
            >
              <span className="text-xs font-semibold text-[#94a3b8]">Site by</span>
              <HeflexLogo className="h-7 w-auto transition-transform group-hover:scale-105" />
            </a>
          </div>
        </div>
      </footer>

      {/* Request Modal */}
      <dialog ref={dialog} aria-labelledby="request-title" onClose={() => trigger.current?.focus()} className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[550px] overflow-auto rounded-[9px] border border-[#d8e0ee] bg-white p-5 text-bht-ink shadow-2xl backdrop:bg-bht-navy/75 sm:p-7">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 id="request-title" className="font-display text-3xl leading-tight font-extrabold uppercase">
              {isBasketOpen ? 'Submit Quote List' : selectedProduct ? 'Request item' : 'Request a quote'}
            </h2>
            <p className="mt-1 text-sm leading-5 text-bht-muted">
              {isBasketOpen ? `${basket.length} item(s) selected for quote.` : selectedProduct ? `${selectedProduct.name}${selectedProduct.sample ? ' · Sample listing' : ''}` : 'Send us your questions or a list of materials.'}
            </p>
          </div>
          <button autoFocus type="button" aria-label="Close request" onClick={() => dialog.current?.close()} className="grid size-11 shrink-0 cursor-pointer place-items-center rounded text-bht-blue hover:bg-[#edf2fc]">
            <Icon name="close" />
          </button>
        </div>

        {isBasketOpen && basket.length > 0 && (
          <div className="mt-4 mb-2 max-h-48 overflow-y-auto rounded-md border border-[#dce2ec] bg-[#f8fafc] p-3 text-xs">
            <p className="mb-2 font-bold text-bht-blue">Items in your Quote List:</p>
            {basket.map(item => (
              <div key={item.product.id} className="mb-2 flex items-center justify-between border-b border-[#e2e8f0] pb-2 last:border-0 last:pb-0">
                <div className="min-w-0 flex-1 pr-2">
                  <p className="truncate font-bold text-bht-ink">{item.product.name}</p>
                  <p className="text-bht-muted">SKU: {item.product.sku}</p>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    value={item.quantity}
                    onChange={e => updateBasketQty(item.product.id, Number(e.target.value))}
                    className="w-14 rounded border border-[#cbd5e1] px-1.5 py-0.5 text-center text-xs font-bold"
                  />
                  <button onClick={() => toggleBasketItem(item.product)} title="Remove item" className="text-red-600 hover:text-red-800">
                    <Icon name="trash" className="size-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <RequestForm key={formKey} product={selectedProduct} basket={isBasketOpen ? basket : undefined} close={() => dialog.current?.close()} />
      </dialog>

      {/* Product Detail Quick View Modal */}
      <dialog ref={detailDialog} aria-labelledby="detail-title" className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[660px] overflow-auto rounded-[12px] border border-[#d8e0ee] bg-white p-5 text-bht-ink shadow-2xl backdrop:bg-bht-navy/75 sm:p-7">
        {detailProduct && (
          <div>
            <div className="flex items-start justify-between gap-2 border-b border-[#e2e8f0] pb-4">
              <div>
                <span className={`inline-flex min-h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-bold ${stockStyle[detailProduct.availability]}`}>
                  <span className="size-1.5 rounded-full bg-current" />{stockOptions.find(option => option.value === detailProduct.availability)?.label}
                </span>
                <h2 id="detail-title" className="mt-2 text-2xl font-extrabold text-bht-ink">{detailProduct.name}</h2>
                <p className="text-xs font-bold text-bht-blue uppercase">{detailProduct.categoryLabel} · SKU: {detailProduct.sku}</p>
              </div>
              <button autoFocus type="button" aria-label="Close details" onClick={() => detailDialog.current?.close()} className="grid size-10 shrink-0 cursor-pointer place-items-center rounded text-bht-blue hover:bg-[#edf2fc]">
                <Icon name="close" />
              </button>
            </div>

            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              <div className="relative aspect-square overflow-hidden rounded-xl bg-[#e9eff4] group">
                <ProductPicture product={detailProduct} />
              </div>

              <div className="flex flex-col justify-between">
                <div>
                  <p className="text-2xl font-extrabold text-bht-blue">
                    {detailProduct.price == null ? 'Ask for price' : priceFormat.format(detailProduct.price)}
                    {detailProduct.price != null && detailProduct.unit && <span className="ml-1 text-sm font-medium text-bht-muted">/ {detailProduct.unit}</span>}
                  </p>

                  <div className="mt-3 text-sm leading-6 text-bht-muted">
                    <p>{detailProduct.description}</p>
                  </div>
                </div>

                <div className="mt-6 flex flex-col gap-2.5">
                  {/* Link to Full Product Description Page */}
                  <Link
                    href={`/products/${detailProduct.id}`}
                    onClick={() => detailDialog.current?.close()}
                    className="flex min-h-11 w-full items-center justify-center gap-2 rounded-[5px] bg-bht-blue px-4 text-sm font-extrabold text-white transition-all hover:bg-[#102d6d] shadow-sm"
                  >
                    View Full Description Page <Icon name="external" className="size-4" />
                  </Link>

                  <button
                    onClick={() => {
                      detailDialog.current?.close()
                      request(detailProduct)
                    }}
                    className={`${primary} w-full`}
                  >
                    Request Quote <Icon name="arrow" className="size-4" />
                  </button>

                  <button
                    onClick={() => {
                      toggleBasketItem(detailProduct)
                    }}
                    className={`flex min-h-11 w-full items-center justify-center gap-2 rounded-[5px] border text-sm font-bold transition-colors ${basket.some(i => i.product.id === detailProduct.id) ? 'border-[#138b57] bg-[#e6f6ec] text-[#138b57]' : 'border-[#b5c2d9] text-bht-blue hover:bg-[#edf2fc]'}`}
                  >
                    <Icon name={basket.some(i => i.product.id === detailProduct.id) ? 'check' : 'plus'} className="size-4" />
                    {basket.some(i => i.product.id === detailProduct.id) ? 'Added to Quote List' : 'Add to Quote List'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </div>
  )
}
