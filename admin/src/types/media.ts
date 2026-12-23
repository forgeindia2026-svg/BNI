export interface MediaAuthor {
  userId: string;
  fullName: string;
  businessName: string;
  categoryName: string;
  profilePhotoUrl?: string;
}

export interface MediaComment {
  id: string;
  userId: string;
  authorName: string;
  authorPhotoUrl?: string;
  content: string;
  createdAt: string;
}

export interface MediaPost {
  id: string;
  postType: 'POST' | 'REEL';
  mediaUrl: string;
  mediaMimeType?: string;
  caption?: string;
  author: MediaAuthor;
  likesCount: number;
  commentsCount: number;
  likedByMe: boolean;
  savedByMe: boolean;
  comments: MediaComment[];
  createdAt: string;
}

export interface MediaStory {
  id: string;
  mediaUrl: string;
  mediaMimeType?: string;
  caption?: string;
  author: MediaAuthor;
  expiresAt: string;
  createdAt: string;
}

export interface ChatPartner {
  userId: string;
  fullName: string;
  businessName: string;
  categoryName: string;
  profilePhotoUrl?: string;
  unreadCount: number;
}

export interface DirectMessage {
  id: string;
  senderUserId: string;
  recipientUserId: string;
  content: string;
  readAt?: string;
  createdAt: string;
}
