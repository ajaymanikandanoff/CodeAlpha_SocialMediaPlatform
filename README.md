# Verve — A Premium Full-Stack Social Media Platform

![Verve](docs/screenshots/04-feed-light.png)

**Verve** is a modern, full-stack social networking application for communities, creators and curious people who want to share ideas, discover posts, build relationships and talk about what matters.

The application is intentionally built as a real product rather than a static marketing page: it includes an Express + MongoDB + Socket.IO backend, protected REST APIs, persistent MongoDB models, JWT authentication, likes, comments, replies, bookmarks, notifications, follows, search, posts with image uploads and a polished React + Vite + Tailwind frontend.

---

## ✨ Highlights

- **Landing page** with cinematic hero, live-feed mock, brand styling and conversion calls to action.
- **Authentication** with JWT + httpOnly cookie, bcrypt password hashing, validation and protected routes.
- **Personalised news feed** with creator intro, post composer, infinite scrolling / load-more pagination.
- **Post experience** with captions, hashtags, multi-image uploads, edits, deletion, likes, comments, replies, bookmarks and share links.
- **Explore** with “For you”, “Trending”, “People” and “Topics” discovery surfaces.
- **Profiles** with cover photo, avatar, bio, counts, follow state, tabs and private-account behaviour.
- **Relationships** with follow/unfollow, followers list, following list and suggestions.
- **Notifications** with live Socket.IO updates, unread badges, read/unread states and mark-all-read.
- **Search** with debounced users/posts/hashtags and suggestions.
- **Bookmarks** saved posts.
- **Settings** for account, privacy, appearance and security.
- **UI** with dark/light mode, modals, toasts, skeletons, empty states, animations, accessibility labels and responsive layouts.

---

## 📸 Screenshots

All screenshots live in [`docs/screenshots/`](docs/screenshots/).

| # | Screen | Path |
|---:|---|---|
| 1 | Landing | [`01-landing.png`](docs/screenshots/01-landing.png) |
| 2 | Login | [`02-login.png`](docs/screenshots/02-login.png) |
| 3 | Register | [`03-register.png`](docs/screenshots/03-register.png) |
| 4 | News feed | [`04-feed-light.png`](docs/screenshots/04-feed-light.png) |
| 5 | Feed viewport | [`05-feed-viewport.png`](docs/screenshots/05-feed-viewport.png) |
| 6 | Explore | [`06-explore.png`](docs/screenshots/06-explore.png) |
| 7 | Profile | [`07-profile.png`](docs/screenshots/07-profile.png) |
| 8 | Edit profile | [`08-edit-profile.png`](docs/screenshots/08-edit-profile.png) |
| 9 | Create post | [`09-create-post.png`](docs/screenshots/09-create-post.png) |
| 10 | Composer modal | [`10-composer-modal.png`](docs/screenshots/10-composer-modal.png) |
| 11 | Notifications | [`11-notifications.png`](docs/screenshots/11-notifications.png) |
| 12 | Bookmarks | [`12-bookmarks.png`](docs/screenshots/12-bookmarks.png) |
| 13 | Search | [`13-search.png`](docs/screenshots/13-search.png) |
| 14 | Settings | [`14-settings.png`](docs/screenshots/14-settings.png) |
| 15 | Hashtag | [`15-hashtag.png`](docs/screenshots/15-hashtag.png) |
| 16 | Post detail | [`16-post-detail.png`](docs/screenshots/16-post-detail.png) |
| 17 | Dark feed | [`17-feed-dark.png`](docs/screenshots/17-feed-dark.png) |
| 18 | Dark profile | [`18-profile-dark.png`](docs/screenshots/18-profile-dark.png) |
| 19 | Mobile feed | [`19-mobile-feed.png`](docs/screenshots/19-mobile-feed.png) |
| 20 | Mobile profile | [`20-mobile-profile.png`](docs/screenshots/20-mobile-profile.png) |
| 21 | Mobile explore | [`21-mobile-explore.png`](docs/screenshots/21-mobile-explore.png) |
| 22 | Followers | [`22-followers.png`](docs/screenshots/22-followers.png) |
| 23 | Following | [`23-following.png`](docs/screenshots/23-following.png) |

---

## 🧰 Technology Stack

### Frontend

- **React 19**
- **Vite 7**
- **TypeScript**
- **Tailwind CSS 3**
- **Framer Motion**
- **Lucide React**
- React Router
- Socket.IO client

### Backend

- **Node.js**
- **Express 5**
- **Mongoose 8**
- **MongoDB**
- **Socket.IO**
- **JWT**
- **bcryptjs**
- **Multer**
- **express-validator**

### Tooling / Quality

- **Node.js test runner**
- **Supertest**
- **mongodb-memory-server**
- **Playwright**
- **Tailwind**
- **Framer Motion**

---

## 🏛 Architecture

```text
client/          React + Vite + Tailwind + Framer Motion
server/          Express REST API + Socket.IO + Mongoose + Multer
docs/screenshots/
scripts/         Playwright screenshot and E2E helpers
```

### Frontend flow

```text
React Router
  │
  ├── Landing / Auth / App routes
  └── Protected app routes
        │
        ├── Feed (pagination + composer)
        ├── Explore (trending / people / topics)
        ├── Search
        ├── Post detail
        ├── Hashtags
        ├── Profiles
        ├── Connections
        ├── Notifications
        ├── Bookmarks
        ├── Settings / Edit profile
        ├── Create post
        └── Error / Not found
```

Design tokens use Tailwind custom colours for the Verve brand, dark/light mode via the `dark` class, reusable cards, fields, modals, skeletons, empty states and buttons.

### Backend flow

```text
Express routes
  │
  ├── /api/auth
  ├── /api/users
  ├── /api/posts
  ├── /api/notifications
  │
  └── Mongoose models
        │
        ├── User
        ├── Post
        ├── Comment
        ├── Like
        ├── Follower
        ├── Notification
        └── Bookmark
```

REST responsibilities:

- Auth: register, login, logout, `/auth/me`.
- Users: update profile, username, password, avatar, cover, privacy, search, suggestions, profile, follow/unfollow, followers/following.
- Posts: feed, explore, trending, detail, create, update, delete, like, bookmark, report, user posts, hashtags, search, saved posts.
- Comments: list, add, reply, delete, like.
- Notifications: list, unread count, mark read, mark all read, delete.

Socket.IO:

- JWT is verified on connection with `socket.handshake.auth.token`.
- Connected users join a user room.
- Follow, like, comment and reply events emit live notifications.
- UI listens for `notification` and `notification:count`.

---

## 🚀 Installation

### 1. Requirements

- Node.js 20+
- npm 10+
- MongoDB Atlas connection string or local MongoDB

### 2. Clone and install

```bash
git clone https://github.com/<your-github-username>/CodeAlpha_SocialMediaPlatform.git
cd CodeAlpha_SocialMediaPlatform
npm install
```

### 3. Configure backend

```bash
cp server/.env.example server/.env
```

For MongoDB Atlas:

```env
PORT=4000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/verve?retryWrites=true&w=majority
JWT_SECRET=<long-random-secret>
JWT_EXPIRES_IN=7d
```

For a local or embedded development database, the server can create a temporary MongoDB instance automatically when `MONGODB_URI` is not set. For seeded demo data:

```env
SEED_DEMO=true
```

### 4. Configure frontend

```bash
cp client/.env.example client/.env
```

For local development the Vite proxy forwards `/api`, `/uploads` and `/socket.io` to `http://localhost:4000`.

### 5. Run development

```bash
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:4000`
- Health: `http://localhost:4000/api/health`

### 6. Seed demo data

```bash
npm run seed
```

Default seeded account:

```text
Email: demo@verve.app
Password: Password123!
```

### 7. Production-style build

```bash
npm run build
npm run start
```

The Express server serves the built React app from `client/dist`.

---

## 🧪 Testing

### Backend API integration tests

```bash
npm test
```

Covers:

- Registration and login.
- Password hashing / JWT issuance.
- Validation and unauthenticated access.
- Post creation, update, delete.
- Likes, comments, replies, bookmarks.
- Follow/unfollow, relationship lists, privacy enforcement.
- User/post/hashtag search and persistence across app instances.

### Frontend E2E interaction tests

With the backend running:

```bash
npm run dev
node scripts/test-ui.mjs
```

Covers:

- Login session.
- Like toggle.
- Bookmarking.
- Comments and deletion.
- Post creation/edit/deletion.
- Image-assisted post creation.
- Follow action.
- Search.
- Notifications.
- Dark mode.
- Registration.
- Mobile navigation.

### Screenshot capture

```bash
npm run dev
node scripts/capture-screenshots.mjs
```

Captures screenshots into `docs/screenshots/`.

---

## 🚀 Deployment Notes

- Backend port: `4000`.
- Frontend production origin: `http://localhost:4000` via built assets.
- In production, set `NODE_ENV=production` and configure an Atlas MongoDB URI.
- Keep `JWT_SECRET` and database credentials out of Git.
- Set `CLIENT_URL` to the deployed frontend origin and configure CORS accordingly.

---

## 📦 Project Structure

```text
CodeAlpha_SocialMediaPlatform/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   ├── post/
│   │   │   └── ui/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── lib/
│   │   └── App.tsx
│   ├── index.css
│   ├── vite.config.ts
│   └── tailwind.config.js
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── utils/
│   │   └── app.js
│   ├── scripts/
│   └── tests/
├── docs/
│   └── screenshots/
├── scripts/
│   ├── capture-screenshots.mjs
│   └── test-ui.mjs
├── package.json
├── README.md
├── .gitignore
└── .env.example
```

---

## 🔐 Environment Reference

```env
PORT=4000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGODB_URI=replace_with_atlas_or_local_mongodb_uri
JWT_SECRET=replace_with_long_random_secret
JWT_EXPIRES_IN=7d
SEED_DEMO=false
```

Client:

```env
VITE_API_URL=/api
VITE_SOCKET_URL=http://localhost:4000
```

---

## 🎨 Brand

**Verve** — *“Where ideas find their people.”*

The visual identity uses a deep ink background with indigo/coral gradients, calm typography, glass surfaces and expressive motion.

---

## ✅ Final Status

- Backend integration tests: **8/8 passed**.
- Frontend interaction tests: **17/17 passed**.
- TypeScript production build: **passed**.
- API health check: **passed**.
- Browser screenshots: **23 captured**.
- All required pages and major user flows were exercised.

---

## 🔗 GitHub

Repository: `CodeAlpha_SocialMediaPlatform`

```text
https://github.com/ajaymanikandanoff/CodeAlpha_SocialMediaPlatform
```
