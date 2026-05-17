# Instagram Clone — React + TypeScript Frontend

A pixel-perfect, Instagram-inspired frontend boilerplate built with React, TypeScript, Redux Toolkit, and Bootstrap 5. Supports Dark / Light mode, JWT authentication, responsive mobile-first design, and a complete Instagram-style UI.

---

## Features

- **Authentication** — Login, Register, Forgot Password with JWT + bcryptjs hashing
- **Home Feed** — Stories bar, post feed with like/save toggle, suggestions sidebar
- **Explore / Trending** — Masonry-style grid + trending hashtag cards
- **Search** — Live user search, hashtag pills, recent searches
- **Profile** — 3-column post grid, stats, tabbed navigation (Posts / Reels / Saved)
- **Edit Profile** — Avatar upload preview, Formik form
- **Notifications** — Grouped (New / Earlier) notification feed with avatars
- **Settings** — Dark mode toggle, change password, account actions
- **Dark Mode** — Full light/dark theme via CSS custom properties + Bootstrap 5.3 `data-bs-theme`
- **Protected Routes** — Unauthenticated users redirected to `/login`
- **Lazy Loading** — All pages loaded with `React.lazy` + `Suspense`
- **Toast Notifications** — react-toastify for success / error feedback
- **Form Validation** — Formik + Yup with live password strength meter
- **Responsive** — Mobile-first, fixed bottom navigation on mobile (<992 px)

---

## Tech Stack

| Layer        | Library                       |
|--------------|-------------------------------|
| UI Framework | React 18 + TypeScript 4       |
| State        | Redux Toolkit                 |
| Routing      | React Router DOM v6           |
| HTTP         | Axios (with interceptors)     |
| Styling      | Bootstrap 5.3 + CSS variables |
| Forms        | Formik + Yup                  |
| Auth crypto  | bcryptjs                      |
| Icons        | react-icons                   |
| Toasts       | react-toastify                |
| Build tool   | CRA + CRACO                   |

---

## Folder Structure

```
src/
├── api/              # Axios instance + endpoint helpers
│   ├── axiosConfig.ts
│   └── authApi.ts
├── app/              # Redux store configuration
│   └── store.ts
├── assets/           # Static images / SVGs
├── components/
│   ├── common/       # Button, Input, Loader, Modal, EmptyState
│   ├── forms/        # PasswordStrengthMeter
│   ├── layout/       # Navbar, Footer, ProtectedRoute
│   ├── post/         # PostCard, PostSkeleton
│   └── user/         # UserCard
├── constants/        # APP_NAME, routes, storage keys
├── features/         # Redux slices
│   ├── auth/         # authSlice (login, register, loadProfile)
│   ├── posts/        # postsSlice (feed, trending)
│   ├── search/       # searchSlice (users, hashtags)
│   ├── theme/        # themeSlice (light / dark)
│   └── users/        # usersSlice
├── hooks/            # useAppDispatch, useAppSelector
├── layouts/          # MainLayout, AuthLayout
├── pages/            # One file per page/route
├── routes/           # AppRoutes (lazy-loaded)
├── services/         # Business logic wrappers (authService, postService …)
├── styles/           # global.css — all CSS variables + page styles
├── types/            # TypeScript interfaces (auth, post, user, api)
├── utils/            # token.ts, helpers.ts
└── validations/      # authValidation.ts (Yup schemas)
```

---

## Installation

```bash
# Navigate to the project
cd my-app

# Install dependencies
npm install

# Start development server
npm start
```

The app runs at **http://localhost:3000**.

---

## Environment Variables

Create a `.env` file in the project root (optional):

```env
REACT_APP_API_URL=http://localhost:4000/api
```

If omitted the API base URL defaults to `http://localhost:4000/api`. All slices use **mock data** so the UI works immediately with no backend.

---

## Available Scripts

| Script          | Description                  |
|-----------------|------------------------------|
| `npm start`     | Start dev server (port 3000) |
| `npm run build` | Production build → `build/`  |
| `npm test`      | Run test suite               |

---

## Authentication Flow

1. User submits login / register form (Formik + Yup validation).
2. Password is hashed with **bcryptjs** before being sent to the API.
3. `authService` sends the request; on success, the JWT is stored in `localStorage` (`instagram_token`).
4. `axiosConfig.ts` request interceptor attaches `Authorization: Bearer <token>` to every API call.
5. `ProtectedRoute` reads `isAuthenticated` from Redux; unauthenticated users are redirected to `/login`.
6. `MainLayout` calls `loadProfile` on mount to restore the user session from the stored token.
7. Logout clears the token from `localStorage` and resets Redux auth state.

---

## API Structure

All requests go through `src/api/axiosConfig.ts`.

| Method | Endpoint           | Description      |
|--------|--------------------|------------------|
| POST   | `/auth/login`      | Login            |
| POST   | `/auth/register`   | Register         |
| GET    | `/auth/profile`    | Get current user |
| GET    | `/posts`           | Fetch feed       |
| POST   | `/posts`           | Create post      |
| POST   | `/follow`          | Follow a user    |
| POST   | `/follow/unfollow` | Unfollow a user  |
| GET    | `/search?q=term`   | Search           |
| GET    | `/trending`        | Trending posts   |
| GET    | `/users/me`        | Own profile      |
| GET    | `/users`           | List users       |

---

## Theme System

- Managed by `themeSlice`; preference persisted to `localStorage` (`instagram_theme`).
- `App.tsx` applies both `document.body.className = theme` and `document.documentElement.setAttribute('data-bs-theme', theme)`.
- The `data-bs-theme` attribute activates Bootstrap 5.3's native dark mode for all Bootstrap components.
- All custom styles use CSS custom properties defined in `:root` and overridden in `body.dark`.
- Toggle available in **Navbar** and **Settings** page.

---

## Future Improvements

- [ ] Real backend (Node.js / Django / Spring Boot)
- [ ] WebSocket for real-time notifications
- [ ] Image upload via S3 / Cloudinary
- [ ] Infinite scroll for the feed
- [ ] Stories with auto-advance
- [ ] DMs / messaging
- [ ] Post creation modal with filters
- [ ] Comment threads
- [ ] Progressive Web App (PWA) support
