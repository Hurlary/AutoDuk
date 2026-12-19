import { Reveal } from '@/components/reveal'
import { SquaresMark } from '@/components/bits'
import { useStore } from '@/lib/store'
import { COMMISSION_MONTHS, COMMISSION_RATE, PAYOUT_THRESHOLD } from '@/lib/demo-data'
import { supabaseEnabled } from '@/lib/supabase'

export function AffiliatesPage({ onApply, onPartnerSignIn }: {
  onApply: () => void
  onPartnerSignIn: () => void
}) {
  const { plans } = useStore()
  const ratePct = Math.round(COMMISSION_RATE * 100)

  return (
    <div className="mx-auto max-w-6xl px-5 pt-14 md:pt-20">
      <p role="note" className="mb-8 border border-[#ffbc95] bg-[#ffbc95]/15 px-4 py-3 text-sm text-[#7a4a20]">
        {supabaseEnabled
          ? 'Partner accounts are real. Referrals are verified and recorded manually by AutoDuk staff; commissions and payouts are not automated.'
          : 'Preview only: connect Supabase before accepting applications. Referral and commission figures are illustrative; nothing is saved or paid.'}
      </p>
      <Reveal>
        <p className="micro-label">Affiliate program</p>
        <h1 className="font-display mt-4 max-w-3xl text-[clamp(2.2rem,5vw,3.8rem)] leading-[1.08]">
          Send drivers our way. Earn {ratePct}% for a year.
        </h1>
        <p className="mt-5 max-w-xl text-[15.5px] leading-relaxed text-foreground/70">
          Every customer who joins through your link pays you {ratePct}% of their plan — every
          month, for their first {COMMISSION_MONTHS} months. No caps, no codes to remember,
          verified sales are recorded by staff and payouts are manually reviewed.
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-4">
          <button
            onClick={onApply}
            className="rounded-[3px] bg-primary px-5 py-2.5 text-[14px] font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-primary"
          >
            Apply to join
          </button>
          <button
            onClick={onPartnerSignIn}
            className="u-link text-[14px] font-medium text-foreground/80"
          >
            Partner sign in
          </button>
        </div>
      </Reveal>

      {/* Steps */}
      <div className="mt-16 grid gap-px overflow-hidden rounded-[3px] border border-foreground/10 bg-foreground/10 sm:grid-cols-3">
        {[
          ['01', 'Share your link', 'Get a personal referral link and ready-made assets the day you’re approved. Put it in your newsletter, on the counter, in your email signature.'],
          ['02', 'We verify the referral', 'Ask customers to share your partner code at signup. AutoDuk staff verifies the sale and records eligible commissions in your account.'],
          ['03', 'Request your payout', `${ratePct}% of verified plan payments can be credited for up to ${COMMISSION_MONTHS} months. Request a payout at $${PAYOUT_THRESHOLD}; payment is sent manually after review.`],
        ].map(([n, t, body], i) => (
          <Reveal key={n} delay={i * 90}>
            <div className="h-full bg-card p-6">
              <p className="tnum text-[12px] font-semibold text-primary">{n}</p>
              <p className="mt-2.5 text-[15px] font-bold">{t}</p>
              <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">{body}</p>
            </div>
          </Reveal>
        ))}
      </div>

      {/* Commission table */}
      <Reveal delay={100}>
        <h2 className="font-display mt-20 max-w-2xl text-[clamp(1.6rem,3vw,2.4rem)] leading-[1.12]">
          What a single referral is worth
        </h2>
        <p className="mt-3 max-w-xl text-[14.5px] text-foreground/70">
          {ratePct}% of every plan, paid for {COMMISSION_MONTHS} months. Refer one Premium member
          and that’s ${(plans.find((p) => p.name === 'Premium')!.monthlyPrice * COMMISSION_RATE * COMMISSION_MONTHS).toFixed(0)} over the year — from one link.
        </p>
        <div className="mt-8 overflow-x-auto rounded-[3px] border border-foreground/10">
          <table className="w-full min-w-[520px] bg-card text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-foreground/10">
                <th className="px-5 py-3"><span className="micro-label">Plan they pick</span></th>
                <th className="px-5 py-3"><span className="micro-label">Their price</span></th>
                <th className="px-5 py-3"><span className="micro-label">You earn / mo</span></th>
                <th className="px-5 py-3"><span className="micro-label">Over {COMMISSION_MONTHS} mo</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-foreground/5">
              {plans.map((p) => (
                <tr key={p.id}>
                  <td className="px-5 py-3 font-semibold">{p.name}</td>
                  <td className="tnum px-5 py-3 text-foreground/70">${p.monthlyPrice}/mo</td>
                  <td className="tnum px-5 py-3 font-semibold text-primary">
                    ${(p.monthlyPrice * COMMISSION_RATE).toFixed(2)}
                  </td>
                  <td className="tnum px-5 py-3 text-foreground/70">
                    ${(p.monthlyPrice * COMMISSION_RATE * COMMISSION_MONTHS).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Reveal>

      {/* Who it's for */}
      <div className="mt-20 grid gap-10 md:grid-cols-2">
        <Reveal>
          <div>
            <div className="mb-2 flex items-center gap-2">
              <SquaresMark className="text-primary" />
              <span className="micro-label">Built for</span>
            </div>
            <h2 className="font-display text-[clamp(1.4rem,2.4vw,1.9rem)] leading-tight">
              People drivers already trust
            </h2>
            <ul className="mt-5 space-y-3.5 text-[14.5px] leading-relaxed text-foreground/80">
              {[
                ['Insurance agents', 'Clients raise deductibles to cut premiums — you hand them the safety net and earn on it.'],
                ['Repair shops & dealerships', 'You see the $1,500 surprise bills first. A QR card at the counter does the rest.'],
                ['Creators & newsletters', 'Car-care and personal-finance audiences convert hard on “the math finally works.”'],
              ].map(([t, d]) => (
                <li key={t} className="flex gap-3">
                  <span className="mt-[9px] h-1.5 w-1.5 shrink-0 bg-primary" aria-hidden />
                  <span><strong className="font-semibold">{t}.</strong> {d}</span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
        <Reveal delay={120}>
          <div className="rounded-[3px] border border-foreground/10 bg-card p-7">
            <p className="micro-label">Program terms, in plain English</p>
            <dl className="mt-5 space-y-4 text-[14px]">
              {[
                ['Commission', `${ratePct}% of the referred plan, monthly, for ${COMMISSION_MONTHS} months from their first payment.`],
                ['Attribution', 'Customers share your code; staff verifies and records qualifying sales. Automated click attribution is not active.'],
                ['Payouts', `Request a payout once your verified balance passes $${PAYOUT_THRESHOLD}. PayPal or ACH is paid manually after review.`],
                ['Churn', 'Staff updates referral status and commission records when a customer cancels.'],
                ['Approval', 'Applications are reviewed by AutoDuk staff. Your link activates after approval.'],
              ].map(([t, d]) => (
                <div key={t} className="border-t border-foreground/10 pt-3.5 first:border-t-0 first:pt-0">
                  <dt className="text-[12.5px] font-semibold uppercase tracking-[0.07em] text-muted-foreground">{t}</dt>
                  <dd className="mt-1 leading-relaxed text-foreground/80">{d}</dd>
                </div>
              ))}
            </dl>
            <button
              onClick={onApply}
              className="mt-7 block w-full rounded-[3px] bg-primary px-4 py-2.5 text-center text-[13.5px] font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-primary"
            >
              Apply — takes two minutes
            </button>
          </div>
        </Reveal>
      </div>
    </div>
  )
}
