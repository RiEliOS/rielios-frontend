import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

const SIZES = {
  sm: { box: 'size-8 rounded-[10px]', img: 'size-[22px]' },
  default: { box: 'size-10 rounded-xl', img: 'size-7' },
  lg: { box: 'size-[72px] rounded-[20px]', img: 'size-[50px]' },
}

/** Module picture on a white tile, in both themes, so every picture reads the same. */
export default function ModuleIcon({
  src,
  children,
  size = 'default',
  className,
}: {
  src?: string
  /** A line icon, for modules without a picture. */
  children?: ReactNode
  size?: keyof typeof SIZES
  className?: string
}) {
  return (
    <span
      className={cn(
        'grid shrink-0 place-items-center bg-white text-[#2347d9] ring-1 ring-[rgb(17_27_58/0.1)]',
        SIZES[size].box,
        className,
      )}
    >
      {src ? <img src={src} alt="" className={SIZES[size].img} /> : children}
    </span>
  )
}
