import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { useStore } from '@/lib/store'
import { COMMISSION_MONTHS, COMMISSION_RATE, PAYOUT_THRESHOLD, REF_BASE_URL } from '@/lib/demo-data'
import { InfoBlock } from '@/components/bits'
import { cn } from '@/lib/utils'
import { supabaseEnabled } from '@/lib/supabase'

function CopyBlock({ title, body, hint }: { title: string; body: string; hint?: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <div className="border border-border bg-background p-4">
      <div className="mb-2 flex items-center justify-between gap-3">
        <p className="text-[13px] font-semibold">{title}</p>
        <button
          onClick={async () => {
            try { await navigator.clipboard.writeText(body) } catch { /* ignore */ }
            setCopied(true)
            setTimeout(() => setCopied(false), 1600)
          }}
          className={cn(
            'flex min-h-[36px] items-center gap-1.5 rounded-[3px] border border-border px-2.5 text-[12.5px] font-medium transition-colors',
            'hover:border-foreground/40 focus-visible:outline-2 focus-visible:outline-primary',
          )}
        >
          {copied ? <Check className="h-3.5 w-3.5 text-[#2f7d4f]" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <p className="whitespace-pre-line text-[13.5px] leading-relaxed text-foreground/80">{body}</p>
      {hint && <p className="mt-2 text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}

export function AffiliateResources() {
  const { affiliate } = useStore()
  if (!affiliate) return null

  const link = `${REF_BASE_URL}?ref=${affiliate.code}`
  const ratePct = Math.round(COMMISSION_RATE * 100)

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[24px] font-semibold tracking-tight">Resources</h1>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Ready-made copy with your link baked in — paste it where your audience already is.
        </p>
      </div>

      {/* Link */}
      <section className="border border-border bg-card p-5">
        <h2 className="mb-3 text-[15px] font-semibold">Your link</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <InfoBlock label="Referral URL">
            <span className="tnum break-all text-[13px]">{link}</span>
          </InfoBlock>
          <InfoBlock label="Partner code">
            <span className="tnum text-[15px] font-semibold">{affiliate.code}</span>
          </InfoBlock>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          Print the URL behind a QR code for counters and invoices, or drop it straight into emails,
          video descriptions, and social bios. {supabaseEnabled
            ? 'Ask customers to share your partner code. Staff verifies referrals and records commissions; link clicks are not tracked automatically.'
            : 'Demo mode does not record real clicks or referrals.'}
        </p>
      </section>

      {/* Copy snippets */}
      <section className="border border-border bg-card p-5">
        <h2 className="mb-3 text-[15px] font-semibold">Copy you can paste</h2>
        <div className="space-y-3">
          <CopyBlock
            title="Email signature"
            body={`Raised your deductible to cut your premium? AutoDuk covers the gap from $5/mo: ${link}`}
          />
          <CopyBlock
            title="Social / newsletter blurb"
            body={`The math on raising your car insurance deductible finally works: bump it to $1,000, pocket the ~10% premium cut, and let AutoDuk cover the deductible for a few dollars a month. I use it myself — here's the link: ${link}`}
            hint="Per FTC rules, disclose the partnership when you post (e.g. #ad or “affiliate link”)."
          />
          <CopyBlock
            title="Counter card / invoice footer"
            body={`Surprise repair bill? Ask us about AutoDuk — deductible coverage from $5/month.\n${link}`}
          />
        </div>
      </section>

      {/* Terms recap */}
      <section className="border border-border bg-card p-5">
        <h2 className="mb-3 text-[15px] font-semibold">Program terms</h2>
        <ul className="space-y-2 text-[13.5px] leading-relaxed text-foreground/80">
          {[
            `${ratePct}% of the referred customer's monthly plan, paid for their first ${COMMISSION_MONTHS} months.`,
            `Request a payout after your verified balance passes $${PAYOUT_THRESHOLD}; payment is manually reviewed and sent via PayPal or ACH.`,
            'Attribution: customers share your partner code; staff manually verifies qualifying sales.',
            'If a referral cancels, commission stops that month. Months already paid are never clawed back.',
            'No self-referrals, no paid ads on the AutoDuk brand name, no cookie-stuffing. Violations suspend the account.',
          ].map((t) => (
            <li key={t} className="flex gap-3">
              <span className="mt-[8px] h-1.5 w-1.5 shrink-0 bg-primary" aria-hidden />
              <span>{t}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 border-t border-border pt-3 text-[13px] text-muted-foreground">
          Questions? <a href="mailto:partners@autoduk.com" className="font-medium text-primary underline-offset-4 hover:underline">partners@autoduk.com</a>
        </p>
      </section>
    </div>
  )
}
