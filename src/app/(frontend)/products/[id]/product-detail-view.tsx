'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState, useTransition, type FormEvent, type ReactNode } from 'react'
import { address, backupEmail, categories, contactEmail, facebook, getFallbackImage, mapLink, phoneDisplay, phoneTel, stockOptions, whatsappLink } from '@/lib/bht'
import type { CatalogProduct, QuoteItem } from '../../storefront'
import { sendRequest } from '../../request-action'

const icons: Record<string, ReactNode> = {
  arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
  pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
  quote: <><path d="M21 11.5a8.4 8.4 0 0 1-8.7 8.1H4l1.7-4A8 8 0 0 1 4 11.5a8.5 8.5 0 0 1 17 0Z"/><path d="M8 10h8m-8 4h5"/></>,
  box: <><path d="m12 3 9 5v8l-9 5-9-5V8Zm-9 5 9 5 9-5m-9 5v8M7.5 5.5l9 5"/></>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  check: <path d="m5 12 4 4L19 6"/>,
  phone: <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.8 2.1Z"/>,
  whatsapp: <><path d="M20.5 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20l1.2-4.6a8.5 8.5 0 1 1 16.3-3.9Z"/><path d="M9 8.5c.3-.5.6-.5.9-.5h.4c.2 0 .4.1.5.4l.7 1.7c.1.2.1.4-.1.6l-.6.7c-.2.2-.2.4 0 .6.5.9 1.2 1.6 2.1 2.1.2.1.4.1.6-.1l.7-.8c.2-.2.4-.2.6-.1l1.6.8c.2.1.3.3.3.5 0 .4-.2 1-.6 1.3-.4.4-1 .6-1.7.5-1-.1-2.3-.7-3.6-1.8-1.1-.9-2-2.2-2.3-3.2-.3-1 0-2 .5-2.7Z"/></>,
  facebook: <path d="M14 8h3V4h-3a5 5 0 0 0-5 5v3H6v4h3v4h4v-4h3l1-4h-4V9a1 1 0 0 1 1-1Z"/>,
  plus: <path d="M12 5v14M5 12h14"/>,
  minus: <path d="M5 12h14"/>,
  cart: <><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/></>,
  shield: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/>,
  truck: <><rect x="1" y="3" width="15" height="13" rx="2"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></>,
  sparkles: <path d="m12 3 2.5 5.5L20 11l-5.5 2.5L12 19l-2.5-5.5L4 11l5.5-2.5Z"/>,
}

function Icon({ name, className = 'size-5' }: { name: string; className?: string }) {
  return <svg className={className} aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{icons[name]}</svg>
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

const wrap = 'mx-auto w-full max-w-[1328px] px-5 sm:px-8 lg:px-12'
const primary = 'inline-flex min-h-12 cursor-pointer items-center justify-center gap-2.5 rounded-[5px] bg-bht-red px-5 text-sm font-bold text-white transition-all hover:bg-[#a91120] hover:scale-[1.02] active:scale-95 disabled:cursor-wait disabled:bg-[#8b3440] shadow-md hover:shadow-lg'
const field = 'mt-1.5 min-h-11 w-full rounded-[5px] border border-[#aeb8c8] bg-white px-3 py-2 text-sm font-normal text-bht-ink focus:border-bht-blue focus:outline-none'

function ProductDetailPicture({ product }: { product: CatalogProduct }) {
  const [failed, setFailed] = useState(false)
  const imageUrl = (!failed && product.image?.url) ? product.image.url : getFallbackImage(product.name, product.category)

  return (
    <div className="group relative size-full overflow-hidden rounded-xl bg-gradient-to-br from-[#f0f4f8] to-[#d9e2ec]">
      <Image
        src={imageUrl}
        alt={product.image?.alt || product.name}
        fill
        sizes="(min-width: 1024px) 50vw, 100vw"
        className="object-cover transition-transform duration-700 ease-out group-hover:scale-110 group-hover:rotate-1"
        priority
        onError={() => setFailed(true)}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-bht-navy/40 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
    </div>
  )
}

const priceFormat = new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR' })
const stockStyle = {
  'in-stock': 'bg-[#e6f6ec] text-[#17643c] border-[#b9e6c9]',
  'low-stock': 'bg-[#fff0d5] text-[#784500] border-[#fde0a6]',
  'out-of-stock': 'bg-[#fce8eb] text-[#981d2b] border-[#f8b4bc]',
  check: 'bg-[#edf1fa] text-[#223c77] border-[#c5d3f0]',
}

export default function StorefrontProductDetail({ initialProduct, catalog }: { initialProduct: CatalogProduct; catalog: CatalogProduct[] }) {
  const [product] = useState<CatalogProduct>(initialProduct)
  const [quantity, setQuantity] = useState(1)
  const [basket, setBasket] = useState<QuoteItem[]>([])
  const [requestResult, setRequestResult] = useState<{ ok: boolean; message: string } | null>(null)
  const [pending, start] = useTransition()

  const isInBasket = basket.some(item => item.product.id === product.id)
  const categoryLabel = categories.find(c => c.value === product.category)?.label || product.category
  const stockLabel = stockOptions.find(o => o.value === product.availability)?.label || 'Check availability'

  const relatedProducts = catalog
    .filter(p => p.id !== product.id && p.category === product.category)
    .slice(0, 4)

  function toggleBasket() {
    setBasket(prev => {
      const exists = prev.some(item => item.product.id === product.id)
      if (exists) return prev.filter(item => item.product.id !== product.id)
      return [...prev, { product, quantity }]
    })
  }

  function submitDirectRequest(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (pending) return
    const data = new FormData(e.currentTarget)
    setRequestResult(null)
    start(async () => {
      try {
        setRequestResult(await sendRequest(data))
      } catch {
        setRequestResult({ ok: false, message: 'The request could not be sent. Please try again.' })
      }
    })
  }

  const whatsappMessage = `Hi BHT Hardware, I am interested in ${product.name} (SKU: ${product.sku}). Quantity: ${quantity}. Please confirm availability and pricing.`

  return (
    <div className="min-h-screen bg-[#f4f6fa] font-sans text-bht-ink">
      {/* Top Bar */}
      <div className="bg-bht-navy text-white">
        <div className={`${wrap} flex min-h-11 items-center justify-between gap-2 text-xs font-semibold sm:text-sm`}>
          <a href={mapLink} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 text-xs font-semibold hover:underline sm:text-sm">
            <Icon name="pin" className="size-4 text-[#ff5d67]" />
            <span className="truncate">{address}</span>
          </a>
          <div className="flex items-center gap-3">
            <a href={whatsappLink('Hi BHT Hardware')} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-[#69e2a4] hover:underline">
              <Icon name="whatsapp" className="size-4" /> WhatsApp Us
            </a>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header className="sticky top-0 z-40 border-b border-[#e2e7f0] bg-white/95 backdrop-blur-md">
        <div className={`${wrap} flex min-h-[76px] items-center justify-between py-2`}>
          <Link href="/" aria-label="BHT Hardware home" className="inline-flex items-center gap-3 text-bht-blue">
            <Image src="/bht/logo.webp" alt="BHT Hardware" width={339} height={132} className="h-auto w-[95px] sm:w-[120px] animate-logo-blip" />
            <span className="hidden border-l border-[#c8d0dc] pl-3 text-xs leading-[1.15] font-extrabold uppercase min-[420px]:inline text-bht-ink">Hardware &amp;<br />Building Supplies</span>
          </Link>

          <div className="flex items-center gap-3">
            <Link href="/#products" className="inline-flex min-h-10 items-center gap-2 rounded-md border border-[#b5c2d9] px-3.5 text-xs font-bold text-bht-blue transition-colors hover:bg-[#edf2fc]">
              <Icon name="arrow" className="size-4 rotate-180" /> Back to Storefront
            </Link>
          </div>
        </div>
      </header>

      {/* Breadcrumb Bar */}
      <nav aria-label="Breadcrumb" className="border-b border-[#e2e8f0] bg-white py-3">
        <div className={`${wrap} flex items-center gap-2 text-xs font-bold text-bht-muted`}>
          <Link href="/" className="hover:text-bht-blue">Home</Link>
          <span>/</span>
          <Link href="/#products" className="hover:text-bht-blue">Products</Link>
          <span>/</span>
          <span className="text-bht-blue uppercase">{categoryLabel}</span>
          <span>/</span>
          <span className="truncate font-extrabold text-bht-ink">{product.name}</span>
        </div>
      </nav>

      {/* Main Content */}
      <main className={`${wrap} py-8 sm:py-12`}>
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left: Picture Showcase */}
          <div className="lg:col-span-6 xl:col-span-7">
            <div className="sticky top-24 space-y-4">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#dce2ec] bg-white p-3 shadow-md sm:aspect-[1.25]">
                <ProductDetailPicture product={product} />

                {/* Floating stock badge */}
                <span className={`absolute top-6 left-6 z-10 inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-extrabold uppercase shadow-sm ${stockStyle[product.availability]}`}>
                  <span className="size-2 rounded-full bg-current animate-pulse" />
                  {stockLabel}
                </span>

                {product.sample && (
                  <span className="absolute top-6 right-6 z-10 rounded-full bg-bht-blue px-3 py-1 text-xs font-extrabold text-white shadow-sm uppercase">
                    Sample Listing
                  </span>
                )}
              </div>

              {/* Highlights & Guarantees Cards */}
              <div className="grid grid-cols-3 gap-3">
                <div className="flex flex-col items-center rounded-xl border border-[#dce2ec] bg-white p-3 text-center shadow-sm transition-all hover:scale-105 hover:border-bht-blue">
                  <Icon name="shield" className="size-6 text-bht-blue" />
                  <span className="mt-1 text-xs font-extrabold text-bht-ink">SABS Approved</span>
                  <span className="text-[11px] text-bht-muted">Trade Quality</span>
                </div>
                <div className="flex flex-col items-center rounded-xl border border-[#dce2ec] bg-white p-3 text-center shadow-sm transition-all hover:scale-105 hover:border-bht-blue">
                  <Icon name="truck" className="size-6 text-bht-red" />
                  <span className="mt-1 text-xs font-extrabold text-bht-ink">Fast Delivery</span>
                  <span className="text-[11px] text-bht-muted">Cape Town Area</span>
                </div>
                <div className="flex flex-col items-center rounded-xl border border-[#dce2ec] bg-white p-3 text-center shadow-sm transition-all hover:scale-105 hover:border-bht-blue">
                  <Icon name="sparkles" className="size-6 text-[#138b57]" />
                  <span className="mt-1 text-xs font-extrabold text-bht-ink">Maitland Depot</span>
                  <span className="text-[11px] text-bht-muted">266 Voortrekker</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Full Description & Details Panel */}
          <div className="flex flex-col justify-between lg:col-span-6 xl:col-span-5">
            <div className="rounded-2xl border border-[#dce2ec] bg-white p-6 sm:p-8 shadow-md">
              <p className="text-xs font-extrabold tracking-widest text-bht-blue uppercase">
                {categoryLabel} · SKU: {product.sku}
              </p>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-bht-ink sm:text-4xl">
                {product.name}
              </h1>

              {/* Price Tag */}
              <div className="mt-4 flex items-baseline gap-2 border-b border-[#e2e8f0] pb-5">
                <span className="text-3xl font-black text-bht-blue">
                  {product.price == null ? 'Ask for price' : priceFormat.format(product.price)}
                </span>
                {product.price != null && product.unit && (
                  <span className="text-base font-semibold text-bht-muted">/ {product.unit}</span>
                )}
              </div>

              {/* Full Detailed Description */}
              <div className="mt-5 space-y-3">
                <h2 className="text-sm font-extrabold tracking-wider uppercase text-bht-ink">Product Details &amp; Specifications</h2>
                <div className="rounded-xl bg-[#f8fafc] p-4 text-sm leading-7 text-bht-muted border border-[#e2e8f0]">
                  <p className="whitespace-pre-line">{product.description}</p>
                </div>
              </div>

              {/* Specs Breakdown Table */}
              <div className="mt-6 rounded-xl border border-[#e2e8f0] overflow-hidden text-xs">
                <div className="grid grid-cols-2 border-b border-[#e2e8f0] bg-[#f8fafc] p-3 font-bold">
                  <span className="text-bht-muted">Item SKU</span>
                  <span className="text-bht-ink text-right">{product.sku}</span>
                </div>
                <div className="grid grid-cols-2 border-b border-[#e2e8f0] p-3 font-bold">
                  <span className="text-bht-muted">Department</span>
                  <span className="text-bht-blue text-right uppercase">{categoryLabel}</span>
                </div>
                <div className="grid grid-cols-2 border-b border-[#e2e8f0] bg-[#f8fafc] p-3 font-bold">
                  <span className="text-bht-muted">Availability</span>
                  <span className="text-right text-[#17643c] font-black">{stockLabel}</span>
                </div>
                {product.unit && (
                  <div className="grid grid-cols-2 p-3 font-bold">
                    <span className="text-bht-muted">Unit Package</span>
                    <span className="text-bht-ink text-right">{product.unit}</span>
                  </div>
                )}
              </div>

              {/* Action Area */}
              <div className="mt-8 space-y-4">
                {/* Quantity selector & Add to Quote */}
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center rounded-lg border border-[#b5c2d9] bg-[#f8fafc] p-1">
                    <button
                      onClick={() => setQuantity(q => Math.max(1, q - 1))}
                      className="grid size-9 place-items-center rounded bg-white font-bold text-bht-blue hover:bg-[#edf2fc] active:scale-95"
                    >
                      <Icon name="minus" className="size-4" />
                    </button>
                    <span className="w-12 text-center font-extrabold text-sm">{quantity}</span>
                    <button
                      onClick={() => setQuantity(q => q + 1)}
                      className="grid size-9 place-items-center rounded bg-white font-bold text-bht-blue hover:bg-[#edf2fc] active:scale-95"
                    >
                      <Icon name="plus" className="size-4" />
                    </button>
                  </div>

                  <button
                    onClick={toggleBasket}
                    className={`flex grow min-h-12 items-center justify-center gap-2 rounded-lg border text-sm font-extrabold transition-all ${isInBasket ? 'border-[#138b57] bg-[#e6f6ec] text-[#138b57]' : 'border-bht-blue bg-[#edf2fc] text-bht-blue hover:bg-bht-blue hover:text-white'}`}
                  >
                    <Icon name={isInBasket ? 'check' : 'cart'} className="size-5" />
                    {isInBasket ? 'In Quote List' : 'Add to Quote List'}
                  </button>
                </div>

                {/* Instant WhatsApp Enquiry Button */}
                <a
                  href={whatsappLink(whatsappMessage)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex min-h-12 w-full items-center justify-center gap-2.5 rounded-lg bg-[#138b57] px-5 text-sm font-extrabold text-white transition-all hover:bg-[#0e7448] shadow-md hover:scale-[1.01]"
                >
                  <Icon name="whatsapp" className="size-5" />
                  Order / Enquire via WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Embedded Full Direct Request Form */}
        <div className="mt-12 rounded-2xl border border-[#dce2ec] bg-white p-6 sm:p-10 shadow-lg">
          <div className="max-w-2xl">
            <span className="text-xs font-extrabold tracking-widest text-bht-blue uppercase">Official Price &amp; Availability Enquiry</span>
            <h2 className="mt-1 font-display text-3xl font-extrabold uppercase text-bht-ink">Request item quote: {product.name}</h2>
            <p className="mt-2 text-sm text-bht-muted">Fill out your details below. Our Maitland sales desk will inspect current stock and reply promptly.</p>
          </div>

          {requestResult?.ok ? (
            <div className="mt-6 rounded-xl bg-[#e6f6ec] p-6 text-[#17643c]">
              <div className="flex items-center gap-3">
                <div className="grid size-10 place-items-center rounded-full bg-[#138b57] text-white"><Icon name="check" /></div>
                <div>
                  <h3 className="text-lg font-extrabold">Enquiry Submitted Successfully</h3>
                  <p className="text-sm text-[#17643c]/90">{requestResult.message}</p>
                </div>
              </div>
              <button onClick={() => setRequestResult(null)} className="mt-4 rounded-md bg-[#138b57] px-4 py-2 text-xs font-extrabold text-white">Send Another Request</button>
            </div>
          ) : (
            <form onSubmit={submitDirectRequest} className="mt-6 grid gap-4 max-w-2xl">
              <input type="hidden" name="product" value={String(product.id)} />
              <div aria-hidden="true" className="hidden"><input name="website" tabIndex={-1} /></div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-bold">Your Name <span className="text-bht-red">*</span><input name="customerName" required maxLength={100} autoComplete="name" className={field} placeholder="Full name" /></label>
                <label className="text-sm font-bold">Email Address <span className="text-bht-red">*</span><input name="email" required type="email" maxLength={254} autoComplete="email" className={field} placeholder="name@domain.co.za" /></label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-bold">Phone Number<input name="phone" type="tel" maxLength={30} autoComplete="tel" className={field} placeholder="079 000 0000" /></label>
                <label className="text-sm font-bold">Quantity Needed<input name="quantity" required type="number" min={1} max={100000} value={quantity} onChange={e => setQuantity(Number(e.target.value))} className={field} /></label>
              </div>

              <label className="text-sm font-bold">Delivery / Special Instructions (optional)
                <textarea name="message" maxLength={1600} rows={4} className={field} placeholder="Mention delivery address in Cape Town, required dates or other hardware needed." />
              </label>

              {requestResult && <div className="rounded-lg bg-[#fce8eb] p-3 text-sm text-[#981d2b] font-semibold">{requestResult.message}</div>}

              <button type="submit" disabled={pending} className={`${primary} w-fit`}>
                {pending ? 'Submitting Enquiry...' : 'Submit Official Quote Request'} <Icon name="arrow" className="size-4" />
              </button>
            </form>
          )}
        </div>

        {/* Related Products Section */}
        {relatedProducts.length > 0 && (
          <div className="mt-16">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-xs font-extrabold tracking-widest text-bht-blue uppercase">Same Department</p>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase text-bht-ink">Related Hardware Products</h2>
              </div>
              <Link href="/#products" className="text-xs font-bold text-bht-blue underline hover:text-bht-red">View All Products →</Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {relatedProducts.map(item => (
                <article key={item.id} className="group flex flex-col overflow-hidden rounded-xl border border-[#dce2ec] bg-white transition-all duration-300 hover:-translate-y-1.5 hover:border-bht-blue hover:shadow-xl">
                  <Link href={`/products/${item.id}`} className="relative aspect-[1.5] overflow-hidden bg-[#e9eff4]">
                    <Image
                      src={item.image?.url || getFallbackImage(item.name, item.category)}
                      alt={item.name}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-110 group-hover:rotate-1"
                    />
                  </Link>
                  <div className="flex grow flex-col p-4">
                    <span className="text-[11px] font-bold text-bht-blue uppercase">{categories.find(c => c.value === item.category)?.label}</span>
                    <Link href={`/products/${item.id}`} className="mt-1 text-base font-extrabold text-bht-ink hover:text-bht-blue line-clamp-1">{item.name}</Link>
                    <p className="mt-1 text-xs text-bht-muted line-clamp-2">{item.description}</p>
                    <div className="mt-auto pt-3 flex items-center justify-between">
                      <span className="font-extrabold text-bht-blue text-sm">{item.price == null ? 'Ask for price' : priceFormat.format(item.price)}</span>
                      <Link href={`/products/${item.id}`} className="text-xs font-bold text-bht-blue hover:underline">View details →</Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-20 border-t border-bht-blue/20 bg-bht-navy text-white">
        <div className={`${wrap} flex flex-wrap items-center justify-between gap-6 py-8`}>
          <Link href="/" className="inline-flex items-center gap-3 text-white">
            <Image src="/bht/logo.webp" alt="BHT Hardware" width={339} height={132} className="h-auto w-[100px]" />
          </Link>

          <div className="flex flex-wrap items-center gap-6 text-xs sm:text-sm font-semibold text-[#e0e7f4]">
            <a href={mapLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 hover:underline"><Icon name="pin" className="size-4 text-bht-red" /> 266 Voortrekker Rd, Maitland</a>
            <a href={whatsappLink('Hi BHT Hardware')} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 hover:underline"><Icon name="whatsapp" className="size-4 text-[#69e2a4]" /> WhatsApp Us</a>
            <a href={facebook} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 hover:underline"><Icon name="facebook" className="size-4" /> Facebook</a>

            {/* Heflex IT Services Credit Link */}
            <a
              href="https://heflexitservice.co.za"
              target="_blank"
              rel="noreferrer"
              title="Website designed & built by Heflex IT Services"
              className="group inline-flex items-center gap-2.5 rounded-lg border border-white/15 bg-white/5 px-3.5 py-1.5 transition-all hover:border-[#00f2fe]/60 hover:bg-white/10 hover:scale-105 shadow-sm"
            >
              <span className="text-xs font-semibold text-[#94a3b8]">Site by</span>
              <HeflexLogo className="h-7 w-auto transition-transform group-hover:scale-105" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}
