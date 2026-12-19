import { useMemo, useState } from 'react'
import { useStore, fmtDate } from '@/lib/store'
import { EmptyState, Kpi, PageHeader, StatusChip } from '@/components/bits'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { Affiliate } from '@/types'
import { toast } from 'sonner'
import { supabaseEnabled } from '@/lib/supabase'

const money = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

const CHANNEL_LABELS: Record<Affiliate['channel'], string> = {
  insurance_agent: 'Insurance agent',
  content_creator: 'Creator',
  repair_shop: 'Repair shop',
  dealership: 'Dealership',
  other: 'Other',
}

export function AffiliatesPage() {
  const {
    affiliates, payouts, plans, affiliateStats, setAffiliateStatus, setPayoutStatus, addAffiliateReferral,
  } = useStore()
  const [expanded, setExpanded] = useState<string | null>(null)
  const [referralAffiliate, setReferralAffiliate] = useState('')
  const [referralLabel, setReferralLabel] = useState('')
  const [referralPlan, setReferralPlan] = useState('')
  const [referralEarned, setReferralEarned] = useState('')

  const stats = useMemo(() => {
    const active = affiliates.filter((a) => a.status === 'active')
    const pending = affiliates.filter((a) => a.status === 'pending')
    const liability = active.reduce((s, a) => s + affiliateStats(a.id).monthlyRecurring, 0)
    const owed = affiliates.reduce((s, a) => s + affiliateStats(a.id).availableBalance, 0)
    const requestedPayouts = payouts.filter((p) => p.status !== 'paid')
    return { active: active.length, pending: pending.length, liability, owed, requestedPayouts }
  }, [affiliates, payouts, affiliateStats])

  const applications = affiliates.filter((a) => a.status === 'pending')

  const updateAffiliate = async (id: string, status: Affiliate['status'], successMessage: string) => {
    try {
      await setAffiliateStatus(id, status)
      toast.success(successMessage)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not update partner status')
    }
  }

  const updatePayout = async (id: string, status: 'processing' | 'paid', successMessage?: string) => {
    try {
      await setPayoutStatus(id, status)
      if (successMessage) toast.success(successMessage)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not update payout')
    }
  }

  const recordVerifiedReferral = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const earned = Number(referralEarned)
    if (!referralAffiliate || referralLabel.trim().length < 2 || !Number.isFinite(earned) || earned < 0) {
      toast.error('Choose a partner, enter a label, and provide a valid commission amount')
      return
    }
    try {
      await addAffiliateReferral(referralAffiliate, {
        label: referralLabel.trim(),
        planId: referralPlan ? Number(referralPlan) : undefined,
        earned: Math.round(earned * 100) / 100,
      })
      setReferralLabel('')
      setReferralPlan('')
      setReferralEarned('')
      toast.success('Verified referral recorded')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not record referral')
    }
  }

  return (
    <div>
      <PageHeader title="Affiliate program" sub="Partner applications, referral performance, and commission payouts." />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Active partners" value={String(stats.active)} sub={`${stats.pending} application${stats.pending === 1 ? '' : 's'} waiting`} />
        <Kpi label="Commission liability" value={`${money(stats.liability)}/mo`} sub="recurring, next 12 months" />
        <Kpi label="Unpaid balances" value={money(stats.owed)} sub="across all partners" />
        <Kpi label="Payout requests" value={String(stats.requestedPayouts.length)} sub="pending or processing" />
      </div>

      {/* Applications queue */}
      {applications.length > 0 && (
        <section className="mt-6 border border-[#ffbc95] bg-card">
          <h2 className="border-b border-border px-5 py-3.5 text-[15px] font-semibold">
            Applications <span className="tnum ml-1 text-sm text-muted-foreground">({applications.length})</span>
          </h2>
          <ul className="divide-y divide-border">
            {applications.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{a.name}{a.company ? <span className="text-muted-foreground"> · {a.company}</span> : null}</p>
                  <p className="tnum text-xs text-muted-foreground">{a.email} · {CHANNEL_LABELS[a.channel]} · applied {fmtDate(a.joinedAt)}</p>
                </div>
                <Button size="sm" className="rounded-[3px] font-semibold"
                  onClick={() => { void updateAffiliate(a.id, 'active', `${a.name} approved — link ${a.code} is live`) }}>
                  Approve
                </Button>
                <Button size="sm" variant="secondary" className="rounded-[3px]"
                  onClick={() => { void updateAffiliate(a.id, 'suspended', `${a.name}'s application declined`) }}>
                  Decline
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-6 border border-border bg-card p-5">
        <h2 className="text-[15px] font-semibold">Record a verified referral</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Enter sales only after verifying payment. Use a non-identifying label—do not put customer names or emails here. Commission totals are entered manually until payment webhooks are connected.
        </p>
        <form className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" onSubmit={(event) => { void recordVerifiedReferral(event) }}>
          <div className="space-y-1.5">
            <Label htmlFor="ref-affiliate">Partner</Label>
            <select id="ref-affiliate" required value={referralAffiliate} onChange={(event) => setReferralAffiliate(event.target.value)}
              className="h-10 w-full rounded-[3px] border border-input bg-background px-3 text-sm">
              <option value="">Select partner</option>
              {affiliates.filter((a) => a.status === 'active').map((a) => <option key={a.id} value={a.id}>{a.name} · {a.code}</option>)}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ref-label">Referral label (no PII)</Label>
            <Input id="ref-label" required minLength={2} maxLength={80} value={referralLabel}
              onChange={(event) => setReferralLabel(event.target.value)} placeholder="Verified sale · Dec 2026" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ref-plan">Plan</Label>
            <select id="ref-plan" value={referralPlan} onChange={(event) => setReferralPlan(event.target.value)}
              className="h-10 w-full rounded-[3px] border border-input bg-background px-3 text-sm">
              <option value="">Not specified</option>
              {plans.map((plan) => <option key={plan.id} value={plan.id}>{plan.name}</option>)}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ref-earned">Verified commission earned ($)</Label>
            <Input id="ref-earned" required type="number" min="0" step="0.01" value={referralEarned}
              onChange={(event) => setReferralEarned(event.target.value)} placeholder="0.00" />
          </div>
          <div className="sm:col-span-2 lg:col-span-4">
            <Button type="submit" disabled={!affiliates.some((a) => a.status === 'active')} className="rounded-[3px] font-semibold">
              Record verified sale
            </Button>
          </div>
        </form>
        {!supabaseEnabled && <p className="mt-3 text-xs text-[#7a4a20]">Preview mode: recorded data will be lost on refresh.</p>}
      </section>

      {/* Payout requests */}
      <section className="mt-6 border border-border bg-card">
        <h2 className="border-b border-border px-5 py-3.5 text-[15px] font-semibold">Payout queue</h2>
        {stats.requestedPayouts.length === 0 ? (
          <div className="p-5">
            <EmptyState title="No open payout requests" hint="Partner payout requests land here. Mark them processing, then paid once the transfer clears." />
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {stats.requestedPayouts.map((p) => {
              const aff = affiliates.find((a) => a.id === p.affiliateId)
              return (
                <li key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3">
                  <span className="tnum text-sm font-semibold">{money(p.amount)}</span>
                  <span className="min-w-0 flex-1 text-sm">
                    {aff?.name ?? '—'} <span className="text-muted-foreground">· {p.period} · {p.method === 'paypal' ? 'PayPal' : 'ACH'} · requested {fmtDate(p.requestedAt)}</span>
                  </span>
                  <StatusChip status={p.status} />
                  {p.status === 'pending' && (
                    <Button size="sm" variant="secondary" className="rounded-[3px]"
                      onClick={() => { void updatePayout(p.id, 'processing') }}>
                      Mark processing
                    </Button>
                  )}
                  {p.status === 'processing' && (
                    <Button size="sm" className="rounded-[3px] font-semibold"
                      onClick={() => { void updatePayout(p.id, 'paid', `Payout of ${money(p.amount)} marked as paid`) }}>
                      Mark paid
                    </Button>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {/* Partner table */}
      <section className="mt-6 overflow-x-auto border border-border bg-card">
        <h2 className="border-b border-border px-5 py-3.5 text-[15px] font-semibold">All partners</h2>
        {affiliates.length === 0 ? (
          <div className="p-5"><EmptyState title="No partners yet" /></div>
        ) : (
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="px-5 py-2.5"><span className="micro-label">Partner</span></th>
                <th className="px-4 py-2.5"><span className="micro-label">Code</span></th>
                <th className="px-4 py-2.5"><span className="micro-label">Status</span></th>
                <th className="px-4 py-2.5"><span className="micro-label">{supabaseEnabled ? 'Clicks*' : 'Clicks'}</span></th>
                <th className="px-4 py-2.5"><span className="micro-label">Conversions</span></th>
                <th className="px-4 py-2.5"><span className="micro-label">Earned</span></th>
                <th className="px-4 py-2.5"><span className="micro-label">Balance</span></th>
                <th className="px-4 py-2.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {affiliates.map((a) => {
                const s = affiliateStats(a.id)
                return (
                  <tr key={a.id}>
                    <td className="max-w-[220px] px-5 py-3">
                      <button
                        onClick={() => setExpanded((v) => (v === a.id ? null : a.id))}
                        className="block max-w-full truncate text-left font-medium underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-primary"
                      >
                        {a.name}
                      </button>
                      {expanded === a.id && (
                        <span className="tnum mt-0.5 block text-xs text-muted-foreground">
                          {a.email} · {CHANNEL_LABELS[a.channel]}{a.company ? ` · ${a.company}` : ''} · {a.payoutMethod === 'paypal' ? 'PayPal' : 'ACH'}: {a.payoutEmail} · since {fmtDate(a.joinedAt)}
                        </span>
                      )}
                    </td>
                    <td className="tnum px-4 py-3 text-xs">{a.code}</td>
                    <td className="px-4 py-3"><StatusChip status={a.status} /></td>
                    <td className="tnum px-4 py-3">{supabaseEnabled ? '—' : s.clicks}</td>
                    <td className="tnum px-4 py-3">{s.conversions}</td>
                    <td className="tnum px-4 py-3">{money(s.earnedTotal)}</td>
                    <td className="tnum px-4 py-3">{money(s.availableBalance)}</td>
                    <td className="px-4 py-3 text-right">
                      {a.status === 'pending' && (
                        <Button size="sm" className="rounded-[3px] font-semibold"
                          onClick={() => { void updateAffiliate(a.id, 'active', `${a.name} approved`) }}>
                          Approve
                        </Button>
                      )}
                      {a.status === 'active' && (
                        <Button size="sm" variant="secondary" className="rounded-[3px]"
                          onClick={() => { void updateAffiliate(a.id, 'suspended', `${a.name} suspended — link paused`) }}>
                          Suspend
                        </Button>
                      )}
                      {a.status === 'suspended' && (
                        <Button size="sm" variant="secondary" className="rounded-[3px]"
                          onClick={() => { void updateAffiliate(a.id, 'active', `${a.name} reinstated`) }}>
                          Reinstate
                        </Button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
        {supabaseEnabled && <p className="border-t border-border px-5 py-3 text-xs text-muted-foreground">* Click tracking is not connected; referral sales are entered manually after verification.</p>}
      </section>
    </div>
  )
}
