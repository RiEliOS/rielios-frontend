import Logo from '@/components/kit/Logo'
import { Wrap } from '@/components/kit/Section'

export default function PublicFooter() {
  return (
    <footer className="border-t border-line pt-7 pb-9">
      <Wrap className="flex flex-col items-center gap-2.5 text-center text-ink-2 min-[820px]:grid min-[820px]:grid-cols-[1fr_auto_1fr]">
        <div className="min-[820px]:justify-self-start">
          <Logo />
        </div>
        <p>© {new Date().getFullYear()} RiEliOS. All rights reserved.</p>
        <p className="min-[820px]:justify-self-end">
          by <span className="font-semibold text-ink">Rielitech</span>
        </p>
      </Wrap>
    </footer>
  )
}
