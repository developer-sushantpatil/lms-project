# LMS – Udemy-style Learning Platform

A full-stack learning management system with courses, sections, videos, progress tracking, and auto-load next video.

## Stack

- **Backend:** Node.js, Express, MySQL (mysql2), JWT (access + refresh), bcrypt
- **Frontend:** Next.js 14 (App Router), Tailwind CSS, TanStack Query
- **Database:** MySQL 8

## Quick start

### 1. Database

Create the database and apply the schema:

```bash
mysql -u root -p < schema.sql
```

Or run the contents of `schema.sql` in your MySQL client. Ensure `lms_db` exists and all tables are created.

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env: set DATABASE_URL, JWT_ACCESS_SECRET, JWT_REFRESH_SECRET
npm install
npm run dev
```

API runs at **http://localhost:4000**. Health: `GET http://localhost:4000/health`.

### 3. Frontend

```bash
cd frontend
cp .env.local.example .env.local
# Optional: set NEXT_PUBLIC_API_URL=http://localhost:4000/api (default)
npm install
npm run dev
```

App runs at **http://localhost:3000**.

## API overview

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/register` | No | Register (email, password, name) |
| POST | `/api/login` | No | Login → access_token, refresh_token |
| POST | `/api/refresh` | Refresh | New access + refresh tokens |
| POST | `/api/logout` | Refresh | Invalidate refresh token |
| GET | `/api/me` | Access | Current user |
| GET | `/api/courses` | Access | List courses (+ enrolled) |
| GET | `/api/courses/:id` | Access | Course with sections and videos |
| GET | `/api/sections/:id` | Access | Section with videos |
| GET | `/api/videos/:id` | Access | Video metadata + user progress |
| GET | `/api/videos/next?video_id=&section_id=` | Access | Next video by order_index |
| PUT / POST | `/api/progress` | Access | Upsert progress (video_id, last_watched_seconds, completed) |
| POST | `/api/enrollments` | Access | Enroll in subject (subject_id) |

Send access token: `Authorization: Bearer <access_token>`.

## Frontend flows

- **Auth:** Register/Login → tokens in sessionStorage → redirect to dashboard.
- **Dashboard:** Lists courses from `/api/courses`; “Enrolled” badge when enrolled.
- **Course page:** Path to learn (sections + videos), Enroll button, “Start first video”.
- **Video page:** HTML5 player, resume from `last_watched_seconds`, throttled progress PUT, completion → mark completed and GET next → navigate to next or show “Next video” button.

## Project layout

```
d:\courses\
├── schema.sql              # MySQL schema + seed
├── backend/
│   ├── index.js, app.js
│   ├── config/env.js
│   ├── db/connection.js, queries.js
│   ├── middleware/auth.js, validateRequest.js
│   └── routes/auth.js, courses.js, sections.js, videos.js, progress.js, enrollments.js
└── frontend/
    ├── src/app/            # App Router pages & layout
    ├── src/components/     # AuthGuard, Header, CourseSidebar
    └── src/lib/api.ts      # apiFetch, token storage, refresh
```

## Video storage

`videos.video_url` can be:

- **Option A:** External URLs (e.g. YouTube, Vimeo, S3/CloudFront).
- **Option B:** Backend static path (e.g. `/uploads/videos/...`).

The sample seed uses a public MP4 URL for testing. Replace with your own URLs or streaming setup as needed.
