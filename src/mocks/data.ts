// ─── Demo data — mirrors exactly what your Spring Boot backend must return ───
// Every field here = one column / relation in your DB schema.

export interface MockUser {
  id: string;
  name: string;
  username: string;
  email: string;
  password: string;          // only stored here; never sent to frontend
  avatar: string;
  bio: string;
  website: string;
  followersCount: number;
  followingCount: number;
  postsCount: number;
}

export interface MockPost {
  id: string;
  authorId: string;
  image: string;
  videoUrl?: string;
  caption: string;
  hashtags: string[];
  likes: number;
  comments: number;
  privacy: 'public' | 'followers' | 'private';
  createdAt: string;
}

export interface MockHashtag {
  id: string;
  title: string;
  count: string;
  description: string;
}

export interface MockNotification {
  id: string;
  type: 'like' | 'follow' | 'comment' | 'mention';
  fromUserId: string;
  postId: string | null;
  read: boolean;
  createdAt: string;
}

export interface MockFollow {
  followerId: string;
  followingId: string;
}

// ── Users ────────────────────────────────────────────────────────────────────
export const SEED_USERS: MockUser[] = [
  {
    id: 'u1',
    name: 'Alex Rivera',
    username: 'alex_rivera',
    email: 'alex@example.com',
    password: 'Demo@1234',
    avatar: 'https://i.pravatar.cc/150?img=11',
    bio: 'Photographer & traveller 📸 | Capturing moments one frame at a time',
    website: 'https://alexrivera.co',
    followersCount: 2840,
    followingCount: 312,
    postsCount: 3,
  },
  {
    id: 'u2',
    name: 'Priya Sharma',
    username: 'priya.sharma',
    email: 'priya@example.com',
    password: 'Demo@1234',
    avatar: 'https://i.pravatar.cc/150?img=5',
    bio: 'Design · Coffee · Books ☕ | UI/UX at @DesignCo',
    website: 'https://priya.design',
    followersCount: 5120,
    followingCount: 489,
    postsCount: 2,
  },
  {
    id: 'u3',
    name: 'Marcus Chen',
    username: 'marcus_chen',
    email: 'marcus@example.com',
    password: 'Demo@1234',
    avatar: 'https://i.pravatar.cc/150?img=8',
    bio: 'Frontend dev 💻 | React & TypeScript enthusiast | Open source ❤️',
    website: 'https://marcuschen.dev',
    followersCount: 1350,
    followingCount: 210,
    postsCount: 1,
  },
  {
    id: 'u4',
    name: 'Sofia Patel',
    username: 'sofia.patel',
    email: 'sofia@example.com',
    password: 'Demo@1234',
    avatar: 'https://i.pravatar.cc/150?img=47',
    bio: 'Food blogger 🍜 | Mumbai → London | New post every Sunday',
    website: '',
    followersCount: 8900,
    followingCount: 543,
    postsCount: 1,
  },
  {
    id: 'u5',
    name: 'Jake Morrison',
    username: 'jakemorrison',
    email: 'jake@example.com',
    password: 'Demo@1234',
    avatar: 'https://i.pravatar.cc/150?img=15',
    bio: 'Surfer 🏄 | Adventure seeker | Based in California',
    website: '',
    followersCount: 3210,
    followingCount: 198,
    postsCount: 1,
  },
];

// ── Posts ─────────────────────────────────────────────────────────────────────
export const SEED_POSTS: MockPost[] = [
  {
    id: 'p1',
    authorId: 'u2',
    image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1000&q=80',
    caption: 'Golden hour never disappoints ✨ Some days the light just does all the work for you.',
    hashtags: ['GoldenHour', 'Photography', 'Portrait'],
    likes: 342,
    comments: 18,
    privacy: 'public',
    createdAt: '2026-05-17T10:30:00Z',
  },
  {
    id: 'p2',
    authorId: 'u3',
    image: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1000&q=80',
    caption: 'New setup, new energy 💻🔥 Three monitors and a mechanical keyboard — ready for anything.',
    hashtags: ['WorkFromHome', 'TechLife', 'DeveloperLife'],
    likes: 215,
    comments: 31,
    privacy: 'public',
    createdAt: '2026-05-16T14:20:00Z',
  },
  {
    id: 'p3',
    authorId: 'u4',
    image: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1000&q=80',
    caption: 'Sunday brunch hits different when the view is this good 🍳 Recipe drops tomorrow!',
    hashtags: ['FoodPhotography', 'Brunch', 'SundayVibes'],
    likes: 891,
    comments: 74,
    privacy: 'public',
    createdAt: '2026-05-16T09:45:00Z',
  },
  {
    id: 'p4',
    authorId: 'u5',
    image: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=1000&q=80',
    caption: 'The ocean has a way of washing everything away 🌊 Best morning session of the year.',
    hashtags: ['Ocean', 'Surfing', 'Adventure'],
    likes: 1203,
    comments: 55,
    privacy: 'public',
    createdAt: '2026-05-15T17:00:00Z',
  },
  {
    id: 'p5',
    authorId: 'u1',
    image: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=1000&q=80',
    caption: 'Weekend vibes loading... 😎 Sometimes you just need a day with zero plans.',
    hashtags: ['Weekend', 'Vibes', 'Lifestyle'],
    likes: 487,
    comments: 22,
    privacy: 'public',
    createdAt: '2026-05-14T11:10:00Z',
  },
  {
    id: 'p6',
    authorId: 'u2',
    image: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=1000&q=80',
    caption: 'Behind every great design is a great team 🎨 Proud of what we shipped this week.',
    hashtags: ['Design', 'Creative', 'TeamWork'],
    likes: 634,
    comments: 42,
    privacy: 'public',
    createdAt: '2026-05-13T08:30:00Z',
  },
  {
    id: 'p7',
    authorId: 'u1',
    image: 'https://images.unsplash.com/photo-1487546331507-fcf8a5d27ab3?auto=format&fit=crop&w=1000&q=80',
    caption: 'Mountain air hits different at 3,000m 🏔️ Worth every step of the climb.',
    hashtags: ['Mountains', 'Hiking', 'Nature'],
    likes: 1540,
    comments: 89,
    privacy: 'public',
    createdAt: '2026-05-12T06:15:00Z',
  },
  {
    id: 'p8',
    authorId: 'u1',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1000&q=80',
    caption: 'City lights and coffee ☕ Found this hidden rooftop spot — not sharing the address 😂',
    hashtags: ['CityLife', 'Coffee', 'Rooftop'],
    likes: 298,
    comments: 14,
    privacy: 'followers',
    createdAt: '2026-05-11T19:45:00Z',
  },
];

// ── Hashtags ──────────────────────────────────────────────────────────────────
export const SEED_HASHTAGS: MockHashtag[] = [
  { id: 'h1', title: '#Photography',    count: '24k', description: 'Photos from around the world' },
  { id: 'h2', title: '#TechLife',       count: '18k', description: 'Life in the tech lane' },
  { id: 'h3', title: '#FoodPhotography',count: '31k', description: 'Delicious shots worldwide' },
  { id: 'h4', title: '#Adventure',      count: '15k', description: 'Explore the unknown' },
  { id: 'h5', title: '#GoldenHour',     count: '9k',  description: 'That magical light' },
  { id: 'h6', title: '#Design',         count: '12k', description: 'Creative design work' },
];

// ── Notifications ─────────────────────────────────────────────────────────────
export const SEED_NOTIFICATIONS: MockNotification[] = [
  { id: 'n1', type: 'like',    fromUserId: 'u2', postId: 'p5', read: false, createdAt: '2026-05-17T09:00:00Z' },
  { id: 'n2', type: 'follow',  fromUserId: 'u3', postId: null, read: false, createdAt: '2026-05-17T08:30:00Z' },
  { id: 'n3', type: 'comment', fromUserId: 'u4', postId: 'p7', read: false, createdAt: '2026-05-17T07:00:00Z' },
  { id: 'n4', type: 'mention', fromUserId: 'u5', postId: 'p3', read: true,  createdAt: '2026-05-16T20:00:00Z' },
  { id: 'n5', type: 'like',    fromUserId: 'u3', postId: 'p8', read: true,  createdAt: '2026-05-16T15:00:00Z' },
  { id: 'n6', type: 'like',    fromUserId: 'u4', postId: 'p5', read: true,  createdAt: '2026-05-15T11:00:00Z' },
];

// ── Comments ─────────────────────────────────────────────────────────────────
export interface MockComment {
  id:        string;
  postId:    string;
  userId:    string;
  text:      string;
  createdAt: string;
  likes:     number;
}

export const SEED_COMMENTS: MockComment[] = [
  // p1 – Golden hour
  { id: 'c1',  postId: 'p1', userId: 'u1', text: 'Absolutely breathtaking! 😍',              createdAt: '2026-05-17T11:00:00Z', likes: 12 },
  { id: 'c2',  postId: 'p1', userId: 'u3', text: 'The lighting is just perfect 🔥',           createdAt: '2026-05-17T11:30:00Z', likes: 8  },
  { id: 'c3',  postId: 'p1', userId: 'u4', text: 'Where was this taken? 📍',                  createdAt: '2026-05-17T12:00:00Z', likes: 3  },
  // p2 – Dev setup
  { id: 'c4',  postId: 'p2', userId: 'u1', text: 'Setup goals 💻 What keyboard is that?',     createdAt: '2026-05-16T15:00:00Z', likes: 18 },
  { id: 'c5',  postId: 'p2', userId: 'u4', text: 'Clean and minimal, love it!',               createdAt: '2026-05-16T16:00:00Z', likes: 7  },
  { id: 'c6',  postId: 'p2', userId: 'u5', text: 'Dream workspace right there 🙌',            createdAt: '2026-05-16T16:30:00Z', likes: 5  },
  // p3 – Brunch
  { id: 'c7',  postId: 'p3', userId: 'u1', text: 'Please share that recipe! 🍳',              createdAt: '2026-05-16T10:00:00Z', likes: 24 },
  { id: 'c8',  postId: 'p3', userId: 'u2', text: 'That view though!! 😮',                     createdAt: '2026-05-16T10:30:00Z', likes: 15 },
  { id: 'c9',  postId: 'p3', userId: 'u5', text: 'Sunday brunch goals 🙌',                    createdAt: '2026-05-16T11:00:00Z', likes: 9  },
  // p4 – Ocean
  { id: 'c10', postId: 'p4', userId: 'u2', text: 'The ocean never gets old 🌊',               createdAt: '2026-05-15T18:00:00Z', likes: 22 },
  { id: 'c11', postId: 'p4', userId: 'u3', text: 'Which beach is this?! 🏄‍♂️',              createdAt: '2026-05-15T18:30:00Z', likes: 16 },
  // p5 – Weekend vibes
  { id: 'c12', postId: 'p5', userId: 'u2', text: 'Weekend mode activated! 😎',                createdAt: '2026-05-14T12:00:00Z', likes: 11 },
  { id: 'c13', postId: 'p5', userId: 'u4', text: 'Same energy every Friday 🙌',               createdAt: '2026-05-14T12:30:00Z', likes: 7  },
  // p6 – Design team
  { id: 'c14', postId: 'p6', userId: 'u3', text: 'The team delivered big this week!',         createdAt: '2026-05-13T09:00:00Z', likes: 14 },
  { id: 'c15', postId: 'p6', userId: 'u5', text: 'Proud of you all 🎨',                       createdAt: '2026-05-13T09:30:00Z', likes: 6  },
  // p7 – Mountains
  { id: 'c16', postId: 'p7', userId: 'u2', text: 'Incredible shot! 🏔️',                      createdAt: '2026-05-12T07:00:00Z', likes: 32 },
  { id: 'c17', postId: 'p7', userId: 'u4', text: 'I need to go there ASAP 😭',                createdAt: '2026-05-12T07:30:00Z', likes: 19 },
  { id: 'c18', postId: 'p7', userId: 'u5', text: 'Worth every step of the climb indeed!',    createdAt: '2026-05-12T08:00:00Z', likes: 11 },
  // p8 – Rooftop
  { id: 'c19', postId: 'p8', userId: 'u3', text: 'Secret spots are the best spots 😂',        createdAt: '2026-05-11T20:00:00Z', likes: 8  },
  { id: 'c20', postId: 'p8', userId: 'u4', text: 'You have to tell me where this is! ☕',     createdAt: '2026-05-11T20:30:00Z', likes: 5  },
];

// ── Follow relationships ───────────────────────────────────────────────────────
// u1 follows u2, u4, u5 by default (so u1's feed shows their posts)
export const SEED_FOLLOWS: MockFollow[] = [
  { followerId: 'u1', followingId: 'u2' },
  { followerId: 'u1', followingId: 'u4' },
  { followerId: 'u1', followingId: 'u5' },
  { followerId: 'u2', followingId: 'u1' },
  { followerId: 'u3', followingId: 'u1' },
  { followerId: 'u4', followingId: 'u2' },
];
