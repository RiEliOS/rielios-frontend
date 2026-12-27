import { useState } from 'react'
import { Check, Mail, MessageSquare, Send } from 'lucide-react'
import { TextAreaField, TextField } from '@/components/kit/Field'
import { Lede, PageTitle, Wrap } from '@/components/kit/Section'
import AppButton from '@/components/kit/AppButton'
import Tile from '@/components/kit/Tile'

export default function ContactPage() {
  const [sent, setSent] = useState(false)

  // TODO: hidden (no route or nav link) until messages are delivered and the address below is a real inbox.
  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSent(true)
  }

  return (
    <>
      <Wrap className="flex flex-col gap-4 pt-16 pb-12">
        <PageTitle>Get in touch</PageTitle>
        <Lede className="max-w-[640px]">
          Have a question, a suggestion, or just want to say hi? We’d love to hear from you.
        </Lede>
      </Wrap>

      <Wrap className="grid gap-x-20 gap-y-10 pb-22 sm:grid-cols-2">
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-3">
            <Tile icon={Mail} />
            <div>
              <p className="font-semibold">Email</p>
              <a href="mailto:hello@rielios.app" className="text-brand-text underline">hello@rielios.app</a>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Tile icon={MessageSquare} />
            <div>
              <p className="font-semibold">Response time</p>
              <p className="text-ink-2">Usually within 24 hours</p>
            </div>
          </div>
          <div className="flex flex-col gap-1 border-t border-line pt-6">
            <h2 className="text-base leading-[1.35] font-semibold">Found a bug?</h2>
            <p className="text-ink-2">
              Please describe exactly what happened, what you expected, and any steps to reproduce it. Screenshots are
              always helpful.
            </p>
          </div>
        </div>

        <div className="min-w-0 rounded-[18px] border border-line bg-surface p-[18px] sm:p-[22px]">
          {sent ? (
            <div role="status" className="flex flex-col items-center gap-2.5 px-6 py-12 text-center">
              <Tile icon={Check} tone="success" size="lg" />
              <h2 className="font-display text-[19px] leading-tight font-[650] tracking-[-0.015em]">Message sent</h2>
              <p className="max-w-[380px] text-ink-2">
                Thank you. We will reply to your email, usually within 24 hours.
              </p>
              <AppButton variant="plain" className="mt-2" onClick={() => setSent(false)}>
                Send another
              </AppButton>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <div className="grid gap-4 sm:gap-5 lg:grid-cols-2">
                <TextField id="name" label="Name" placeholder="Your name" autoComplete="name" required />
                <TextField
                  id="email"
                  label="Email"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                />
              </div>
              <TextField id="subject" label="Subject" placeholder="What is this about?" required />
              <TextAreaField id="message" label="Message" placeholder="Tell us everything" rows={5} required />
              <AppButton type="submit">
                Send message
                <Send className="size-4" aria-hidden="true" />
              </AppButton>
            </form>
          )}
        </div>
      </Wrap>
    </>
  )
}
