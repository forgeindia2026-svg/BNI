export type VerificationStatus = 'PENDING_VERIFICATION' | 'APPROVED' | 'REJECTED';

export interface BusinessConversion {
  id: string;
  referralId: string;
  referralNumber: string;
  requirement: string;
  chapterId: string;
  chapterName: string;
  referringMemberName: string;
  recipientMemberName: string;
  recipientBusinessName: string;
  closedBusinessValue: number;
  collectedAmount?: number;
  conversionDate: string;
  customerReference?: string;
  notes?: string;
  verificationStatus: VerificationStatus;
  verifiedBy?: string;
  verifiedAt?: string;
  rejectionReason?: string;
  createdAt: string;
}

export interface MemberVolume {
  memberId: string;
  fullName: string;
  businessName: string;
  categoryName: string;
  chapterName: string;
  profilePhotoUrl?: string;
  referralsReceived: number;
  referralsGiven: number;
  approvedDeals: number;
  closedBusinessValue: number;
  collectedAmount: number;
}

export interface DashboardSummary {
  totalRegions: number;
  totalChapters: number;
  totalActiveMembers: number;
  referralsGiven: number;
  referralsReceived: number;
  totalReferrals: number;
  openReferrals: number;
  convertedReferrals: number;
  notConvertedReferrals: number;
  pendingVerifications: number;
  verifiedConversionsCount: number;
  totalEstimatedValue: number;
  totalQuotedValue: number;
  verifiedClosedBusinessValue: number;
  totalCollectedAmount: number;
  conversionRatePercent: number;
  statusBreakdown: { status: string; count: number }[];
  monthlyTrend: { month: string; referralsCount: number; verifiedValue: number }[];
  memberVolumes: MemberVolume[];
}
