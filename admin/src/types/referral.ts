export type ReferralStatus =
  | 'NEW'
  | 'RECEIVED'
  | 'CONTACTED'
  | 'MEETING_SCHEDULED'
  | 'QUOTATION_SENT'
  | 'NEGOTIATION'
  | 'CONVERTED'
  | 'NOT_CONVERTED'
  | 'CANCELLED';

export interface Referral {
  id: string;
  referralNumber: string;
  chapterId: string;
  chapterName: string;
  referringMemberId: string;
  referringMemberName: string;
  recipientMemberId: string;
  recipientMemberName: string;
  recipientBusinessName: string;
  recipientCategoryName: string;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  requirement: string;
  description?: string;
  estimatedValue?: number;
  quotedValue?: number;
  preferredContactTime?: string;
  notes?: string;
  status: ReferralStatus;
  customerConsentGiven: boolean;
  customerSubmittedAt?: string;
  publicReferralToken?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StatusHistoryItem {
  id: string;
  oldStatus?: ReferralStatus;
  newStatus: ReferralStatus;
  comment?: string;
  updatedBy?: string;
  createdAt: string;
}

export interface FollowupItem {
  id: string;
  dueAt: string;
  note: string;
  completedAt?: string;
  createdAt: string;
}

export interface ReferralDetail {
  referral: Referral;
  canManage?: boolean;
  statusHistory: StatusHistoryItem[];
  followups: FollowupItem[];
}

export interface PublicReferralProfile {
  referralNumber: string;
  recipientName: string;
  businessName: string;
  categoryName: string;
  chapterName: string;
  businessDescription?: string;
  serviceArea?: string;
  website?: string;
  requirement: string;
  alreadySubmitted: boolean;
}
