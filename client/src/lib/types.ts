export interface User {
  id: string;
  username: string;
  fullName: string;
  email?: string;
  bio: string;
  location: string;
  website: string;
  avatar: string;
  cover: string;
  avatarUrl: string;
  coverUrl: string;
  isPrivate: boolean;
  isSelf?: boolean;
  followersCount: number;
  followingCount: number;
  postsCount: number;
  createdAt?: string;
  isFollowing?: boolean;
}

export interface Post {
  id: string;
  caption: string;
  images: string[];
  hashtags: string[];
  author: User | null;
  likesCount: number;
  commentsCount: number;
  bookmarksCount: number;
  likedByMe: boolean;
  bookmarkedByMe: boolean;
  isMine: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  id: string;
  body: string;
  parent: string | null;
  post: string;
  likesCount: number;
  author: User;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationItem {
  id: string;
  type: 'follow' | 'like' | 'comment' | 'reply' | 'mention';
  read: boolean;
  actor: User | null;
  post: string | null;
  createdAt: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
}

export interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: { message: string; details?: { field: string; message: string }[] };
}

export interface PostPage {
  posts: Post[];
  pagination: Pagination;
}
