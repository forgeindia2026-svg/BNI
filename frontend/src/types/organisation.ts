export type RegionStatus = 'ACTIVE' | 'SUSPENDED' | 'ARCHIVED';
export type ChapterStatus = 'ACTIVE' | 'SUSPENDED' | 'ARCHIVED';
export type CategoryStatus = 'ACTIVE' | 'INACTIVE';
export type MemberStatus = 'ACTIVE' | 'SUSPENDED' | 'PENDING' | 'INACTIVE';

export interface Region {
  id: string;
  name: string;
  code: string;
  description?: string;
  status: RegionStatus;
  createdAt: string;
}

export interface Chapter {
  id: string;
  regionId: string;
  regionName: string;
  name: string;
  code: string;
  location?: string;
  description?: string;
  capacity: number;
  categoryExclusivityEnabled: boolean;
  status: ChapterStatus;
  createdAt: string;
}

export interface BusinessCategory {
  id: string;
  name: string;
  description?: string;
  status: CategoryStatus;
}

export interface Member {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  mobile?: string;
  regionId: string;
  regionName: string;
  chapterId: string;
  chapterName: string;
  categoryId: string;
  categoryName: string;
  membershipCode: string;
  businessName: string;
  businessDescription?: string;
  website?: string;
  address?: string;
  serviceArea?: string;
  profilePhotoUrl?: string;
  status: MemberStatus;
  joinedAt: string;
}
