import Image from 'next/image'

export default function Loading() {
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-white">
      <div className="flex flex-col items-center justify-center">
        <Image
          src="/bht/logo.webp"
          alt="BHT Hardware Loading"
          width={339}
          height={132}
          priority
          className="h-auto w-44 sm:w-56 animate-logo-blip"
        />
      </div>
    </div>
  )
}
