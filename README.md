# Instagram Clone — Frontend

React + TypeScript frontend for the Instagram Clone full-stack project.  
Connects to a Spring Cloud Gateway backed by 4 Spring Boot microservices.

---

## Table of Contents

1. [Quick Start (Mock Mode)](#1-quick-start-mock-mode)
2. [Project Structure](#2-project-structure)
3. [Connecting to Your Real Spring Boot Backend](#3-connecting-to-your-real-spring-boot-backend)
4. [Backend Configuration Required](#4-backend-configuration-required)
5. [Environment Variables](#5-environment-variables)
6. [API Contract Reference](#6-api-contract-reference)
7. [Troubleshooting](#7-troubleshooting)

---

## 1. Quick Start (Mock Mode)

Run the app **without any Spring Boot services** using the built-in mock server.

```bash
# Terminal 1 — start the mock backend (port 8081)
npm run mock

# Terminal 2 — start the React app (port 3000)
npm start
```

Open `http://localhost:3000` and log in with any demo account (any password):

| Username | Email |
|---|---|
| `alex_rivera` | alex@demo.com |
| `priya.sharma` | priya@demo.com |
| `marcus_chen` | marcus@demo.com |
| `sofia.patel` | sofia@demo.com |
| `jakemorrison` | jake@demo.com |

> **Forgot password in mock mode:** The reset link is printed in the Terminal 1 console instead of being emailed.

---

## 2. Project Structure

```
my-app/
├── public/
├── src/
│   ├── api/                  ← All HTTP calls (one file per service)
│   │   ├── axiosConfig.ts    ← Axios instance + request/response interceptors
│   │   ├── authApi.ts        ← Auth + User endpoints
│   │   ├── postApi.ts        ← Post Management endpoints
│   │   ├── followApi.ts      ← Follow + Notification endpoints
│   │   ├── trendingApi.ts    ← Trending endpoints
│   │   ├── searchApi.ts      ← Search endpoints
│   │   └── index.ts          ← Re-exports
│   ├── components/           ← Reusable UI components
│   ├── constants/
│   │   ├── app.ts            ← API_BASE_URL and localStorage key names
│   │   └── routes.ts         ← React Router path constants
│   ├── context/
│   │   └── AuthContext.tsx   ← Auth state (login, logout, loadProfile, updateUser)
│   ├── pages/                ← One file per route/page
│   ├── styles/               ← global.css + component styles
│   ├── types/                ← TypeScript interfaces (auth.ts, post.ts, user.ts, api.ts)
│   └── utils/
│       └── token.ts          ← localStorage helpers for tokens + user info
├── mock/
│   ├── server.js             ← Mock backend server (Express + json-server)
│   └── db.json               ← Seed data (auto-persists changes)
├── .env.local                ← Local environment overrides (NOT committed to git)
└── craco.config.js           ← Webpack overrides (Node polyfills for browser)
```

---

## 3. Connecting to Your Real Spring Boot Backend

### Step 1 — Update `.env.local`

Change the API URL to point at your Spring Cloud Gateway (port 8080):

```env
# .env.local
REACT_APP_USE_MOCK=false
REACT_APP_API_URL=http://localhost:8080/api
```

> Do **not** commit `.env.local` to git — it contains environment-specific settings.

### Step 2 — Start your Spring Boot services

Start all services in this order:

```
1. Service Registry (Eureka / Consul)
2. Spring Cloud Gateway        → port 8080
3. Auth Microservice           → port 9001
4. Post Management Service     → port 8765
5. Follow / Notification Svc   → check your config
6. Trending Service            → port 9110
```

### Step 3 — Start only the React app

```bash
npm start
```

The app at `http://localhost:3000` will now call `http://localhost:8080/api/*`.

### Step 4 — Register and log in

- Go to `/register`, create an account
- You will be redirected to `/login` — the backend returns only a success message on register, **not** a token
- Log in manually after registering
- The app stores tokens in localStorage: `instagram_token`, `instagram_user_id`, `instagram_username`, `instagram_refresh_token`

---

## 4. Backend Configuration Required

These changes must be made in your **Spring Boot services** before the frontend will work.

### 4.1 CORS — Allow the React dev server origin

In your **Spring Cloud Gateway** `application.yml`:

```yaml
spring:
  cloud:
    gateway:
      globalcors:
        corsConfigurations:
          '[/**]':
            allowedOrigins:
              - "http://localhost:3000"
            allowedMethods: "*"
            allowedHeaders: "*"
            allowCredentials: false
```

Or as a Java `@Bean` in the gateway:

```java
@Bean
public CorsWebFilter corsWebFilter() {
    CorsConfiguration config = new CorsConfiguration();
    config.addAllowedOrigin("http://localhost:3000");
    config.addAllowedMethod("*");
    config.addAllowedHeader("*");
    UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
    source.registerCorsConfiguration("/**", config);
    return new CorsWebFilter(source);
}
```

### 4.2 Auth Microservice — Frontend URL for password-reset emails

The `forgot-password` endpoint emails a link back to the React app.  
In `auth-service/src/main/resources/application.yml` change:

```yaml
# CHANGE THIS (default is Angular's port 4200)
app:
  frontend-base-url: http://localhost:3000   # was http://localhost:4200
```

The reset link the backend emails must look like:
```
http://localhost:3000/reset-password?token=<uuid>
```

The [ResetPasswordPage](src/pages/ResetPasswordPage.tsx) reads `?token` from the URL and calls `POST /api/auth/reset-password`.

### 4.3 How the frontend calls the gateway

The frontend has **one** base URL — the gateway.  
Every request goes to `http://localhost:8080/api/*` and the gateway routes it internally.  
The frontend does not know or care which microservice handles the request.

```
React app (port 3000)
    │
    │  ALL requests → http://localhost:8080/api/*
    ▼
Spring Cloud Gateway (port 8080)
    ├─ /api/auth/**          → Auth Microservice
    ├─ /api/users/**         → Auth Microservice
    ├─ /api/posts/**         → Post Management Service
    ├─ /api/users/:id/likes  → Post Management Service
    ├─ /api/users/:id/comment→ Post Management Service
    ├─ /api/users/:id/savepost→Post Management Service
    ├─ /api/users/posts/**   → Post Management Service
    ├─ /api/follows/**       → Follow Service
    ├─ /api/notifications/** → Follow Service
    ├─ /api/trending/**      → Trending Service
    └─ /api/search/**        → Search Service
```

The only file you need to update when switching environments is `.env.local` — just change `REACT_APP_API_URL`.

### 4.4 X-User-Id header — must be forwarded by the gateway

The frontend injects `X-User-Id: <userId>` on every request (see [axiosConfig.ts](src/api/axiosConfig.ts)).  
The Post Management Service uses this header to identify the caller without parsing the JWT again.  
Ensure your gateway does **not** strip custom headers when proxying to downstream services.

---

## 5. Environment Variables

| Variable | Description |
|---|---|
| `REACT_APP_API_URL` | Base URL for all API calls. Defaults to `http://localhost:8080/api` if not set. |
| `REACT_APP_USE_MOCK` | Set `true` to intercept all calls with the in-browser adapter (no server needed). |

### .env.local for mock server (recommended for development)

```env
REACT_APP_USE_MOCK=false
REACT_APP_API_URL=http://localhost:8081/api
```

### .env.local for real Spring Boot backend

```env
REACT_APP_USE_MOCK=false
REACT_APP_API_URL=http://localhost:8080/api
```

---

## 6. API Contract Reference

**All requests go through the Spring Cloud Gateway at `http://localhost:8080/api`.**  
The frontend never calls microservices directly — only the gateway URL is used.  
Backend returns DTOs directly — **no `{ data: T }` wrapper** on success.  
Errors return `{ errMessage, errCode, timeStamp }`.

### Auth Service

| Method | Path | Body / Params | Returns |
|---|---|---|---|
| `POST` | `/auth/login` | `{ username, password }` | `{ accessToken, refreshToken, userId, username }` |
| `POST` | `/auth/register` | `{ fullName, username, email, password, confirmPassword }` | `string` message |
| `POST` | `/auth/forgot-password` | `?email=` (query param, **not** body) | `string` message |
| `POST` | `/auth/reset-password` | `{ token, newPassword }` | `string` message |
| `POST` | `/auth/refresh-token` | `{ refreshToken }` | `{ accessToken, refreshToken }` |
| `GET` | `/auth/check-username` | `?username=` | `boolean` (true = available) |
| `POST` | `/auth/profile-picture` | `?userId=` + multipart field `file` | `string` |
| `GET` | `/auth/profile-picture/{userId}` | — | `image/jpeg` bytes |
| `GET` | `/users/{username}` | — | `UserProfileDTO` |
| `PUT` | `/users/profile` | `{ fullName?, email?, bio? }` | `UserDTO` |
| `GET` | `/users/search` | `?username=` | `UserDTO[]` |

**UserProfileDTO fields:** `userId`, `username`, `fullName`, `bio`, `profilePicture`, `followersCount`, `followingCount`

**UserDTO fields:** `userId`, `username`, `fullName`, `email`, `bio`

### Post Management Service

| Method | Path | Notes |
|---|---|---|
| `GET` | `/posts/feed` | Home feed |
| `GET` | `/posts/{postId}` | Single post |
| `GET` | `/posts/{postId}/comment` | Comments list — path is `/comment` **not** `/comments` |
| `POST` | `/posts` | Multipart: part `post` (JSON blob, type application/json) + part `files` (File[]) |
| `GET` | `/users/{userId}` | Posts by a user (userId, not username) |
| `DELETE` | `/users/posts/{postId}` | Delete own post (X-User-Id header required) |
| `POST` | `/users/{postId}/likes` | Like (X-User-Id required) |
| `DELETE` | `/users/{postId}/likes` | Unlike |
| `POST` | `/users/{postId}/comment` | `{ text }` (X-User-Id required) |
| `POST` | `/users/{postId}/savepost` | Save post |
| `DELETE` | `/users/{postId}/savepost` | Unsave post |
| `POST` | `/users/{postId}/viewpost` | Record a view |

### Follow & Notification Service

| Method | Path | Body / Params |
|---|---|---|
| `POST` | `/follows` | `{ followerId, followingId }` |
| `DELETE` | `/follows` | `{ followerId, followingId }` in request **body** |
| `GET` | `/follows/check` | `?followerId=&followingId=` → `{ isFollowing: boolean }` |
| `GET` | `/follows/following/{userId}` | String array of IDs this user follows |
| `GET` | `/follows/followers/{userId}` | String array of this user's follower IDs |
| `GET` | `/follows/count/{userId}` | Follower count |
| `GET` | `/notifications/{userId}` | Notification list |
| `PUT` | `/notifications/read/{id}` | Mark one notification read |
| `DELETE` | `/notifications/{id}` | Delete notification |

### Trending Service

| Method | Path | Query params |
|---|---|---|
| `GET` | `/trending/posts` | `?limit=20&sortBy=TRENDING_SCORE` |
| `GET` | `/trending/hashtags` | `?limit=20&sortBy=USAGE_COUNT` |

Valid `sortBy` values:

- Posts: `TRENDING_SCORE`, `RECENCY`, `LIKES`, `COMMENTS`, `VIEWS`
- Hashtags: `TRENDING_SCORE`, `RECENCY`, `USAGE_COUNT`

---

## 7. Troubleshooting

### CORS error in the browser console

Your Spring Cloud Gateway is not allowing `http://localhost:3000`.  
Fix: add it to `globalcors.allowedOrigins` — see [Section 4.1](#41-cors--allow-the-react-dev-server-origin).

### Login works but the profile never loads / blank screen after login

`GET /api/users/{username}` is not routing correctly, or the Auth service is down.  
Check: open DevTools → Application → Local Storage → look for `instagram_username`.  
If it's missing, the login response didn't include `username`.

### 401 Unauthorized on every request after login

The JWT is being rejected. Make sure:
- The gateway forwards the `Authorization: Bearer <token>` header to downstream services
- The Auth service's JWT secret matches across all services

### Profile picture shows as broken image

`GET /api/auth/profile-picture/{userId}` must return `image/jpeg` bytes (not a JSON string).  
Make sure the Auth service serves the image directly, not a URL string.

### Password reset link goes to port 4200 (Angular default)

Change `app.frontend-base-url` in AuthMS to `http://localhost:3000` — see [Section 4.2](#42-auth-microservice--frontend-url-for-password-reset-emails).

### `npm start` crashes — "Cannot find module 'crypto-browserify'"

```bash
npm install --save-dev crypto-browserify stream-browserify buffer vm-browserify
```

### `npm run mock` crashes — "address already in use :::8081"

A previous mock server is still running. Kill it (PowerShell):

```powershell
Get-NetTCPConnection -LocalPort 8081 |
  Select-Object OwningProcess -Unique |
  ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }
```

### The app shows dummy data even though the mock server is running

Make sure `REACT_APP_USE_MOCK=false` in `.env.local`.  
If it is `true`, the in-browser adapter intercepts all calls before they reach the mock server.  
After editing `.env.local` you must restart `npm start`.

---

## localStorage Keys

These are set automatically after a successful login and cleared on logout.

| Key | Contents |
|---|---|
| `instagram_token` | JWT access token (sent as `Authorization: Bearer` header) |
| `instagram_refresh_token` | Refresh token UUID |
| `instagram_user_id` | User's numeric ID as a string (sent as `X-User-Id` header) |
| `instagram_username` | Username (used to reload the user profile on page refresh) |
