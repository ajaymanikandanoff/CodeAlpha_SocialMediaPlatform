export function serializeUser(user, viewerId) {
  if (!user) return null;
  const plain = typeof user.toObject === 'function' ? user.toObject() : { ...user };
  return {
    id: plain._id.toString(),
    username: plain.username,
    fullName: plain.fullName,
    email: plain.email,
    bio: plain.bio || '',
    location: plain.location || '',
    website: plain.website || '',
    avatar: plain.avatar || '',
    cover: plain.cover || '',
    avatarUrl: plain.avatar ? `/uploads/${plain.avatar}` : '',
    coverUrl: plain.cover ? `/uploads/${plain.cover}` : '',
    isPrivate: Boolean(plain.isPrivate),
    isSelf: Boolean(viewerId && plain._id.toString() === viewerId.toString()),
    followersCount: plain.followersCount || 0,
    followingCount: plain.followingCount || 0,
    postsCount: plain.postsCount || 0,
    createdAt: plain.createdAt,
  };
}

export function serializePost(post, { viewerId, likedIds = new Set(), bookmarkedIds = new Set() } = {}) {
  const plain = typeof post.toObject === 'function' ? post.toObject() : { ...post };
  const author = plain.author && typeof plain.author === 'object'
    ? serializeUser(plain.author, viewerId)
    : null;
  return {
    id: plain._id.toString(),
    caption: plain.caption || '',
    images: (plain.images || []).map((name) => `/uploads/${name}`),
    hashtags: plain.hashtags || [],
    author,
    likesCount: plain.likesCount || 0,
    commentsCount: plain.commentsCount || 0,
    bookmarksCount: plain.bookmarksCount || 0,
    likedByMe: likedIds.has(plain._id.toString()),
    bookmarkedByMe: bookmarkedIds.has(plain._id.toString()),
    isMine: Boolean(viewerId && author?.id === viewerId.toString()),
    createdAt: plain.createdAt,
    updatedAt: plain.updatedAt,
  };
}

export function serializeNotification(notification) {
  const plain = typeof notification.toObject === 'function' ? notification.toObject() : notification;
  return {
    id: plain._id.toString(),
    type: plain.type,
    read: plain.read,
    actor: plain.actor && typeof plain.actor === 'object' ? serializeUser(plain.actor) : null,
    post: plain.post && typeof plain.post === 'object' ? plain.post._id.toString() : plain.post,
    createdAt: plain.createdAt,
  };
}

export function extractHashtags(text = '') {
  const matches = text.match(/#[\p{L}\p{N}_]+/gu) || [];
  return [...new Set(matches.map((tag) => tag.slice(1).toLowerCase()))].slice(0, 30);
}
