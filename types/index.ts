export interface Venue {
  id: string;
  name: string;
  location: string;
  image: string;
  views: string;
  capacity: string;
  likes: string;
  rating: number;
}

export interface Banner {
  id: string;
  image: string;
  title: string;
  description: string;
  link: string;
  type: 'hero' | 'sponsor';
}

// ─── Database document shapes ────────────────────────────────────────────────

export interface ReviewDoc {
  _id: string;
  venueId: string;
  eventName: string;
  section: string;
  row: string;
  seat: string;
  rating: number;
  reviewText: string;
  mediaUrls: string[];
  likes: number;
  comments: number;
  username: string;
  userId: string | null;
  likedBy: string[];
  bookmarkedBy: string[];
  createdAt: string;
  updatedAt: string;
  // Optional, added by profile/search queries
  venueSlug?: string | null;
}

export interface CommentDoc {
  _id: string;
  reviewId: string;
  parentId: string | null;
  username: string;
  userId: string | null;
  text: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProfileDoc {
  userId: string;
  username: string;
  usernameLower: string;
  createdAt?: string;
  updatedAt?: string;
}

// ─── Auth ────────────────────────────────────────────────────────────────────

export interface SessionUser {
  id: string;
  email?: string;
  user_metadata?: {
    full_name?: string;
    name?: string;
    avatar_url?: string;
  };
}