/**
 * ══════════════════════════════════════════════════════════════════
 *  Instagram Clone — Mock Backend  (port 8080)
 *
 *  Matches all Spring Cloud Gateway API contracts:
 *    AuthMS         POST /auth/** + GET|PUT /users/**
 *    Post Service   /posts/** + /users/:id/likes etc.
 *    Follow Service /follows/** + /notifications/**
 *    Trending       /trending/**
 *    Search         /search/**
 *
 *  Start : npm run mock
 *  URL   : http://localhost:8080/api
 *
 *  Demo accounts (any password works):
 *    alex_rivera   alex@demo.com
 *    priya.sharma  priya@demo.com
 *    marcus_chen   marcus@demo.com
 *    sofia.patel   sofia@demo.com
 *    jakemorrison  jake@demo.com
 * ══════════════════════════════════════════════════════════════════
 */

const jsonServer = require('json-server');
const multer     = require('multer');
const path       = require('path');

const server = jsonServer.create();
const router = jsonServer.router(path.join(__dirname, 'db.json'));
const upload = multer({ storage: multer.memoryStorage() });
const PORT   = parseInt(process.env.PORT) || 8081;

// ── CORS ──────────────────────────────────────────────────────────────────────
server.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers',
    'Origin, X-Requested-With, Content-Type, Accept, Authorization, X-User-Id');
  res.setHeader('Access-Control-Allow-Methods',
    'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

server.use(jsonServer.bodyParser);

// ── DB ────────────────────────────────────────────────────────────────────────
const db = () => router.db.getState();

// ── Token helpers ─────────────────────────────────────────────────────────────
const makeAccessToken  = (id) => `mock_${Buffer.from(String(id)).toString('base64')}`;
const makeRefreshToken = (id) => `refresh_${id}_${Date.now()}`;

const userFromRequest = (req) => {
  // X-User-Id header is injected by the frontend axios interceptor on every request
  const xId = req.headers['x-user-id'];
  if (xId) return db().users.find(u => u.id === xId) || null;

  // Fall back to decoding the Bearer token
  const auth = (req.headers.authorization || '').replace('Bearer ', '').trim();
  if (auth.startsWith('mock_')) {
    try {
      const uid = Buffer.from(auth.replace('mock_', ''), 'base64').toString('utf8');
      return db().users.find(u => u.id === uid) || null;
    } catch { /* ignore bad token */ }
  }
  return null;
};

// ── Response helpers ──────────────────────────────────────────────────────────
// Auth endpoints → return DTOs directly (real backend behaviour)
// All other endpoints → return { data: T } (what the frontend pages expect)
const ok      = (res, data, status = 200) => res.status(status).json(data);
const okData  = (res, data, status = 200) => res.status(status).json({ data });
const fail    = (res, msg, status = 400) =>
  res.status(status).json({ message: msg, errMessage: msg, errCode: 'ERROR', timeStamp: new Date().toISOString() });

// ── DTO transforms ────────────────────────────────────────────────────────────

// Backend UserProfileDTO shape (returned directly from GET /users/:username)
const toProfileDTO = (u) => ({
  userId:         u.id,
  username:       u.username,
  fullName:       u.name,
  bio:            u.bio            || '',
  profilePicture: u.avatar         || null,
  followersCount: u.followersCount || 0,
  followingCount: u.followingCount || 0,
});

// Backend UserDTO shape (returned directly from PUT /users/profile)
const toUserDTO = (u) => ({
  userId:   u.id,
  username: u.username,
  fullName: u.name,
  email:    u.email,
  bio:      u.bio || '',
});

// Frontend UserProfile shape (for old /auth/users/:username compat route)
const toUserProfile = (u) => ({
  id:             u.id,
  name:           u.name,
  username:       u.username,
  avatar:         u.avatar   || `https://i.pravatar.cc/150?u=${u.username}`,
  bio:            u.bio      || '',
  website:        u.website  || '',
  followersCount: u.followersCount || 0,
  followingCount: u.followingCount || 0,
  postsCount:     u.postsCount     || 0,
  email:          u.email,
});

// Frontend SearchResult shape
const toSearchResult = (u) => ({
  id:             u.id,
  name:           u.name,
  username:       u.username,
  avatar:         u.avatar   || `https://i.pravatar.cc/150?u=${u.username}`,
  bio:            u.bio      || '',
  followersCount: u.followersCount || 0,
  followingCount: u.followingCount || 0,
  postsCount:     u.postsCount     || 0,
  website:        u.website  || '',
});

// Frontend PostItem shape
const toPostItem = (post, currentUserId) => {
  const author   = db().users.find(u => u.id === post.authorId) || {};
  const likes    = db().likes        || [];
  const saved    = db().savedPosts   || [];
  const comments = db().comments     || [];
  return {
    id:       post.id,
    author: {
      id:       author.id       || '',
      name:     author.name     || '',
      username: author.username || '',
      avatar:   author.avatar   || `https://i.pravatar.cc/150?u=${author.username}`,
    },
    image:     post.image    || '',
    videoUrl:  post.videoUrl,
    caption:   post.caption  || '',
    hashtags:  post.hashtags || [],
    likes:     post.likes    || 0,
    comments:  comments.filter(c => c.postId === post.id).length || post.comments || 0,
    createdAt: post.createdAt,
    isLiked:   currentUserId ? likes.some(l  => l.postId  === post.id && l.userId  === currentUserId) : false,
    isSaved:   currentUserId ? saved.some(s  => s.postId  === post.id && s.userId  === currentUserId) : false,
    privacy:   (post.privacy || 'public').toLowerCase(),
  };
};

// Frontend NotificationItem shape
const toNotificationItem = (n) => {
  const TYPE_MAP = { like: 'LIKE', follow: 'FOLLOW', comment: 'COMMENT', mention: 'LIKE' };
  const MSG_MAP  = {
    like:    'liked your post',
    follow:  'started following you',
    comment: 'commented on your post',
    mention: 'mentioned you in a post',
  };
  return {
    id:          n.id,
    userId:      n.targetUserId,
    senderId:    n.fromUserId,
    type:        TYPE_MAP[n.type] || n.type.toUpperCase(),
    referenceId: n.postId         || undefined,
    message:     MSG_MAP[n.type]  || n.type,
    read:        n.read           ?? false,
    createdAt:   n.createdAt,
  };
};

// Frontend Hashtag shape
const toHashtag = (h) => {
  const raw = String(h.count || h.postsCount || 0);
  const num = raw.toLowerCase().endsWith('k') ? parseInt(raw) * 1000 : parseInt(raw) || 0;
  return { id: h.id, title: h.title, count: raw, postsCount: num, popularity: num, description: h.description || '' };
};

// ══════════════════════════════════════════════════════════════════════════════
//  AUTH SERVICE  (/api/auth/**)
//  All responses returned directly (no { data } wrapper)
// ══════════════════════════════════════════════════════════════════════════════

server.post('/api/auth/login', (req, res) => {
  const { username } = req.body;
  if (!username) return fail(res, 'Username is required.', 400);
  const user = db().users.find(u => u.username === username || u.email === username);
  if (!user) return fail(res, 'No account found with that username or email.', 401);
  return ok(res, {
    accessToken:  makeAccessToken(user.id),
    refreshToken: makeRefreshToken(user.id),
    userId:       user.id,
    username:     user.username,
  });
});

server.post('/api/auth/register', (req, res) => {
  const { fullName, username, email, password } = req.body;
  if (!fullName || !username || !email || !password)
    return fail(res, 'fullName, username, email and password are required.', 400);
  if (db().users.find(u => u.username === username))
    return fail(res, 'Username is already taken.', 409);
  if (db().users.find(u => u.email === email))
    return fail(res, 'Email is already registered.', 409);

  const newUser = {
    id:             `u${Date.now()}`,
    name:           fullName,
    username,
    email,
    password:       'hashed',
    avatar:         `https://i.pravatar.cc/150?u=${encodeURIComponent(username)}`,
    bio:            '',
    website:        '',
    followersCount: 0,
    followingCount: 0,
    postsCount:     0,
  };
  router.db.get('users').push(newUser).write();
  return ok(res, 'Registration successful. Please log in.', 201);
});

server.post('/api/auth/refresh-token', (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken || !String(refreshToken).startsWith('refresh_'))
    return fail(res, 'Invalid refresh token.', 401);
  const userId = String(refreshToken).split('_')[1];
  const user   = db().users.find(u => u.id === userId);
  if (!user) return fail(res, 'Invalid refresh token.', 401);
  return ok(res, { accessToken: makeAccessToken(user.id), refreshToken: makeRefreshToken(user.id) });
});

server.get('/api/auth/check-username', (req, res) => {
  const { username } = req.query;
  if (!username) return ok(res, false);
  return ok(res, !db().users.some(u => u.username === username)); // true = available
});

server.post('/api/auth/forgot-password', (req, res) => {
  const email = req.query.email || req.body?.email;
  if (!email) return fail(res, 'Email is required.', 400);
  const user = db().users.find(u => u.email === email);
  if (!user) return fail(res, 'No account found with that email address.', 404);
  const token = `reset_${Buffer.from(String(email)).toString('base64')}_${Date.now()}`;
  router.db.get('resetTokens').push({ token, userId: user.id, createdAt: new Date().toISOString() }).write();
  console.log(`\n[Mock] Reset link → http://localhost:3000/reset-password?token=${token}\n`);
  return ok(res, 'Password reset link sent to your email.');
});

server.post('/api/auth/reset-password', (req, res) => {
  const { token, newPassword } = req.body;
  if (!token || !newPassword) return fail(res, 'Token and newPassword are required.', 400);
  const record = (db().resetTokens || []).find(r => r.token === token);
  if (!record) return fail(res, 'Invalid or expired reset token.', 400);
  router.db.get('users').find({ id: record.userId }).assign({ password: 'hashed' }).write();
  router.db.get('resetTokens').remove({ token }).write();
  return ok(res, 'Password reset successfully.');
});

server.post('/api/auth/profile-picture', upload.single('file'), (req, res) => {
  const userId = req.query.userId || req.headers['x-user-id'];
  if (!userId) return fail(res, 'userId is required.', 400);
  const user = db().users.find(u => u.id === userId);
  if (!user) return fail(res, 'User not found.', 404);
  // In the mock we can't store binary images; use a unique pravatar URL instead
  const newAvatar = `https://i.pravatar.cc/150?u=${userId}_${Date.now()}`;
  router.db.get('users').find({ id: userId }).assign({ avatar: newAvatar }).write();
  return ok(res, 'Profile picture updated.');
});

server.get('/api/auth/profile-picture/:userId', (req, res) => {
  const user = db().users.find(u => u.id === req.params.userId);
  if (!user || !user.avatar) return fail(res, 'No profile picture.', 404);
  return res.redirect(user.avatar);
});

// Compat route used by ProfilePage (old path) — returns wrapped { data: UserProfile }
server.get('/api/auth/users/:username', (req, res) => {
  const user = db().users.find(u => u.username === req.params.username);
  if (!user) return fail(res, 'User not found.', 404);
  return okData(res, toUserProfile(user));
});

// ══════════════════════════════════════════════════════════════════════════════
//  USER ENDPOINTS  (/api/users/**)
//  Specific paths BEFORE the /:param catch-all
// ══════════════════════════════════════════════════════════════════════════════

// GET /api/users/search?username= → UserDTO[] (direct)
server.get('/api/users/search', (req, res) => {
  const q = String(req.query.username || req.query.q || '').toLowerCase();
  const results = db().users
    .filter(u => u.username.toLowerCase().includes(q) || u.name.toLowerCase().includes(q))
    .map(toUserDTO);
  return ok(res, results);
});

// PUT /api/users/profile → UserDTO (direct)
server.put('/api/users/profile', (req, res) => {
  const me = userFromRequest(req);
  if (!me) return fail(res, 'Unauthorized', 401);
  const { fullName, email, bio } = req.body;
  const patch = {};
  if (fullName !== undefined) patch.name  = fullName;
  if (email    !== undefined) patch.email = email;
  if (bio      !== undefined) patch.bio   = bio;
  router.db.get('users').find({ id: me.id }).assign(patch).write();
  return ok(res, toUserDTO(db().users.find(u => u.id === me.id)));
});

// DELETE /api/users/posts/:postId  (X-User-Id injected)
// Must be defined before /:param to avoid conflict
server.delete('/api/users/posts/:postId', (req, res) => {
  const me = userFromRequest(req);
  if (!me) return fail(res, 'Unauthorized', 401);
  const post = db().posts.find(p => p.id === req.params.postId);
  if (!post) return fail(res, 'Post not found.', 404);
  if (post.authorId !== me.id) return fail(res, 'You can only delete your own posts.', 403);
  router.db.get('posts').remove({ id: req.params.postId }).write();
  router.db.get('likes').remove({ postId: req.params.postId }).write();
  router.db.get('users').find({ id: me.id })
    .update('postsCount', n => Math.max(0, (n || 1) - 1)).write();
  return okData(res, null);
});

// POST /api/users/:postId/likes
server.post('/api/users/:postId/likes', (req, res) => {
  const me = userFromRequest(req);
  if (!me) return fail(res, 'Unauthorized', 401);
  const pid = req.params.postId;
  if (!db().posts.find(p => p.id === pid)) return fail(res, 'Post not found.', 404);
  if (!db().likes.find(l => l.postId === pid && l.userId === me.id)) {
    router.db.get('likes').push({ id: `l${Date.now()}`, postId: pid, userId: me.id }).write();
    router.db.get('posts').find({ id: pid }).update('likes', n => (n || 0) + 1).write();
  }
  return okData(res, null);
});

// DELETE /api/users/:postId/likes
server.delete('/api/users/:postId/likes', (req, res) => {
  const me = userFromRequest(req);
  if (!me) return fail(res, 'Unauthorized', 401);
  const pid = req.params.postId;
  if (db().likes.find(l => l.postId === pid && l.userId === me.id)) {
    router.db.get('likes').remove({ postId: pid, userId: me.id }).write();
    router.db.get('posts').find({ id: pid }).update('likes', n => Math.max(0, (n || 1) - 1)).write();
  }
  return okData(res, null);
});

// POST /api/users/:postId/comment  { text }
server.post('/api/users/:postId/comment', (req, res) => {
  const me = userFromRequest(req);
  if (!me) return fail(res, 'Unauthorized', 401);
  const text = req.body?.text || req.body;
  if (!text || typeof text !== 'string') return fail(res, 'text is required.', 400);
  const comment = {
    id:        `c${Date.now()}`,
    postId:    req.params.postId,
    userId:    me.id,
    username:  me.username,
    text,
    createdAt: new Date().toISOString(),
  };
  router.db.get('comments').push(comment).write();
  return okData(res, comment, 201);
});

// GET /api/users/saved — current user's saved posts
server.get('/api/users/saved', (req, res) => {
  const me = userFromRequest(req);
  if (!me) return fail(res, 'Unauthorized', 401);
  const savedIds = (db().savedPosts || [])
    .filter(s => s.userId === me.id)
    .map(s => s.postId);
  const savedPosts = (db().posts || [])
    .filter(p => savedIds.includes(p.id))
    .map(p => toPostItem(p, me.id));
  return okData(res, savedPosts);
});

// POST /api/users/:postId/savepost
server.post('/api/users/:postId/savepost', (req, res) => {
  const me = userFromRequest(req);
  if (!me) return fail(res, 'Unauthorized', 401);
  const pid = req.params.postId;
  if (!db().savedPosts.find(s => s.postId === pid && s.userId === me.id))
    router.db.get('savedPosts').push({ id: `s${Date.now()}`, postId: pid, userId: me.id }).write();
  return okData(res, null);
});

// DELETE /api/users/:postId/savepost
server.delete('/api/users/:postId/savepost', (req, res) => {
  const me = userFromRequest(req);
  if (!me) return fail(res, 'Unauthorized', 401);
  router.db.get('savedPosts').remove({ postId: req.params.postId, userId: me.id }).write();
  return okData(res, null);
});

// POST /api/users/:postId/viewpost
server.post('/api/users/:postId/viewpost', (_req, res) => okData(res, null));

// GET /api/users/:param
//   param is a userId (like "u1")  → { data: PostItem[] }   (postApi.getUserPosts)
//   param is a username            → UserProfileDTO direct   (authApi.getUserProfileRequest)
server.get('/api/users/:param', (req, res) => {
  const { param } = req.params;
  const me = userFromRequest(req);

  const byId = db().users.find(u => u.id === param);
  if (byId) {
    const posts = [...db().posts]
      .filter(p => p.authorId === param)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map(p => toPostItem(p, me?.id));
    return okData(res, posts);
  }

  const byUsername = db().users.find(u => u.username === param);
  if (byUsername) return ok(res, toProfileDTO(byUsername));

  return fail(res, 'User not found.', 404);
});

// ══════════════════════════════════════════════════════════════════════════════
//  POST SERVICE  (/api/posts/**)
// ══════════════════════════════════════════════════════════════════════════════

server.get('/api/posts/feed', (req, res) => {
  const me   = userFromRequest(req);
  const feed = [...db().posts]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map(p => toPostItem(p, me?.id));
  return okData(res, feed);
});

// GET /api/posts/:postId/comment  (singular — backend contract)
server.get('/api/posts/:postId/comment', (req, res) => {
  const comments = (db().comments || [])
    .filter(c => c.postId === req.params.postId)
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  return ok(res, comments); // array returned directly per Swagger spec
});

server.get('/api/posts/:postId', (req, res) => {
  const post = db().posts.find(p => p.id === req.params.postId);
  if (!post) return fail(res, 'Post not found.', 404);
  return okData(res, toPostItem(post, userFromRequest(req)?.id));
});

// POST /api/posts  multipart: part "post" (JSON blob) + part "files" (File[])
server.post('/api/posts', upload.any(), (req, res) => {
  const me = userFromRequest(req);
  if (!me) return fail(res, 'Unauthorized', 401);

  let postData = {};
  if (req.files?.length) {
    const part = req.files.find(f => f.fieldname === 'post');
    if (part) {
      try { postData = JSON.parse(part.buffer.toString('utf8')); } catch { /* ignore */ }
    }
  }
  if (!postData.caption && req.body?.caption) postData = req.body;

  const newPost = {
    id:        `p${Date.now()}`,
    authorId:  me.id,
    image:     `https://picsum.photos/seed/${Date.now()}/800/800`,
    caption:   postData.caption  || '',
    hashtags:  postData.hashtags || [],
    tags:      postData.tags     || [],
    privacy:   postData.privacy  || 'PUBLIC',
    likes:     0,
    comments:  0,
    createdAt: new Date().toISOString(),
  };
  router.db.get('posts').push(newPost).write();
  router.db.get('users').find({ id: me.id }).update('postsCount', n => (n || 0) + 1).write();
  return okData(res, toPostItem(newPost, me.id), 201);
});

// ══════════════════════════════════════════════════════════════════════════════
//  FOLLOW SERVICE  (/api/follows/** + /api/notifications/**)
// ══════════════════════════════════════════════════════════════════════════════

// Specific sub-paths before /:id catch-alls
server.get('/api/follows/check', (req, res) => {
  const { followerId, followingId } = req.query;
  const isFollowing = db().follows.some(
    f => f.followerId === followerId && f.followingId === followingId
  );
  return okData(res, { isFollowing });
});

server.get('/api/follows/following/:userId', (req, res) =>
  okData(res, db().follows.filter(f => f.followerId  === req.params.userId).map(f => f.followingId))
);

server.get('/api/follows/followers/:userId', (req, res) =>
  okData(res, db().follows.filter(f => f.followingId === req.params.userId).map(f => f.followerId))
);

server.get('/api/follows/count/:userId', (req, res) =>
  okData(res, { count: db().follows.filter(f => f.followingId === req.params.userId).length })
);

server.post('/api/follows', (req, res) => {
  const { followerId, followingId } = req.body;
  if (!followerId || !followingId) return fail(res, 'followerId and followingId are required.', 400);
  if (followerId === followingId)  return fail(res, 'Cannot follow yourself.', 400);
  if (!db().users.find(u => u.id === followingId)) return fail(res, 'User not found.', 404);

  if (!db().follows.find(f => f.followerId === followerId && f.followingId === followingId)) {
    router.db.get('follows').push({ id: `f${Date.now()}`, followerId, followingId }).write();
    router.db.get('users').find({ id: followerId  }).update('followingCount', n => (n || 0) + 1).write();
    router.db.get('users').find({ id: followingId }).update('followersCount', n => (n || 0) + 1).write();
    router.db.get('notifications').push({
      id: `n${Date.now()}`, type: 'follow',
      fromUserId: followerId, postId: null, targetUserId: followingId,
      read: false, createdAt: new Date().toISOString(),
    }).write();
  }
  return okData(res, null);
});

server.delete('/api/follows', (req, res) => {
  const { followerId, followingId } = req.body;
  if (!followerId || !followingId) return fail(res, 'followerId and followingId are required.', 400);
  const had = db().follows.find(f => f.followerId === followerId && f.followingId === followingId);
  if (had) {
    router.db.get('follows').remove({ followerId, followingId }).write();
    router.db.get('users').find({ id: followerId  }).update('followingCount', n => Math.max(0, (n || 1) - 1)).write();
    router.db.get('users').find({ id: followingId }).update('followersCount', n => Math.max(0, (n || 1) - 1)).write();
  }
  return okData(res, null);
});

// GET /api/notifications/:userId
server.get('/api/notifications/:userId', (req, res) => {
  const notes = (db().notifications || [])
    .filter(n => n.targetUserId === req.params.userId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map(toNotificationItem);
  return okData(res, notes);
});

// PUT /api/notifications/read/:id  — must come before delete /:id
server.put('/api/notifications/read/:id', (req, res) => {
  router.db.get('notifications').find({ id: req.params.id }).assign({ read: true }).write();
  return okData(res, null);
});

server.delete('/api/notifications/:id', (req, res) => {
  router.db.get('notifications').remove({ id: req.params.id }).write();
  return okData(res, null);
});

// ══════════════════════════════════════════════════════════════════════════════
//  TRENDING SERVICE  (/api/trending/**)
// ══════════════════════════════════════════════════════════════════════════════

server.get('/api/trending/posts', (req, res) => {
  const limit  = parseInt(req.query.limit)  || 20;
  const sortBy = String(req.query.sortBy    || 'TRENDING_SCORE').toUpperCase();
  const me     = userFromRequest(req);

  const sorted = [...db().posts].sort((a, b) => {
    switch (sortBy) {
      case 'LIKES':    return (b.likes    || 0) - (a.likes    || 0);
      case 'COMMENTS': return (b.comments || 0) - (a.comments || 0);
      case 'RECENCY':  return new Date(b.createdAt) - new Date(a.createdAt);
      default:         return ((b.likes || 0) * 2 + (b.comments || 0)) -
                              ((a.likes || 0) * 2 + (a.comments || 0));
    }
  }).slice(0, limit).map(p => toPostItem(p, me?.id));

  return okData(res, sorted);
});

server.get('/api/trending/hashtags', (req, res) => {
  const limit  = parseInt(req.query.limit) || 20;
  const sorted = [...(db().hashtags || [])].sort((a, b) => {
    const toNum = (v) => {
      const s = String(v || 0).toLowerCase();
      return s.endsWith('k') ? parseInt(s) * 1000 : parseInt(s) || 0;
    };
    return toNum(b.count) - toNum(a.count);
  }).slice(0, limit).map(toHashtag);
  return okData(res, sorted);
});

// ══════════════════════════════════════════════════════════════════════════════
//  SEARCH SERVICE  (/api/search/**)
// ══════════════════════════════════════════════════════════════════════════════

server.get('/api/search/history/:userId', (req, res) =>
  okData(res, (db().searchHistory || []).filter(h => h.userId === req.params.userId).map(h => h.query))
);

server.delete('/api/search/history/:userId', (req, res) => {
  router.db.get('searchHistory').remove({ userId: req.params.userId }).write();
  return okData(res, null);
});

server.get('/api/search/users', (req, res) => {
  const q = String(req.query.q || req.query.username || '').toLowerCase();
  return okData(res, db().users
    .filter(u => u.username.toLowerCase().includes(q) || u.name.toLowerCase().includes(q))
    .map(toSearchResult));
});

server.get('/api/search/hashtags', (req, res) => {
  const q = String(req.query.q || '').toLowerCase();
  return okData(res, (db().hashtags || []).filter(h => h.title.toLowerCase().includes(q)).map(toHashtag));
});

server.post('/api/search/history', (req, res) => {
  const { userId, query } = req.body;
  if (userId && query)
    router.db.get('searchHistory').push({ id: `sh${Date.now()}`, userId, query, createdAt: new Date().toISOString() }).write();
  return okData(res, null);
});

server.get('/api/search', (req, res) => {
  const q = String(req.query.q || '').toLowerCase();
  return okData(res, {
    users:    db().users.filter(u => u.username.toLowerCase().includes(q) || u.name.toLowerCase().includes(q)).map(toSearchResult),
    hashtags: (db().hashtags || []).filter(h => h.title.toLowerCase().includes(q)).map(toHashtag),
  });
});

// ── Analytics (stub) ──────────────────────────────────────────────────────────
server.get('/api/analytics/posts',    (req, res) => okData(res, []));
server.get('/api/analytics/hashtags', (req, res) => okData(res, []));

// ── Catch-all ─────────────────────────────────────────────────────────────────
server.use('/api', (req, res, next) => {
  console.warn(`[Mock] Unhandled: ${req.method} ${req.path}`);
  next();
});
server.use('/api', router);

// ── Start ─────────────────────────────────────────────────────────────────────
server.listen(PORT, () => {
  console.log('\n');
  console.log('  ╔══════════════════════════════════════════════════╗');
  console.log('  ║   Instagram Clone — Mock Backend                 ║');
  console.log(`  ║   http://localhost:${PORT}/api                       ║`);
  console.log('  ╠══════════════════════════════════════════════════╣');
  console.log('  ║   Demo accounts (any password):                  ║');
  console.log('  ║   alex_rivera   | alex@demo.com                  ║');
  console.log('  ║   priya.sharma  | priya@demo.com                 ║');
  console.log('  ║   marcus_chen   | marcus@demo.com                ║');
  console.log('  ║   sofia.patel   | sofia@demo.com                 ║');
  console.log('  ║   jakemorrison  | jake@demo.com                  ║');
  console.log('  ╠══════════════════════════════════════════════════╣');
  console.log('  ║   Forgot-password tokens are printed here        ║');
  console.log('  ╚══════════════════════════════════════════════════╝\n');
});
