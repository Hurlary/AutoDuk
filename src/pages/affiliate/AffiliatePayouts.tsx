import { useState } from 'react'
import { useStore, fmtDate } from '@/lib/store'
import { PAYOUT_THRESHOLD } from '@/lib/demo-data'
import type { Affiliate } from '@/types'
import { EmptyState, InfoBlock, StatusChip } from '@/components/bits'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { supabaseEnabled } from '@/lib/supabase'

const money = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

export function AffiliatePayouts() {
  const { affiliate, affiliateStats, payouts, requestPayout, updateAffiliatePayout } = useStore()
  const [editing, setEditing] = useState(false)
  const [payoutEmail, setPayoutEmail] = useState(affiliate?.payoutEmail ?? '')
  const [method, setMethod] = useState<Affiliate['payoutMethod']>(affiliate?.payoutMethod ?? 'paypal')

  if (!affiliate) return null
  const stats = affiliateStats(affiliate.id)
  const mine = payouts
    .filter((p) => p.affiliateId === affiliate.id)
    .sort((a, b) => +new Date(b.requestedAt) - +new Date(a.requestedAt))
  const canRequest = affiliate.status === 'active' && stats.availableBalance >= PAYOUT_THRESHOLD
  const gap = PAYOUT_THRESHOLD - stats.availableBalance

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[24px] font-semibold tracking-tight">Payouts</h1>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Payout requests are manually reviewed. Request one when your verified balance reaches ${PAYOUT_THRESHOLD}.
        </p>
      </div>

      {/* Balance + request */}
      <section className="border border-border bg-card p-5">
        {supabaseEnabled && (
          <p role="note" className="mb-4 border border-border bg-secondary px-3 py-2.5 text-sm text-muted-foreground">
            Commission balances are added by staff after sales are verified. Payouts are sent manually; this portal does not transfer money.
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="grid grid-cols-3 gap-6">
            <InfoBlock label="Available">
              <span className="tnum text-xl font-semibold">{money(stats.availableBalance)}</span>
            </InfoBlock>
            <InfoBlock label="In transit">
              <span className="tnum text-xl font-semibold">{money(stats.pendingPayouts)}</span>
            </InfoBlock>
            <InfoBlock label="Paid to date">
              <span className="tnum text-xl font-semibold">{money(stats.paidOut)}</span>
            </InfoBlock>
          </div>
          <div className="text-right">
            <Button
              className="rounded-[3px] font-semibold"
              disabled={!canRequest}
              onClick={async () => {
                try {
                  const p = await requestPayout(affiliate.id)
                  if (p) toast.success('Payout requested', { description: `${money(p.amount)} · ${p.period} · pending manual review.` })
                } catch (error) {
                  toast.error(error instanceof Error ? error.message : 'Could not request payout')
                }
              }}
            >
              Request payout
            </Button>
            {!canRequest && affiliate.status === 'active' && stats.availableBalance > 0 && (
              <p className="mt-1.5 text-xs text-muted-foreground">{money(gap)} more to reach the ${PAYOUT_THRESHOLD} minimum</p>
            )}
            {!canRequest && affiliate.status === 'active' && stats.availableBalance === 0 && (
              <p className="mt-1.5 text-xs text-muted-foreground">Nothing to withdraw yet</p>
            )}
            {affiliate.status !== 'active' && (
              <p className="mt-1.5 text-xs text-muted-foreground">
                {affiliate.status === 'pending' ? 'Available after approval' : 'Unavailable while suspended'}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* History */}
      <section className="border border-border bg-card">
        <h2 className="px-5 pb-2 pt-4 text-[15px] font-semibold">Payout history</h2>
        {mine.length === 0 ? (
          <div className="p-5 pt-0">
            <EmptyState title="No payouts yet" hint={`Once your balance passes $${PAYOUT_THRESHOLD}, request a payout and it shows up here.`} />
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {mine.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3 text-sm">
                <span className="tnum font-semibold">{money(p.amount)}</span>
                <span className="min-w-0 flex-1 text-muted-foreground">
                  {p.period} · {p.method === 'paypal' ? 'PayPal' : 'ACH'}
                  {p.paidAt && ` · paid ${fmtDate(p.paidAt)}`}
                </span>
                <StatusChip status={p.status} />
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Payout settings */}
      <section className="border border-border bg-card p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-[15px] font-semibold">Payout settings</h2>
          <Button size="sm" variant="secondary" className="rounded-[3px]"
            onClick={async () => {
              if (editing) {
                if (!payoutEmail.includes('@')) return toast.error('Enter a valid payout email')
                try {
                  await updateAffiliatePayout(affiliate.id, { payoutEmail: payoutEmail.trim(), payoutMethod: method })
                  toast.success('Payout settings saved')
                } catch (error) {
                  toast.error(error instanceof Error ? error.message : 'Could not save payout settings')
                  return
                }
              }
              setEditing((v) => !v)
            }}
          >
            {editing ? 'Save settings' : 'Edit'}
          </Button>
        </div>
        {editing ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="po-email">Payout email</Label>
              <Input id="po-email" type="email" value={payoutEmail} onChange={(e) => setPayoutEmail(e.target.value)}
                className="rounded-[3px] bg-background" />
            </div>
            <div className="space-y-1.5">
              <Label>Method</Label>
              <Select value={method} onValueChange={(v) => setMethod(v as Affiliate['payoutMethod'])}>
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
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <InfoBlock label="Payout email"><span className="tnum text-[14px]">{affiliate.payoutEmail}</span></InfoBlock>
            <InfoBlock label="Method">{affiliate.payoutMethod === 'paypal' ? 'PayPal' : 'Bank transfer (ACH)'}</InfoBlock>
          </div>
        )}
      </section>
    </div>
  )
}
