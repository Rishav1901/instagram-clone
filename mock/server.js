/**
 * ══════════════════════════════════════════════════════════════════
 *  Instagram Clone — Dummy Backend Server
 *  Powered by json-server + Express custom routes
 *
 *  Start : npm run mock
 *  URL   : http://localhost:3001/api
 *  DB    : mock/db.json  (auto-persists all changes)
 *
 *  Demo accounts (any password works):
 *    alex_rivera   alex@demo.com
 *    priya.sharma  priya@demo.com
 *    marcus_chen   marcus@demo.com
 *    sofia.patel   sofia@demo.com
 *    jakemorrison  jake@demo.com
 * ══════════════════════════════════════════════════════════════════
 *
 *  API CONTRACT — what your Spring Boot service must implement:
 *
 *  AUTH SERVICE
 *    POST   /api/auth/login            { username, password }     → { token, user }
 *    POST   /api/auth/register         { name,email,username,pw } → { token, user }
 *    GET    /api/auth/profile          Bearer token               → user
 *    PUT    /api/auth/profile          partial user fields        → updated user
 *    PUT    /api/auth/password         { currentPassword, newPassword } → null
 *    GET    /api/auth/users/:username  —                          → user
 *    POST   /api/auth/forgot-password  { email }                  → null
 *    POST   /api/auth/reset-password   { token, newPassword }     → null
 *
 *  POST SERVICE
 *    GET    /api/posts/feed            Bearer token               → Post[]
 *    GET    /api/posts/trending        —                          → Post[]
 *    GET    /api/posts/:id             —                          → Post
 *    POST   /api/posts                 { image,caption,hashtags,privacy } → Post
 *    DELETE /api/posts/:id             Bearer token               → null
 *    PUT    /api/posts/:id/like        Bearer token               → null
 *    DELETE /api/posts/:id/like        Bearer token               → null
 *    GET    /api/users/:username/posts —                          → Post[]
 *
 *  FOLLOW SERVICE
 *    POST   /api/follow/:id            Bearer token               → null
 *    DELETE /api/follow/:id            Bearer token               → null
 *    GET    /api/follow/following      Bearer token               → User[]
 *    GET    /api/follow/followers      Bearer token               → User[]
 *
 *  SEARCH SERVICE
 *    GET    /api/search/users?q=       —                          → User[]
 *    GET    /api/search/hashtags?q=    —                          → Hashtag[]
 *    GET    /api/search?q=             —                          → { users, hashtags }
 *
 *  TRENDING SERVICE
 *    GET    /api/users/top             —                          → User[]
 *
 *  NOTIFICATION SERVICE
 *    GET    /api/notifications         Bearer token               → Notification[]
 *    PUT    /api/notifications/read    Bearer token               → null
 *
 *  All responses use the Spring Boot envelope:
 *    { "message": "...", "data": <payload> }
 */

const jsonServer = require('json-server');
const path       = require('path');

const server   = jsonServer.create();
const router   = jsonServer.router(path.join(__dirname, 'db.json'));
const PORT     = 8081;

// ── Response helpers ──────────────────────────────────────────────────────────

const ok      = (res, data, message = 'success') =>
  res.status(200).json({ message, data });

const created = (res, data, message = 'created') =>
  res.status(201).json({ message, data });

const fail    = (res, message = 'error', status = 400) =>
  res.status(status).json({ message, data: null });

// ── DB helpers ────────────────────────────────────────────────────────────────

const db = () => router.db.getState();

const withAuthor = (post, currentUserId) => {
  const author = db().users.find(u => u.id === post.authorId) || {};
  const liked  = currentUserId
    ? db().likes.some(l => l.postId === post.id && l.userId === currentUserId)
    : false;
  return {
    ...post,
    isLiked: liked,
    author: {
      id:       author.id,
      name:     author.name,
      username: author.username,
      avatar:   author.avatar,
    },
  };
};

const withAuthors = (posts, currentUserId) =>
  posts.map(p => withAuthor(p, currentUserId));

const userFromToken = (req) => {
  const auth  = req.headers['authorization'] || '';
  const token = auth.replace('Bearer ', '').trim();
  if (!token.startsWith('mock_')) return null;
  try {
    const userId = Buffer.from(token.replace('mock_', ''), 'base64').toString('utf8');
    return db().users.find(u => u.id === userId) || null;
  } catch {
    return null;
  }
};

const safeUser = (user) => {
  const { password, ...rest } = user;
  return rest;
};

const makeToken = (userId) =>
  `mock_${Buffer.from(userId).toString('base64')}`;

// ── Middleware ────────────────────────────────────────────────────────────────

// CORS — allow any localhost origin so port 3000/3001 both work
server.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers',
    'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  res.header('Access-Control-Allow-Methods',
    'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

server.use(jsonServer.bodyParser);

// ── AUTH ──────────────────────────────────────────────────────────────────────

server.post('/api/auth/login', (req, res) => {
  const { username } = req.body;
  if (!username) return fail(res, 'Username is required.');

  const user = db().users.find(
    u => u.username === username || u.email === username
  );
  if (!user) return fail(res, 'No account found with that username.', 401);

  // Accept any password in demo mode (frontend sends bcrypt hash)
  return ok(res, { token: makeToken(user.id), user: safeUser(user) }, 'Welcome back!');
});

server.post('/api/auth/register', (req, res) => {
  const { name, email, username } = req.body;
  if (!name || !email || !username)
    return fail(res, 'Name, email and username are required.');

  if (db().users.find(u => u.username === username))
    return fail(res, 'Username is already taken.', 409);
  if (db().users.find(u => u.email === email))
    return fail(res, 'Email is already registered.', 409);

  const newUser = {
    id:             `u${Date.now()}`,
    name,
    email,
    username,
    password:       'hashed',
    avatar:         `https://i.pravatar.cc/150?u=${encodeURIComponent(username)}`,
    bio:            '',
    website:        '',
    followersCount: 0,
    followingCount: 0,
    postsCount:     0,
  };
  router.db.get('users').push(newUser).write();

  return created(res, { token: makeToken(newUser.id), user: safeUser(newUser) }, 'Account created!');
});

server.get('/api/auth/profile', (req, res) => {
  const user = userFromToken(req);
  if (!user) return fail(res, 'Unauthorized', 401);
  return ok(res, safeUser(user));
});

server.put('/api/auth/profile', (req, res) => {
  const user = userFromToken(req);
  if (!user) return fail(res, 'Unauthorized', 401);

  // Prevent overwriting password or id
  const { id: _id, password: _pw, ...updates } = req.body;
  router.db.get('users').find({ id: user.id }).assign(updates).write();
  const updated = db().users.find(u => u.id === user.id);
  return ok(res, safeUser(updated), 'Profile updated.');
});

server.put('/api/auth/password', (req, res) => {
  const user = userFromToken(req);
  if (!user) return fail(res, 'Unauthorized', 401);
  return ok(res, null, 'Password changed successfully.');
});

server.get('/api/auth/users/:username', (req, res) => {
  const user = db().users.find(u => u.username === req.params.username);
  if (!user) return fail(res, 'User not found.', 404);
  return ok(res, safeUser(user));
});

server.post('/api/auth/forgot-password', (req, res) =>
  ok(res, null, 'Password reset link sent to your email.')
);

server.post('/api/auth/reset-password', (req, res) =>
  ok(res, null, 'Password reset successfully.')
);

// ── POSTS ─────────────────────────────────────────────────────────────────────

server.get('/api/posts/feed', (req, res) => {
  const me   = userFromToken(req);
  const feed = [...db().posts].reverse();
  return ok(res, withAuthors(feed, me?.id));
});

server.get('/api/posts/trending', (req, res) => {
  const me      = userFromToken(req);
  const trending = [...db().posts]
    .sort((a, b) => b.likes - a.likes)
    .slice(0, 9);
  return ok(res, withAuthors(trending, me?.id));
});

server.get('/api/posts/:id', (req, res) => {
  const post = db().posts.find(p => p.id === req.params.id);
  if (!post) return fail(res, 'Post not found.', 404);
  const me = userFromToken(req);
  return ok(res, withAuthor(post, me?.id));
});

server.post('/api/posts', (req, res) => {
  const me = userFromToken(req);
  if (!me) return fail(res, 'Unauthorized', 401);

  const newPost = {
    id:        `p${Date.now()}`,
    authorId:  me.id,
    image:     req.body.image     || '',
    videoUrl:  req.body.videoUrl  || undefined,
    caption:   req.body.caption   || '',
    hashtags:  req.body.hashtags  || [],
    privacy:   req.body.privacy   || 'public',
    likes:     0,
    comments:  0,
    createdAt: new Date().toISOString(),
  };

  router.db.get('posts').push(newPost).write();
  router.db.get('users').find({ id: me.id })
    .update('postsCount', n => (n || 0) + 1).write();

  return created(res, withAuthor(newPost, me.id), 'Post shared!');
});

server.delete('/api/posts/:id', (req, res) => {
  const me   = userFromToken(req);
  if (!me) return fail(res, 'Unauthorized', 401);

  const post = db().posts.find(p => p.id === req.params.id);
  if (!post) return fail(res, 'Post not found.', 404);
  if (post.authorId !== me.id) return fail(res, 'You can only delete your own posts.', 403);

  router.db.get('posts').remove({ id: req.params.id }).write();
  router.db.get('likes').remove({ postId: req.params.id }).write();
  router.db.get('users').find({ id: me.id })
    .update('postsCount', n => Math.max(0, (n || 1) - 1)).write();

  return ok(res, null, 'Post deleted.');
});

// PUT /api/posts/:id/like
server.put('/api/posts/:id/like', (req, res) => {
  const me   = userFromToken(req);
  if (!me) return fail(res, 'Unauthorized', 401);

  const post = db().posts.find(p => p.id === req.params.id);
  if (!post) return fail(res, 'Post not found.', 404);

  const alreadyLiked = db().likes.find(
    l => l.postId === req.params.id && l.userId === me.id
  );
  if (!alreadyLiked) {
    router.db.get('likes').push({
      id:     `l${Date.now()}`,
      postId: req.params.id,
      userId: me.id,
    }).write();
    router.db.get('posts').find({ id: req.params.id })
      .update('likes', n => n + 1).write();
  }
  return ok(res, null, 'Liked.');
});

// DELETE /api/posts/:id/like
server.delete('/api/posts/:id/like', (req, res) => {
  const me   = userFromToken(req);
  if (!me) return fail(res, 'Unauthorized', 401);

  const post = db().posts.find(p => p.id === req.params.id);
  if (!post) return fail(res, 'Post not found.', 404);

  const liked = db().likes.find(
    l => l.postId === req.params.id && l.userId === me.id
  );
  if (liked) {
    router.db.get('likes').remove({ postId: req.params.id, userId: me.id }).write();
    router.db.get('posts').find({ id: req.params.id })
      .update('likes', n => Math.max(0, n - 1)).write();
  }
  return ok(res, null, 'Unliked.');
});

server.get('/api/users/:username/posts', (req, res) => {
  const user = db().users.find(u => u.username === req.params.username);
  if (!user) return fail(res, 'User not found.', 404);
  const me    = userFromToken(req);
  const posts = db().posts.filter(p => p.authorId === user.id).reverse();
  return ok(res, withAuthors(posts, me?.id));
});

// ── FOLLOW ────────────────────────────────────────────────────────────────────

server.get('/api/follow/following', (req, res) => {
  const me = userFromToken(req);
  if (!me) return fail(res, 'Unauthorized', 401);
  const ids   = db().follows.filter(f => f.followerId === me.id).map(f => f.followingId);
  const users = db().users.filter(u => ids.includes(u.id)).map(safeUser);
  return ok(res, users);
});

server.get('/api/follow/followers', (req, res) => {
  const me = userFromToken(req);
  if (!me) return fail(res, 'Unauthorized', 401);
  const ids   = db().follows.filter(f => f.followingId === me.id).map(f => f.followerId);
  const users = db().users.filter(u => ids.includes(u.id)).map(safeUser);
  return ok(res, users);
});

server.post('/api/follow/:id', (req, res) => {
  const me       = userFromToken(req);
  if (!me) return fail(res, 'Unauthorized', 401);

  const targetId = req.params.id;
  const target   = db().users.find(u => u.id === targetId);
  if (!target) return fail(res, 'User not found.', 404);
  if (targetId === me.id) return fail(res, 'You cannot follow yourself.', 400);

  const already = db().follows.find(f => f.followerId === me.id && f.followingId === targetId);
  if (!already) {
    router.db.get('follows').push({
      id: `f${Date.now()}`, followerId: me.id, followingId: targetId,
    }).write();
    router.db.get('users').find({ id: me.id })
      .update('followingCount', n => (n || 0) + 1).write();
    router.db.get('users').find({ id: targetId })
      .update('followersCount', n => (n || 0) + 1).write();
  }
  return ok(res, null, 'Followed.');
});

server.delete('/api/follow/:id', (req, res) => {
  const me       = userFromToken(req);
  if (!me) return fail(res, 'Unauthorized', 401);

  const targetId = req.params.id;
  const target   = db().users.find(u => u.id === targetId);
  const had      = db().follows.find(f => f.followerId === me.id && f.followingId === targetId);

  router.db.get('follows')
    .remove({ followerId: me.id, followingId: targetId }).write();

  if (had && target) {
    router.db.get('users').find({ id: me.id })
      .update('followingCount', n => Math.max(0, (n || 1) - 1)).write();
    router.db.get('users').find({ id: targetId })
      .update('followersCount', n => Math.max(0, (n || 1) - 1)).write();
  }
  return ok(res, null, 'Unfollowed.');
});

// ── SEARCH ────────────────────────────────────────────────────────────────────

server.get('/api/search/users', (req, res) => {
  const q = ((req.query.q || '')).toLowerCase();
  const users = db().users
    .filter(u => u.username.toLowerCase().includes(q) || u.name.toLowerCase().includes(q))
    .map(safeUser);
  return ok(res, users);
});

server.get('/api/search/hashtags', (req, res) => {
  const q    = ((req.query.q || '')).toLowerCase();
  const tags = db().hashtags.filter(h => h.title.toLowerCase().includes(q));
  return ok(res, tags);
});

server.get('/api/search', (req, res) => {
  const q       = ((req.query.q || '')).toLowerCase();
  const users   = db().users
    .filter(u => u.username.toLowerCase().includes(q) || u.name.toLowerCase().includes(q))
    .map(safeUser);
  const hashtags = db().hashtags.filter(h => h.title.toLowerCase().includes(q));
  return ok(res, { users, hashtags });
});

// ── TOP CREATORS ──────────────────────────────────────────────────────────────

server.get('/api/users/top', (req, res) => {
  const top = [...db().users]
    .sort((a, b) => (b.followersCount || 0) - (a.followersCount || 0))
    .slice(0, 5)
    .map(safeUser);
  return ok(res, top);
});

// ── NOTIFICATIONS ─────────────────────────────────────────────────────────────

server.get('/api/notifications', (req, res) => {
  const me = userFromToken(req);
  if (!me) return fail(res, 'Unauthorized', 401);

  const notes = db().notifications
    .filter(n => n.targetUserId === me.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .map(n => {
      const fromUser = db().users.find(u => u.id === n.fromUserId) || {};
      const post     = n.postId ? db().posts.find(p => p.id === n.postId) : null;
      return {
        ...n,
        fromUser: {
          id:       fromUser.id,
          name:     fromUser.name,
          username: fromUser.username,
          avatar:   fromUser.avatar,
        },
        post: post ? { id: post.id, image: post.image } : null,
      };
    });

  return ok(res, notes);
});

server.put('/api/notifications/read', (req, res) => {
  const me = userFromToken(req);
  if (!me) return fail(res, 'Unauthorized', 401);

  db().notifications
    .filter(n => n.targetUserId === me.id && !n.read)
    .forEach(n => {
      router.db.get('notifications').find({ id: n.id }).assign({ read: true }).write();
    });

  return ok(res, null, 'All notifications marked as read.');
});

// ── Start ─────────────────────────────────────────────────────────────────────

// Catch-all for unhandled routes (must be AFTER all custom routes)
server.use('/api', (req, res, next) => {
  console.warn(`[Mock] Unhandled: ${req.method} ${req.path}`);
  next();
});

server.use('/api', router);

server.listen(PORT, () => {
  console.log('\n');
  console.log('  ╔══════════════════════════════════════════════════╗');
  console.log('  ║   Instagram Clone — Dummy Backend               ║');
  console.log(`  ║   http://localhost:${PORT}/api                     ║`);
  console.log('  ╠══════════════════════════════════════════════════╣');
  console.log('  ║   Demo accounts (any password works):            ║');
  console.log('  ║   alex_rivera   | alex@demo.com                  ║');
  console.log('  ║   priya.sharma  | priya@demo.com                 ║');
  console.log('  ║   marcus_chen   | marcus@demo.com                ║');
  console.log('  ║   sofia.patel   | sofia@demo.com                 ║');
  console.log('  ║   jakemorrison  | jake@demo.com                  ║');
  console.log('  ╠══════════════════════════════════════════════════╣');
  console.log('  ║   DB file: mock/db.json  (auto-saved)            ║');
  console.log('  ╚══════════════════════════════════════════════════╝\n');
});
