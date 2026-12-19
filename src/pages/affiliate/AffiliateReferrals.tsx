import { useStore, fmtDate } from '@/lib/store'
import { COMMISSION_MONTHS, COMMISSION_RATE } from '@/lib/demo-data'
import { EmptyState, StatusChip } from '@/components/bits'
import { supabaseEnabled } from '@/lib/supabase'

const money = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

export function AffiliateReferrals() {
  const { affiliate, referrals, planById } = useStore()
  if (!affiliate) return null

  const mine = referrals
    .filter((r) => r.affiliateId === affiliate.id)
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[24px] font-semibold tracking-tight">Referrals</h1>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {supabaseEnabled
            ? `Verified referrals are entered by AutoDuk staff. Approved commissions follow the ${Math.round(COMMISSION_RATE * 100)}% / ${COMMISSION_MONTHS}-month program terms.`
            : `Demo clicks and signups are temporary. Converted referrals are shown with illustrative ${Math.round(COMMISSION_RATE * 100)}% / ${COMMISSION_MONTHS}-month commissions.`}
        </p>
      </div>

      {mine.length === 0 ? (
        <EmptyState title="No referrals yet" hint="Share your referral link — clicks and signups land here in real time." />
      ) : (
        <div className="overflow-x-auto border border-border bg-card">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="px-4 py-2.5"><span className="micro-label">Source</span></th>
                <th className="px-4 py-2.5"><span className="micro-label">Status</span></th>
                <th className="px-4 py-2.5"><span className="micro-label">Plan</span></th>
                <th className="px-4 py-2.5"><span className="micro-label">Months paid</span></th>
                <th className="px-4 py-2.5"><span className="micro-label">Earned</span></th>
                <th className="px-4 py-2.5"><span className="micro-label">Date</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {mine.map((r) => {
                const plan = r.planId != null ? planById(r.planId) : undefined
                const earning = r.status === 'converted' && r.monthsPaid < COMMISSION_MONTHS
                return (
                  <tr key={r.id}>
                    <td className="max-w-[220px] truncate px-4 py-2.5">{r.label}</td>
                    <td className="px-4 py-2.5"><StatusChip status={r.status} /></td>
                    <td className="px-4 py-2.5 text-muted-foreground">{plan?.name ?? '—'}</td>
                    <td className="tnum px-4 py-2.5 text-muted-foreground">
                      {r.status === 'converted' || r.status === 'churned' ? `${r.monthsPaid} / ${COMMISSION_MONTHS}` : '—'}
                    </td>
                    <td className="px-4 py-2.5">
                      <span className="tnum font-semibold">{r.earned > 0 ? money(r.earned) : '—'}</span>
                      {earning && plan && (
                        <span className="tnum ml-1.5 text-xs text-[#2f7d4f]">
                          +{money(plan.monthlyPrice * COMMISSION_RATE)}/mo
                        </span>
                      )}
                    </td>
                    <td className="tnum px-4 py-2.5 text-xs text-muted-foreground">{fmtDate(r.createdAt)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
