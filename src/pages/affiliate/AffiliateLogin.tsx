import { useState } from 'react'
import { Handshake } from 'lucide-react'
import { useStore } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { StatusChip } from '@/components/bits'

export function AffiliateLogin({ onApply, onBack }: { onApply: () => void; onBack: () => void }) {
  const { affiliateSignIn, affiliates } = useStore()
  const [email, setEmail] = useState('marcus@torqueandmiles.com')
  const [error, setError] = useState('')

  const demoAccounts = affiliates.slice(0, 4)

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-[400px]">
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <span className="flex h-12 w-12 items-center justify-center bg-primary">
            <Handshake className="h-6 w-6 text-[#faf6ef]" strokeWidth={2.2} />
          </span>
          <div>
            <h1 className="text-[24px] font-semibold tracking-tight">Partner sign in</h1>
            <p className="mt-1 text-sm text-muted-foreground">Your links, referrals, and payouts in one place</p>
          </div>
        </div>

        <form
          className="space-y-4 border border-border bg-card p-6"
          onSubmit={(e) => {
            e.preventDefault()
            if (!email.includes('@')) return setError('Enter the email you applied with.')
            if (!affiliateSignIn(email)) return setError('No partner account found for that email.')
            setError('')
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="af-email">Email address</Label>
            <Input id="af-email" type="email" value={email} autoComplete="username"
              onChange={(e) => setEmail(e.target.value)} className="rounded-[3px] bg-background" />
          </div>
          {error && (
            <p role="alert" className="border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>
          )}

          <Button type="submit" className="w-full rounded-[3px] font-semibold">Sign in</Button>

          <div className="border-t border-border pt-3 text-center text-sm">
            Not a partner yet?{' '}
            <button type="button" onClick={onApply} className="font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-primary">
              Apply to the program
            </button>
          </div>
        </form>

        <div className="mt-4 border border-border bg-card p-4 text-[13px]">
          <p className="micro-label mb-1.5">Demo sign-in — no password or real account verification</p>
          {demoAccounts.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => setEmail(a.email)}
              className="flex w-full items-center justify-between gap-2 py-1 text-left transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
            >
              <span className="tnum truncate text-xs">{a.email}</span>
              <StatusChip status={a.status} />
            </button>
          ))}
        </div>

        <p className="mt-4 text-center">
          <button onClick={onBack} className="text-xs text-muted-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-primary">
            ← Back to entrance
          </button>
        </p>
      </div>
    </div>
  )
}
