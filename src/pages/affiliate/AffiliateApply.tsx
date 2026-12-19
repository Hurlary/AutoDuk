import { useState } from 'react'
import { Handshake } from 'lucide-react'
import { useStore } from '@/lib/store'
import type { Affiliate } from '@/types'
import { COMMISSION_MONTHS, COMMISSION_RATE, PAYOUT_THRESHOLD } from '@/lib/demo-data'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { supabaseEnabled } from '@/lib/supabase'

const CHANNELS: { id: Affiliate['channel']; label: string }[] = [
  { id: 'insurance_agent', label: 'Insurance agent / broker' },
  { id: 'content_creator', label: 'Creator / newsletter / blog' },
  { id: 'repair_shop', label: 'Repair shop / body shop' },
  { id: 'dealership', label: 'Dealership' },
  { id: 'other', label: 'Something else' },
]

export function AffiliateApply({ onSignIn, onBack }: { onSignIn: () => void; onBack: () => void }) {
  const { applyAffiliate } = useStore()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [channel, setChannel] = useState<Affiliate['channel']>('content_creator')
  const [company, setCompany] = useState('')
  const [payoutEmail, setPayoutEmail] = useState('')
  const [payoutMethod, setPayoutMethod] = useState<Affiliate['payoutMethod']>('paypal')
  const [submitting, setSubmitting] = useState(false)

  const ratePct = Math.round(COMMISSION_RATE * 100)

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-[460px]">
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <span className="flex h-12 w-12 items-center justify-center bg-primary">
            <Handshake className="h-6 w-6 text-[#faf6ef]" strokeWidth={2.2} />
          </span>
          <div>
            <h1 className="text-[24px] font-semibold tracking-tight">Join the affiliate program</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {ratePct}% recurring commission · {COMMISSION_MONTHS} months · ${PAYOUT_THRESHOLD} payout minimum
            </p>
          </div>
        </div>

        <form
          className="space-y-4 border border-border bg-card p-6"
          onSubmit={async (e) => {
            e.preventDefault()
            if (name.trim().length < 2) return toast.error('Enter your full name')
            if (!email.includes('@')) return toast.error('Enter a valid email address')
            if (supabaseEnabled && password.length < 10) return toast.error('Use a password with at least 10 characters')
            if (!payoutEmail.includes('@')) return toast.error('Enter a valid payout email')
            setSubmitting(true)
            try {
              const result = await applyAffiliate({
                name: name.trim(), email: email.trim(), password, channel,
                company: company.trim() || undefined,
                payoutEmail: payoutEmail.trim(), payoutMethod,
              })
              if (result.requiresEmailConfirmation) {
                toast.success('Check your email to confirm your account')
              } else if (supabaseEnabled) {
                toast.success('Application submitted', { description: 'Your partner account is pending staff review.' })
              } else {
                toast.success('Demo application added', {
                  description: 'This sample account exists only until the page is refreshed.',
                })
              }
            } catch (error) {
              toast.error(error instanceof Error ? error.message : 'Could not submit the application')
            } finally {
              setSubmitting(false)
            }
          }}
        >
          {supabaseEnabled ? (
            <p role="note" className="border border-border bg-secondary px-3 py-2.5 text-sm text-muted-foreground">
              Applications are saved securely and require email confirmation and staff approval. Payouts are manually reviewed; commissions are not yet connected to payment verification.
            </p>
          ) : (
            <p role="note" className="border border-[#ffbc95] bg-[#ffbc95]/15 px-3 py-2.5 text-sm text-[#7a4a20]">
              Preview only: connect the Supabase backend before accepting real applications. Do not enter real personal or payout information here.
            </p>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="ap-name">Full name</Label>
              <Input id="ap-name" value={name} onChange={(e) => setName(e.target.value)}
                autoComplete="name" placeholder="Sam Rivera" className="rounded-[3px] bg-background" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ap-email">Email address</Label>
              <Input id="ap-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                autoComplete="email" placeholder="you@example.com" className="rounded-[3px] bg-background" />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="ap-password">Create password</Label>
            <Input id="ap-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password" minLength={10} required={supabaseEnabled}
              placeholder={supabaseEnabled ? 'At least 10 characters' : 'Not used in preview mode'}
              className="rounded-[3px] bg-background" />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>I reach drivers as a…</Label>
              <Select value={channel} onValueChange={(v) => setChannel(v as Affiliate['channel'])}>
                <SelectTrigger className="w-full rounded-[3px] bg-background">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CHANNELS.map((c) => <SelectItem key={c.id} value={c.id}>{c.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ap-company">Company / channel <span className="font-normal text-muted-foreground">(optional)</span></Label>
              <Input id="ap-company" value={company} onChange={(e) => setCompany(e.target.value)}
                placeholder="Torque & Miles" className="rounded-[3px] bg-background" />
            </div>
          </div>

          <div className="border-t border-border pt-4">
            <p className="micro-label mb-3">How we pay you</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="ap-pemail">Payout email</Label>
                <Input id="ap-pemail" type="email" value={payoutEmail} onChange={(e) => setPayoutEmail(e.target.value)}
                  placeholder="payouts@example.com" className="rounded-[3px] bg-background" />
              </div>
              <div className="space-y-1.5">
                <Label>Payout method</Label>
                <Select value={payoutMethod} onValueChange={(v) => setPayoutMethod(v as Affiliate['payoutMethod'])}>
                  <SelectTrigger className="w-full rounded-[3px] bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="paypal">PayPal</SelectItem>
                    <SelectItem value="ach">Bank transfer (ACH)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <Button type="submit" disabled={submitting} className="w-full rounded-[3px] font-semibold">
            {submitting ? 'Submitting…' : 'Submit application'}
          </Button>

          <p className="text-center text-xs leading-relaxed text-muted-foreground">
            {supabaseEnabled
              ? `Applications are reviewed by the AutoDuk team. The ${ratePct}% commission and ${COMMISSION_MONTHS}-month term are program terms; commissions are entered after sales are verified.`
              : `The ${ratePct}% commission and ${COMMISSION_MONTHS}-month term shown here are illustrative until the live backend is connected.`}
          </p>

          <div className="border-t border-border pt-3 text-center text-sm">
            Already approved?{' '}
            <button type="button" onClick={onSignIn} className="font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-primary">
              Partner sign in
            </button>
          </div>
        </form>

        <p className="mt-4 text-center">
          <button onClick={onBack} className="text-xs text-muted-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-primary">
            ← Back to entrance
          </button>
        </p>
      </div>
    </div>
  )
}
