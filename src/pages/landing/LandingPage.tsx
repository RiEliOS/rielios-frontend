import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Plane, TriangleAlert } from 'lucide-react'
import { Card } from '@/components/kit/Card'
import ExampleMonth, { EXAMPLE_INCOME } from '@/components/kit/ExampleMonth'
import { Meter } from '@/components/kit/Meter'
import Note from '@/components/kit/Note'
import Pill, { StatusPill } from '@/components/kit/Pill'
import { Lede, Section, SectionTitle, Wrap } from '@/components/kit/Section'
import AppButton from '@/components/kit/AppButton'
import Tile from '@/components/kit/Tile'
import { cn } from '@/lib/utils'

const PROBLEMS = [
  {
    quote: '“I track expenses in a spreadsheet I haven’t opened in two weeks.”',
    answer: 'The add button is one tap away on every page.',
  },
  {
    quote: '“I have a savings goal in my head. It’s been there for three years.”',
    answer: 'Give it an amount and a date, and watch it fill.',
  },
  {
    quote: '“I invest but I genuinely don’t know if I’m up or down overall.”',
    answer: 'See what you put in beside what came back.',
  },
]

function Amounts({ amount, of }: { amount: string; of: string }) {
  return (
    <span className="text-right tabular-nums">
      <span className="font-semibold">{amount}</span> <span className="text-[13px] text-ink-2">{of}</span>
    </span>
  )
}

/** Copy beside an example card. `flip` puts the card first from the `sm` breakpoint up. */
function Feature({ title, body, flip, children }: { title: string; body: string; flip?: boolean; children: ReactNode }) {
  return (
    <div className="grid items-center gap-x-20 gap-y-7 sm:grid-cols-2">
      <div className="flex max-w-[480px] flex-col gap-4">
        <SectionTitle>{title}</SectionTitle>
        <Lede>{body}</Lede>
      </div>
      <div className={cn('min-w-0', flip && 'sm:-order-1')}>{children}</div>
    </div>
  )
}

export default function LandingPage() {
  return (
    <>
      <section className="bg-panel">
        <Wrap className="flex flex-col gap-14 pt-14 pb-18">
          <div className="flex flex-col gap-6">
            <h1 className="font-display text-[clamp(44px,11.5vw,92px)] leading-[0.98] font-[750] tracking-[-0.035em] text-balance">
              One app. Every number that matters.
            </h1>
            <Lede className="text-panel-ink">
              Income, expenses, savings, investments, personal goals and life aspects. Stop juggling five apps and
              three spreadsheets.
            </Lede>
            <div className="flex flex-wrap items-center gap-3">
              <AppButton size="lg" asChild>
                <Link to="/register">Get started free</Link>
              </AppButton>
              <AppButton size="lg" variant="outline" asChild>
                <Link to="/login">Log in</Link>
              </AppButton>
            </div>
            <p className="text-[13px] text-panel-ink">Free forever. No credit card. All features included.</p>
          </div>

          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-baseline justify-between gap-x-5 gap-y-1">
              <p className="text-xl leading-normal font-semibold">{EXAMPLE_INCOME} came in. Here is where it went.</p>
              <p className="text-[13px] text-panel-ink">Example month</p>
            </div>
            <ExampleMonth barClassName="h-[88px]" legendClassName="grid-cols-2 sm:grid-cols-4" />
          </div>
        </Wrap>
      </section>

      <Section className="flex flex-col gap-9">
        <SectionTitle>Sound familiar?</SectionTitle>
        <ul>
          {PROBLEMS.map(({ quote, answer }) => (
            <li key={quote} className="grid gap-x-15 gap-y-2 border-t border-line py-6 sm:grid-cols-2">
              <p className="text-[19px] leading-[1.4] font-medium">{quote}</p>
              <p className="text-lg text-ink-2">{answer}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="surface" className="flex flex-col gap-22">
        <Feature
          title="Know exactly where your money goes."
          body="Log income and expenses, set a limit for each category, and see trouble before you spend, not after."
        >
          <Card aria-label="Example budgets">
            <h3 className="text-base font-semibold">Budgets</h3>
            <Meter
              label="Entertainment"
              value={100}
              fill="bad"
              detail={
                <Pill tone="bad" icon={TriangleAlert}>$25.99 over</Pill>
              }
            />
            <Meter
              label="Food"
              value={85}
              fill="warn"
              detail={<Pill tone="warn">Near limit, $72.65 left</Pill>}
            />
            <Meter
              label="Transport"
              value={62}
              fill="brand"
              detail={<span className="text-[13px] text-ink-2">$83.00 left</span>}
            />
          </Card>
        </Feature>

        <Feature
          flip
          title="Turn “someday” into a deadline."
          body="Create personal targets, tie them to a part of your life, and back them with savings that show real progress."
        >
          <Card aria-label="Example target">
            <div className="flex items-center gap-3">
              <Tile icon={Plane} />
              <div>
                <h3 className="text-base leading-[1.35] font-semibold">Travel to Japan</h3>
                <p className="text-[13px] text-ink-2">Due Apr 10, 2027</p>
              </div>
            </div>
            <div className="flex flex-col gap-2 rounded-[13px] bg-ground p-3.5">
              <Meter
                label="Japan Trip saving"
                value={41}
                fill="saved"
                detail={<span className="font-semibold tabular-nums">41%</span>}
              />
              <p className="text-[13px] text-ink-2">$1,450.00 saved of $3,500.00</p>
            </div>
          </Card>
        </Feature>

        <Feature
          title="See if your investments are working."
          body="Track every contribution, cost and return. Compare what you planned with what actually happened."
        >
          <Card aria-label="Example investment">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-base font-semibold">Vintage Bike Resale</h3>
              <StatusPill status="completed" />
            </div>
            <Meter
              label="Put in"
              value={97}
              fill="invested"
              detail={<Amounts amount="$580.00" of="of $600.00 planned" />}
            />
            <Meter
              label="Returned"
              value={100}
              fill="income"
              detail={<Amounts amount="$720.00" of="of $700.00 expected" />}
            />
            <Note tone="success">
              <b className="font-semibold">+$140.00 profit</b>
            </Note>
          </Card>
        </Feature>
      </Section>

      <Section tone="panel" className="flex flex-col items-start gap-6">
        <SectionTitle>Start with this month.</SectionTitle>
        <Lede className="text-panel-ink">Six modules, one account, $0. Your data stays yours.</Lede>
        <AppButton size="lg" asChild>
          <Link to="/register">Get started free</Link>
        </AppButton>
      </Section>
    </>
  )
}
