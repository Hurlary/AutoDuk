import type { ReactNode } from 'react'
import { Handshake, LogOut } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useStore } from '@/lib/store'
import { StatusChip } from '@/components/bits'
import { supabaseEnabled } from '@/lib/supabase'
import { toast } from 'sonner'

export type AffiliateView = 'dashboard' | 'referrals' | 'payouts' | 'resources'

const NAV: { id: AffiliateView; label: string }[] = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'referrals', label: 'Referrals' },
  { id: 'payouts', label: 'Payouts' },
  { id: 'resources', label: 'Resources' },
]

export function AffiliateShell({ view, onNavigate, children, onSignedOut }: {
  view: AffiliateView
  onNavigate: (v: AffiliateView) => void
  children: ReactNode
  onSignedOut?: () => void
}) {
  const { affiliate, affiliateSignOut } = useStore()

  return (
    <div className="min-h-dvh bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center bg-primary">
              <Handshake className="h-4.5 w-4.5 text-[#faf6ef]" strokeWidth={2.2} />
            </span>
            <div className="leading-tight">
              <div className="text-[15px] font-semibold tracking-tight">AutoDuk</div>
              <div className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">Affiliate portal</div>
            </div>
            {affiliate && <StatusChip status={affiliate.status} className="ml-2" />}
          </div>

          <nav className="order-3 -mx-1 flex w-full items-center gap-1 overflow-x-auto pt-1 sm:order-none sm:ml-4 sm:w-auto sm:flex-1 sm:pt-0">
            {NAV.map((item) => (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                aria-current={view === item.id ? 'page' : undefined}
                className={cn(
                  'whitespace-nowrap rounded-[3px] px-3 py-2 text-sm font-medium transition-colors duration-150',
                  'focus-visible:outline-2 focus-visible:outline-primary',
                  view === item.id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
                )}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2.5 sm:ml-0">
            <span className="hidden max-w-[140px] truncate text-sm text-muted-foreground md:block">{affiliate?.name}</span>
            <button
              onClick={() => { void affiliateSignOut().then(() => onSignedOut?.()).catch((error: unknown) => toast.error(error instanceof Error ? error.message : 'Could not sign out')) }}
              title="Sign out"
              className="rounded-[3px] p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-7">
        <p role="note" className="mb-5 border border-[#ffbc95] bg-[#ffbc95]/15 px-4 py-3 text-sm text-[#7a4a20]">
          {supabaseEnabled
            ? 'Real account: profile and payout requests are saved securely. Referral sales and commissions are manually verified; no payment processor is connected.'
            : 'Demo preview: data resets on refresh. Applications, referrals, and payouts are not real; no money is earned or sent.'}
        </p>
        {children}
      </main>
    </div>
  )
}
