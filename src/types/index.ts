export type Role = 'admin' | 'agent'

export type LeadStatus = 'new' | 'contacted' | 'qualified' | 'converted' | 'lost'
export type ClaimStatus =
  | 'submitted'
  | 'under_review'
  | 'info_requested'
  | 'approved'
  | 'denied'
  | 'paid'
export type CustomerStatus = 'active' | 'past_due' | 'cancelled'
export type TicketStatus = 'open' | 'in_progress' | 'resolved'

export interface Plan {
  id: number
  name: string
  monthlyPrice: number
  deductibleCoverage: number
}

export interface StaffUser {
  id: string
  name: string
  email: string
  role: Role
}

export interface Note {
  id: string
  author: string
  body: string
  at: string
}

export interface Lead {
  id: string
  name: string
  email: string
  phone?: string
  source: 'website' | 'calculator' | 'referral' | 'ad'
  status: LeadStatus
  assignedTo?: string
  currentDeductible?: number
  annualPremium?: number
  newDeductible?: number
  state?: string
  notes: Note[]
  createdAt: string
}

export interface Vehicle {
  id: string
  year: number
  make: string
  model: string
  primary: boolean
}

export interface Customer {
  id: string
  name: string
  email: string
  phone?: string
  planId: number
  status: CustomerStatus
  memberSince: string
  vehicles: Vehicle[]
}

export interface ClaimDoc {
  id: string
  name: string
  type: 'damage_photo' | 'police_report' | 'insurance_doc'
  sizeLabel: string
}

export interface Activity {
  id: string
  actor: string
  action: string
  at: string
}

export interface Claim {
  id: string
  claimNumber: string
  customerId: string
  vehicleLabel: string
  incidentDate: string
  description: string
  city: string
  state: string
  status: ClaimStatus
  deductibleAmount: number
  approvedAmount?: number
  denialReason?: string
  assignedTo?: string
  submittedAt: string
  resolvedAt?: string
  docs: ClaimDoc[]
  timeline: Activity[]
}

export interface Ticket {
  id: string
  customerId?: string
  name: string
  email: string
  message: string
  status: TicketStatus
  assignedTo?: string
  createdAt: string
}

export const LEAD_STAGES: { id: LeadStatus; label: string }[] = [
  { id: 'new', label: 'New' },
  { id: 'contacted', label: 'Contacted' },
  { id: 'qualified', label: 'Qualified' },
  { id: 'converted', label: 'Converted' },
  { id: 'lost', label: 'Lost' },
]

export const CLAIM_STAGES: { id: ClaimStatus; label: string }[] = [
  { id: 'submitted', label: 'Submitted' },
  { id: 'under_review', label: 'Under Review' },
  { id: 'info_requested', label: 'Info Requested' },
  { id: 'approved', label: 'Approved' },
  { id: 'paid', label: 'Paid' },
  { id: 'denied', label: 'Denied' },
]

export interface Eligibility {
  eligible: boolean
  tenureOk: boolean
  tenureMonths: number
  yearlyLimitOk: boolean
  reasons: string[]
}

// ---------- Affiliate program ----------

export type AffiliateStatus = 'pending' | 'active' | 'suspended'
export type ReferralStatus = 'clicked' | 'signed_up' | 'converted' | 'churned'
export type PayoutStatus = 'pending' | 'processing' | 'paid'
export type PayoutMethod = 'paypal' | 'ach'

export interface Affiliate {
  id: string
  name: string
  email: string
  /** Partner type: agent, creator, shop, etc. */
  channel: 'insurance_agent' | 'content_creator' | 'repair_shop' | 'dealership' | 'other'
  company?: string
  /** Public referral code, e.g. DUK-TORQUE-24 */
  code: string
  status: AffiliateStatus
  /** Fraction of the referred customer's monthly plan paid as commission */
  commissionRate: number
  /** Months a converted referral keeps earning commission */
  commissionMonths: number
  payoutEmail: string
  payoutMethod: PayoutMethod
  joinedAt: string
}

export interface Referral {
  id: string
  affiliateId: string
  /** Display label for the referred visitor (may be anonymous until signup) */
  label: string
  status: ReferralStatus
  /** Plan id once converted */
  planId?: number
  /** Months of commission already earned (0–12) */
  monthsPaid: number
  /** Commission dollars earned to date on this referral */
  earned: number
  createdAt: string
  convertedAt?: string
}

export interface Payout {
  id: string
  affiliateId: string
  amount: number
  /** e.g. "Nov 2026" */
  period: string
  status: PayoutStatus
  method: PayoutMethod
  requestedAt: string
  paidAt?: string
}
