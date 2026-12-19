import { useState } from 'react'
import { Check, Copy, Hourglass, Link2, PauseCircle } from 'lucide-react'
import { useStore, fmtDate } from '@/lib/store'
import { REF_BASE_URL } from '@/lib/demo-data'
import { Kpi, StatusChip } from '@/components/bits'
import { cn } from '@/lib/utils'
import type { AffiliateView } from './AffiliateShell'
import { supabaseEnabled } from '@/lib/supabase'

const money = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

export function AffiliateDashboard({ onNavigate }: { onNavigate: (v: AffiliateView) => void }) {
  const { affiliate, affiliateStats, referrals, planById } = useStore()
  const [copied, setCopied] = useState(false)

  if (!affiliate) return null
  const stats = affiliateStats(affiliate.id)
  const link = `${REF_BASE_URL}?ref=${affiliate.code}`
  const recent = referrals.filter((r) => r.affiliateId === affiliate.id).slice(0, 5)
  const active = affiliate.status === 'active'

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(link)
    } catch {
      // clipboard blocked (insecure context) — fall back to selection
      const el = document.createElement('textarea')
      el.value = link
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      el.remove()
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  const funnel = [
    ...(supabaseEnabled
      ? [{ label: 'Verified referrals', count: stats.conversions, pct: stats.conversions ? 100 : 0 }]
      : [
          { label: 'Clicks', count: stats.clicks, pct: 100 },
          { label: 'Sign-ups', count: stats.signups, pct: stats.clicks ? (stats.signups / stats.clicks) * 100 : 0 },
          { label: 'Paying members', count: stats.conversions, pct: stats.clicks ? (stats.conversions / stats.clicks) * 100 : 0 },
        ]),
  ]

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[24px] font-semibold tracking-tight">Hi, {affiliate.name.split(' ')[0]}</h1>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {affiliate.company ?? 'Your partnership'} · partner since {fmtDate(affiliate.joinedAt)}
        </p>
      </div>

      {affiliate.status === 'pending' && (
        <p role="status" className="flex items-start gap-2.5 border border-[#ffbc95] bg-[#ffbc95]/15 px-4 py-3 text-sm text-[#7a4a20]">
          <Hourglass className="mt-0.5 h-4 w-4 shrink-0" />
          <span><strong>Application under review.</strong> The team approves partners within 2 business days — your referral link activates the moment you’re in.</span>
        </p>
      )}
      {affiliate.status === 'suspended' && (
        <p role="alert" className="flex items-start gap-2.5 border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <PauseCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span><strong>Account suspended.</strong> Your link is paused and commissions are held. Contact partners@autoduk.com to resolve it.</span>
        </p>
      )}

      {/* Referral link */}
      <section className={cn('border bg-card p-5', active ? 'border-primary/40' : 'border-border')}>
        <div className="micro-label">Your referral link</div>
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <code className={cn(
            'tnum min-w-0 flex-1 truncate border border-border bg-background px-3 py-2.5 text-[13px]',
            !active && 'text-muted-foreground',
          )}>
            {link}
          </code>
          <button
            onClick={copyLink}
            disabled={!active}
            className={cn(
              'flex min-h-[44px] items-center gap-2 rounded-[3px] px-4 text-[13.5px] font-semibold transition-colors',
              'focus-visible:outline-2 focus-visible:outline-primary',
              active
                ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                : 'cursor-not-allowed bg-secondary text-muted-foreground',
            )}
          >
            {copied ? <Check className="h-4 w-4" /> : active ? <Copy className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}
            {copied ? 'Copied' : active ? 'Copy link' : 'Activates on approval'}
          </button>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          {supabaseEnabled
            ? 'Give customers your partner code. Verified referrals are added to this account by AutoDuk staff.'
            : 'Demo tracking stays in browser memory and is cleared on refresh; no real referrals are recorded.'}
        </p>
      </section>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Available balance" value={money(stats.availableBalance)} sub={`$25 minimum to request payout`} />
        <Kpi label="Monthly recurring" value={money(stats.monthlyRecurring)} sub="from active referrals" />
        <Kpi label="Earned to date" value={money(stats.earnedTotal)} sub={`${money(stats.paidOut)} already paid out`} />
        <Kpi
          label={supabaseEnabled ? 'Verified referrals' : 'Conversion'}
          value={supabaseEnabled ? String(stats.conversions) : `${(stats.conversionRate * 100).toFixed(0)}%`}
          sub={supabaseEnabled ? 'entered by staff after verification' : `${stats.conversions} of ${stats.clicks} clicks joined`}
        />
      </div>

      <div className="grid gap-5 md:grid-cols-5">
        {/* Funnel */}
        <section className="border border-border bg-card p-5 md:col-span-2">
          <h2 className="mb-4 text-[15px] font-semibold">Link performance</h2>
          <div className="space-y-3.5">
            {funnel.map((f) => (
              <div key={f.label}>
                <div className="mb-1 flex items-baseline justify-between text-[13px]">
                  <span className="text-muted-foreground">{f.label}</span>
                  <span className="tnum font-semibold">{f.count}</span>
                </div>
                <div className="h-4 bg-secondary">
                  <div className="h-full bg-primary transition-[width] duration-200" style={{ width: `${Math.max(f.pct, f.count ? 4 : 0)}%` }} />
                </div>
              </div>
            ))}
          </div>
          {stats.churned > 0 && (
            <p className="mt-4 border-t border-border pt-3 text-[13px] text-muted-foreground">
              {stats.churned} referral{stats.churned === 1 ? '' : 's'} cancelled — commission stopped, already-paid months kept.
            </p>
          )}
        </section>

        {/* Recent referrals */}
        <section className="border border-border bg-card md:col-span-3">
          <div className="flex items-center justify-between px-5 pb-2 pt-4">
            <h2 className="text-[15px] font-semibold">Recent referrals</h2>
            <button
              onClick={() => onNavigate('referrals')}
              className="text-[13px] font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-primary"
            >
              View all
            </button>
          </div>
          {recent.length === 0 ? (
            <p className="px-5 pb-5 text-sm text-muted-foreground">
              No referrals yet — share your link to get the first one.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {recent.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-5 py-2.5 text-sm">
                  <span className="min-w-0 flex-1 truncate">{r.label}</span>
                  {r.planId && (
                    <span className="tnum hidden text-xs text-muted-foreground sm:block">
                      {planById(r.planId)?.name} · {money(r.earned)} earned
                    </span>
                  )}
                  <StatusChip status={r.status} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
