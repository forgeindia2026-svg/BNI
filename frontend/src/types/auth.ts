export type RoleName =
  | 'SUPER_ADMIN'
  | 'REGION_ADMIN'
  | 'CHAPTER_ADMIN'
  | 'BUSINESS_MEMBER';

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  mobile?: string;
  status: string;
  roles: RoleName[];
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresInMs: number;
  user: UserProfile;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  timestamp: string;
}
