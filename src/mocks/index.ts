/**
 * Mock API layer — intercepts every axios call and returns demo data.
 * Enabled when REACT_APP_USE_MOCK=true in .env.local
 *
 * All responses follow the Spring Boot envelope: { message, data }
 *
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║  API CONTRACT — what your Spring Boot backend must implement     ║
 * ╠═════════════════════════════╦════════════════╦══════════════════╣
 * ║ Endpoint                    ║ Request body   ║ data field       ║
 * ╠═════════════════════════════╬════════════════╬══════════════════╣
 * ║ POST   /auth/login          ║ {u,p}          ║ {token,user}     ║
 * ║ POST   /auth/register       ║ {name,e,u,p}   ║ {token,user}     ║
 * ║ GET    /auth/profile        ║ Bearer token   ║ User             ║
 * ║ PUT    /auth/profile        ║ partial User   ║ User             ║
 * ║ PUT    /auth/password       ║ {cur,new}      ║ null             ║
 * ║ GET    /auth/users/:u       ║ —              ║ User             ║
 * ║ POST   /auth/forgot-password║ {email}        ║ null             ║
 * ║ POST   /auth/reset-password ║ {token,new}    ║ null             ║
 * ║ GET    /posts/feed          ║ Bearer token   ║ Post[]           ║
 * ║ GET    /posts/trending      ║ —              ║ Post[]           ║
 * ║ GET    /posts/:id           ║ —              ║ Post             ║
 * ║ POST   /posts               ║ {img,cap,tags} ║ Post             ║
 * ║ DELETE /posts/:id           ║ Bearer token   ║ null             ║
 * ║ PUT    /posts/:id/like      ║ Bearer token   ║ null             ║
 * ║ DELETE /posts/:id/like      ║ Bearer token   ║ null             ║
 * ║ GET    /users/:u/posts      ║ —              ║ Post[]           ║
 * ║ POST   /follow/:id          ║ Bearer token   ║ null             ║
 * ║ DELETE /follow/:id          ║ Bearer token   ║ null             ║
 * ║ GET    /follow/following    ║ Bearer token   ║ User[]           ║
 * ║ GET    /follow/followers    ║ Bearer token   ║ User[]           ║
 * ║ GET    /search/users?q=     ║ —              ║ User[]           ║
 * ║ GET    /search/hashtags?q=  ║ —              ║ Hashtag[]        ║
 * ║ GET    /search?q=           ║ —              ║ {users,hashtags} ║
 * ║ GET    /users/top           ║ —              ║ User[]           ║
 * ╚═════════════════════════════╩════════════════╩══════════════════╝
 */

import MockAdapter from 'axios-mock-adapter';
import { AxiosInstance, AxiosRequestConfig } from 'axios';
import {
  SEED_USERS, SEED_POSTS, SEED_HASHTAGS, SEED_FOLLOWS, SEED_COMMENTS,
  MockUser, MockPost, MockFollow, MockComment,
} from './data';

// ── In-session mutable state (resets on page refresh) ─────────────────────────
let users    = SEED_USERS.map((u) => ({ ...u }));
let posts    = SEED_POSTS.map((p) => ({ ...p }));
let follows  = SEED_FOLLOWS.map((f) => ({ ...f }));
let comments: MockComment[] = SEED_COMMENTS.map((c) => ({ ...c }));
let likedIds = new Set<string>();   // postId → liked by current user
let savedIds = new Set<string>();   // postId → saved by current user

// ── Type alias matching axios-mock-adapter's expected tuple ───────────────────
type MockReply = [number, any];

// ── Helpers ───────────────────────────────────────────────────────────────────

const tok = (userId: string): string => `mock_${btoa(userId)}`;

const userFromToken = (config: AxiosRequestConfig): MockUser | null => {
  const auth = ((config.headers as Record<string, string>)?.['Authorization'] ?? '') as string;
  const token = auth.replace('Bearer ', '').trim();
  if (!token.startsWith('mock_')) return null;
  try {
    const id = atob(token.replace('mock_', ''));
    return users.find((u) => u.id === id) ?? null;
  } catch {
    return null;
  }
};

const safe = ({ password: _pw, ...u }: MockUser) => u;

const withAuthor = (post: MockPost, currentUserId?: string) => {
  const author = users.find((u) => u.id === post.authorId)!;
  return {
    ...post,
    isLiked: currentUserId ? likedIds.has(post.id) : false,
    isSaved: currentUserId ? savedIds.has(post.id) : false,
    author: {
      id:       author?.id,
      name:     author?.name,
      username: author?.username,
      avatar:   author?.avatar,
    },
  };
};

const withAuthors = (list: MockPost[], uid?: string) =>
  list.map((p) => withAuthor(p, uid));

const OK      = (data: any, message = 'success'): MockReply  => [200, { message, data }];
const CREATED = (data: any, message = 'created'): MockReply  => [201, { message, data }];
const ERR     = (message: string, status = 400): MockReply   => [status, { message, data: null }];

// Extract path without baseURL or /api prefix
const getPath = (config: AxiosRequestConfig): string => {
  const url = config.url ?? '';
  return url
    .replace(/^https?:\/\/[^/]+/, '')   // remove scheme + host
    .replace(/^\/api/, '')               // remove /api prefix
    .split('?')[0];                      // drop query string (use config.params)
};

const getQ = (config: AxiosRequestConfig): string => {
  // Try params object first, then fall back to parsing the URL
  if (config.params?.q) return String(config.params.q);
  try {
    const full = config.url?.includes('?') ? config.url : '';
    return new URL(full, 'http://x').searchParams.get('q') ?? '';
  } catch {
    return '';
  }
};

// ── Setup ─────────────────────────────────────────────────────────────────────

export function setupMocks(axiosInstance: AxiosInstance): void {
  const mock = new MockAdapter(axiosInstance, { delayResponse: 300, onNoMatch: 'passthrough' });

  mock.onAny().reply((config: AxiosRequestConfig): MockReply => {
    const p      = getPath(config);
    const method = (config.method ?? '').toLowerCase();
    let   body: any = {};
    try { body = config.data ? JSON.parse(config.data) : {}; } catch { /* empty */ }

    // ── AUTH ──────────────────────────────────────────────────────────────────

    if (method === 'post' && p === '/auth/login') {
      let user = users.find(
        (u) => u.username === body.username || u.email === body.username
      );
      // Dev-mode: accept any credentials — create user on the fly so the mock
      // stores them and all subsequent auth-gated calls (follow, profile, etc.) work.
      if (!user) {
        user = {
          id: `u${Date.now()}`,
          name: body.username,
          username: body.username,
          email: `${body.username}@demo.local`,
          password: 'hashed',
          avatar: `https://i.pravatar.cc/150?u=${body.username}`,
          bio: '',
          website: '',
          followersCount: 0,
          followingCount: 0,
          postsCount: 0,
        } as MockUser;
        users.push(user);
      }
      return OK({ token: tok(user.id), user: safe(user) }, 'Welcome back!');
    }

    if (method === 'post' && p === '/auth/register') {
      const { name, email, username } = body;
      if (!name || !email || !username) return ERR('All fields are required.');
      if (users.find((u) => u.username === username))
        return ERR('Username is already taken.', 409);
      if (users.find((u) => u.email === email))
        return ERR('Email is already registered.', 409);
      const nu: MockUser = {
        id: `u${Date.now()}`, name, email, username,
        password: 'hashed',
        avatar: `https://i.pravatar.cc/150?u=${username}`,
        bio: '', website: '',
        followersCount: 0, followingCount: 0, postsCount: 0,
      };
      users.push(nu);
      return CREATED({ token: tok(nu.id), user: safe(nu) }, 'Account created!');
    }

    if (method === 'get' && p === '/auth/profile') {
      const me = userFromToken(config);
      if (!me) return ERR('Unauthorized', 401);
      return OK(safe(me));
    }

    if (method === 'put' && p === '/auth/profile') {
      const me = userFromToken(config);
      if (!me) return ERR('Unauthorized', 401);
      Object.assign(me, body);
      return OK(safe(me), 'Profile updated.');
    }

    if (method === 'put' && p === '/auth/password') {
      return OK(null, 'Password changed successfully.');
    }

    if (method === 'get' && p.startsWith('/auth/users/')) {
      const username = p.replace('/auth/users/', '');
      const user = users.find((u) => u.username === username);
      if (!user) return ERR('User not found.', 404);
      return OK(safe(user));
    }

    if (method === 'post' && p === '/auth/forgot-password') {
      return OK(null, 'OTP sent to your email.');
    }

    if (method === 'post' && p === '/auth/reset-password') {
      return OK(null, 'Password reset successfully.');
    }

    // ── POSTS ─────────────────────────────────────────────────────────────────

    if (method === 'get' && p === '/posts/feed') {
      const me = userFromToken(config);
      return OK(withAuthors([...posts].reverse(), me?.id));
    }

    if (method === 'get' && p === '/posts/trending') {
      const me = userFromToken(config);
      const sorted = [...posts].sort((a, b) => b.likes - a.likes).slice(0, 6);
      return OK(withAuthors(sorted, me?.id));
    }

    // GET /posts/:id  (must follow trending/feed checks)
    if (method === 'get' && /^\/posts\/[^/]+$/.test(p)) {
      const id   = p.replace('/posts/', '');
      const post = posts.find((x) => x.id === id);
      if (!post) return ERR('Post not found.', 404);
      const me = userFromToken(config);
      return OK(withAuthor(post, me?.id));
    }

    if (method === 'post' && p === '/posts') {
      const me = userFromToken(config);
      if (!me) return ERR('Unauthorized', 401);
      const np: MockPost = {
        id:        `p${Date.now()}`,
        authorId:  me.id,
        image:     body.image ?? '',
        videoUrl:  body.videoUrl,
        caption:   body.caption ?? '',
        hashtags:  body.hashtags ?? [],
        privacy:   body.privacy ?? 'public',
        likes:     0,
        comments:  0,
        createdAt: new Date().toISOString(),
      };
      posts.unshift(np);
      me.postsCount = (me.postsCount ?? 0) + 1;
      return CREATED(withAuthor(np, me.id), 'Post shared!');
    }

    // DELETE /posts/:id/like
    if (method === 'delete' && p.endsWith('/like')) {
      const id   = p.replace('/like', '').replace('/posts/', '');
      const post = posts.find((x) => x.id === id);
      if (!post) return ERR('Post not found.', 404);
      if (likedIds.has(id)) { post.likes = Math.max(0, post.likes - 1); likedIds.delete(id); }
      return OK(null, 'Unliked.');
    }

    // PUT /posts/:id/like
    if (method === 'put' && p.endsWith('/like')) {
      const id   = p.replace('/like', '').replace('/posts/', '');
      const post = posts.find((x) => x.id === id);
      if (!post) return ERR('Post not found.', 404);
      if (!likedIds.has(id)) { post.likes += 1; likedIds.add(id); }
      return OK(null, 'Liked.');
    }

    // POST /posts/:id/save
    if (method === 'post' && p.endsWith('/save')) {
      const id = p.replace('/save', '').replace('/posts/', '');
      if (!posts.find((x) => x.id === id)) return ERR('Post not found.', 404);
      savedIds.add(id);
      return OK(null, 'Saved.');
    }

    // DELETE /posts/:id/save
    if (method === 'delete' && p.endsWith('/save')) {
      const id = p.replace('/save', '').replace('/posts/', '');
      savedIds.delete(id);
      return OK(null, 'Unsaved.');
    }

    // GET /posts/:id/comments
    if (method === 'get' && p.endsWith('/comments')) {
      const id = p.replace('/comments', '').replace('/posts/', '');
      const enriched = comments
        .filter((c) => c.postId === id)
        .map((c) => {
          const author = users.find((u) => u.id === c.userId);
          return {
            ...c,
            author: {
              id:       author?.id ?? c.userId,
              username: author?.username ?? 'user',
              avatar:   author?.avatar   ?? `https://i.pravatar.cc/40?u=${c.userId}`,
            },
          };
        });
      return OK(enriched);
    }

    // POST /posts/:id/comments
    if (method === 'post' && p.endsWith('/comments')) {
      const id   = p.replace('/comments', '').replace('/posts/', '');
      const post = posts.find((x) => x.id === id);
      if (!post) return ERR('Post not found.', 404);
      const me = userFromToken(config);
      const nc: MockComment = {
        id:        `cmt${Date.now()}`,
        postId:    id,
        userId:    me?.id ?? 'guest',
        text:      body.text ?? '',
        createdAt: new Date().toISOString(),
        likes:     0,
      };
      comments.push(nc);
      post.comments += 1;
      const author = me ?? { id: 'guest', username: 'guest', avatar: '' } as any;
      return CREATED({
        ...nc,
        author: { id: author.id, username: author.username, avatar: author.avatar },
      }, 'Comment added.');
    }

    // DELETE /posts/:id  (must follow /like, /save, /comments checks)
    if (method === 'delete' && /^\/posts\/[^/]+$/.test(p)) {
      const id  = p.replace('/posts/', '');
      const me  = userFromToken(config);
      if (!me) return ERR('Unauthorized', 401);
      const idx = posts.findIndex((x) => x.id === id);
      if (idx === -1) return ERR('Post not found.', 404);
      if (posts[idx].authorId !== me.id) return ERR('Forbidden', 403);
      posts.splice(idx, 1);
      me.postsCount = Math.max(0, (me.postsCount ?? 1) - 1);
      return OK(null, 'Post deleted.');
    }

    // GET /posts/user/:userId  — PostManage microservice pattern
    if (method === 'get' && /^\/posts\/user\/[^/]+$/.test(p)) {
      const userId = p.split('/')[3];
      const me     = userFromToken(config);
      const up     = posts.filter((x) => x.authorId === userId).reverse();
      return OK(withAuthors(up, me?.id));
    }

    // GET /users/:username/posts  — legacy pattern (kept for compatibility)
    if (method === 'get' && /^\/users\/[^/]+\/posts$/.test(p)) {
      const username = p.split('/')[2];
      const user     = users.find((u) => u.username === username);
      if (!user) return ERR('User not found.', 404);
      const me       = userFromToken(config);
      const up       = posts.filter((x) => x.authorId === user.id).reverse();
      return OK(withAuthors(up, me?.id));
    }

    // ── FOLLOW ────────────────────────────────────────────────────────────────

    // GET /follow/check/:userId — am I following this user?
    if (method === 'get' && /^\/follow\/check\/[^/]+$/.test(p)) {
      const me       = userFromToken(config);
      if (!me) return ERR('Unauthorized', 401);
      const targetId = p.replace('/follow/check/', '');
      const isFollowing = follows.some(
        (f) => f.followerId === me.id && f.followingId === targetId
      );
      return OK({ isFollowing });
    }

    // GET /follow/:userId/following — a specific user's following list
    if (method === 'get' && /^\/follow\/[^/]+\/following$/.test(p)) {
      const userId = p.split('/')[2];
      const ids    = follows.filter((f) => f.followerId === userId).map((f) => f.followingId);
      return OK(users.filter((u) => ids.includes(u.id)).map(safe));
    }

    // GET /follow/:userId/followers — a specific user's followers list
    if (method === 'get' && /^\/follow\/[^/]+\/followers$/.test(p)) {
      const userId = p.split('/')[2];
      const ids    = follows.filter((f) => f.followingId === userId).map((f) => f.followerId);
      return OK(users.filter((u) => ids.includes(u.id)).map(safe));
    }

    // GET /follow/following — current user's following list
    if (method === 'get' && p === '/follow/following') {
      const me = userFromToken(config);
      if (!me) return ERR('Unauthorized', 401);
      const ids = follows.filter((f) => f.followerId === me.id).map((f) => f.followingId);
      return OK(users.filter((u) => ids.includes(u.id)).map(safe));
    }

    // GET /follow/followers — current user's followers list
    if (method === 'get' && p === '/follow/followers') {
      const me = userFromToken(config);
      if (!me) return ERR('Unauthorized', 401);
      const ids = follows.filter((f) => f.followingId === me.id).map((f) => f.followerId);
      return OK(users.filter((u) => ids.includes(u.id)).map(safe));
    }

    if (method === 'post' && /^\/follow\/[^/]+$/.test(p)) {
      const me       = userFromToken(config);
      if (!me) return ERR('Unauthorized', 401);
      const targetId = p.replace('/follow/', '');
      const target   = users.find((u) => u.id === targetId);
      if (!target) return ERR('User not found.', 404);
      if (!follows.find((f) => f.followerId === me.id && f.followingId === targetId)) {
        follows.push({ followerId: me.id, followingId: targetId } as MockFollow);
        me.followingCount = (me.followingCount ?? 0) + 1;
        target.followersCount = (target.followersCount ?? 0) + 1;
      }
      return OK(null, 'Followed.');
    }

    if (method === 'delete' && /^\/follow\/[^/]+$/.test(p)) {
      const me       = userFromToken(config);
      if (!me) return ERR('Unauthorized', 401);
      const targetId = p.replace('/follow/', '');
      const target   = users.find((u) => u.id === targetId);
      const before   = follows.length;
      follows = follows.filter(
        (f) => !(f.followerId === me.id && f.followingId === targetId)
      );
      if (follows.length < before && target) {
        me.followingCount     = Math.max(0, (me.followingCount ?? 1) - 1);
        target.followersCount = Math.max(0, (target.followersCount ?? 1) - 1);
      }
      return OK(null, 'Unfollowed.');
    }

    // ── SEARCH ────────────────────────────────────────────────────────────────

    if (method === 'get' && p === '/search/users') {
      const q = getQ(config).toLowerCase();
      const result = users
        .filter((u) => u.username.toLowerCase().includes(q) || u.name.toLowerCase().includes(q))
        .map(safe);
      return OK(result);
    }

    if (method === 'get' && p === '/search/hashtags') {
      const q = getQ(config).toLowerCase();
      return OK(SEED_HASHTAGS.filter((h) => h.title.toLowerCase().includes(q)));
    }

    if (method === 'get' && p === '/search') {
      const q    = getQ(config).toLowerCase();
      const uRes = users
        .filter((u) => u.username.toLowerCase().includes(q) || u.name.toLowerCase().includes(q))
        .map(safe);
      const hRes = SEED_HASHTAGS.filter((h) => h.title.toLowerCase().includes(q));
      return OK({ users: uRes, hashtags: hRes });
    }

    // ── TOP CREATORS ──────────────────────────────────────────────────────────

    if (method === 'get' && p === '/users/top') {
      const top = [...users]
        .sort((a, b) => (b.followersCount ?? 0) - (a.followersCount ?? 0))
        .slice(0, 5)
        .map(safe);
      return OK(top);
    }

    // ── Fallthrough ───────────────────────────────────────────────────────────
    console.warn(`[Mock] Unhandled ${method.toUpperCase()} ${p}`);
    return ERR(`No handler for ${method.toUpperCase()} ${p}`, 404);
  });

  console.info(
    '%c[Instagram Mock] Running in demo mode — no backend needed.',
    'color:#56cd8a;font-weight:bold'
  );
  console.info(
    '%cAccounts: alex_rivera | priya.sharma | marcus_chen (any password)',
    'color:#aaa'
  );
}
