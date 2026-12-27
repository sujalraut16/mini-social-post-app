# Mini Social Post App

A small social feed where users sign up, share text or image posts, and like and comment on each other’s posts. Built for the 3W Business Full Stack Internship, Round 1, with a UI inspired by the TaskPlanet Social page.

## Live demo

- App: https://mini-social-post-app-mu.vercel.app
- API health check: https://mini-social-post-app-6p3z.onrender.com/api/health

The backend runs on Render’s free plan, so the first request can take up to a minute.

## Features

- Signup and login with email and password (bcrypt hashing, JWT sessions of 7 days)
- Posts with text, an image, or both, with image preview and removal
- Images up to 5 MB (JPG, PNG, WEBP, GIF), stored on Cloudinary
- Public feed, newest first, 10 posts per page with “Load more”
- Like and unlike, one like per user
- Comments with username and time
- Responsive layout built with Material UI

## Tech stack

| Part | Technology |
|---|---|
| Frontend | React, Vite, Material UI, React Router, Axios |
| Backend | Node.js, Express, Multer |
| Database | MongoDB Atlas, Mongoose |
| Hosting | Vercel (frontend), Render (backend) |

## Project structure

```
frontend/src/
  pages/         Login/signup and feed
  components/    Create post and post card
  api.js         API client that attaches the login token
backend/
  models/        User and Post schemas
  controllers/   Request logic
  routes/        API endpoints
  middleware/    JWT check
  server.js      App entry point
```

## Database

Only two collections are used.

**users:** `username`, `email`, `passwordHash`, timestamps

**posts:** `userId`, `username`, `text`, `imageUrl`, `likes[]` (`userId`, `username`), `comments[]` (`userId`, `username`, `text`, `createdAt`), timestamps

Likes and comments are embedded in the post, so the feed needs one query. A like is added only if the user is not already in the list.

## API

| Method | Endpoint | Login needed | Purpose |
|---|---|---|---|
| GET | `/api/health` | No | Server status |
| POST | `/api/auth/register` | No | Create account |
| POST | `/api/auth/login` | No | Log in |
| GET | `/api/auth/me` | Yes | Current user |
| GET | `/api/posts?page=1` | No | Feed |
| POST | `/api/posts` | Yes | Create post (`text`, `image`) |
| POST | `/api/posts/:id/like` | Yes | Like |
| DELETE | `/api/posts/:id/like` | Yes | Unlike |
| POST | `/api/posts/:id/comments` | Yes | Add comment |

Protected requests send `Authorization: Bearer <token>`.

## Run locally

You need Node.js 20.19+ or 22.12+, a MongoDB Atlas cluster and a Cloudinary account.

```bash
git clone https://github.com/sujalraut16/mini-social-post-app.git
cd mini-social-post-app
```

**Backend:** copy `backend/.env.example` to `backend/.env` and fill it in.

```bash
cd backend
npm install
npm run dev
```

**Frontend:** in a second terminal, copy `frontend/.env.example` to `frontend/.env`.

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

## Environment variables

| File | Variable | Purpose |
|---|---|---|
| backend | `PORT` | Local port (5000) |
| backend | `MONGODB_URI` | Atlas connection string |
| backend | `JWT_SECRET` | Signs login tokens |
| backend | `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Image uploads |
| frontend | `VITE_API_URL` | API address, ending in `/api` |

## Possible improvements

- Edit and delete posts
- Automated tests
- Restrict CORS to the frontend domain
- Rate limiting on login and signup
