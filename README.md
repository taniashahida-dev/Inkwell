# Inkwell — Full-Stack Blog Web Application

A modern, responsive full-stack editorial blog application built with **Django REST Framework** (backend) and **React + TypeScript + Vite + Tailwind CSS** (frontend).

Inkwell uses a clean, flat editorial design system with **zero gradients**, warm paper surfaces, crisp hairline borders, and balanced serif/sans-serif typography across desktop, tablet, and mobile screens.

---

## Live Demo

- **Frontend (Vercel):** [https://inkwell-ruby-gamma.vercel.app](https://inkwell-ruby-gamma.vercel.app)
- **Backend API (Render):** [https://inkwell-q4nk.onrender.com/api/](https://inkwell-q4nk.onrender.com/api/)
- **API Health Check:** [https://inkwell-q4nk.onrender.com/api/health/](https://inkwell-q4nk.onrender.com/api/health/)
- **Repository:** [https://github.com/taniashahida-dev/InkWell](https://github.com/taniashahida-dev/InkWell)

### Demo Account

Use these credentials to test creating, editing, and deleting posts (or click **Use Demo** on the Sign In page):

| Field | Value |
|-------|-------|
| **Username** | `demo` |
| **Password** | `DemoPass123!` |

> **Note:** The backend runs on Render's free tier, so the first request after inactivity may take 30–50 seconds to wake up.

---

## Features

- **Complete CRUD for Blog Posts:** Create, read, update, and delete articles with clean validation and instant feedback.
- **JWT Authentication & Authorization:**
  - Register, sign in (with username or email), and sign out with token blacklisting.
  - Automatic silent single-flight JWT access token refresh on `401 Unauthorized`.
  - Object-level permissions: anyone can read posts, authenticated users can publish, and only the post author or staff can edit/delete.
- **Discovery & Reading Experience:**
  - Debounced live search across title, content, category, and author.
  - Category filter pills with live post counts.
  - Sorting (`Newest first`, `Oldest first`, `Recently updated`, `Title A–Z`) and pagination.
  - Server-computed article excerpts, word counts, and estimated reading times.
  - Copy article link button with toast notifications.
- **Distraction-Free Post Editor:**
  - Unified Create/Edit workflow with **Write** and **Preview** tabs.
  - Title character counter, live word count, reading time estimate, and quick-pick category chips.
  - Client-side and Django DRF field-level error display.
- **Author Workspace (`/my-posts`):**
  - Manage personal published articles with summary stats (total posts, total words, topics covered) and quick View/Edit/Delete actions.
- **Responsive Flat UI/UX:**
  - Solid flat color palette (`#FAF9F6` canvas, `#FFFFFF` cards, `#18181B` ink, `#14532D` forest green accent, `#B91C1C` danger).
  - 1-column mobile, 2-column tablet, and 3-column desktop grids with a featured latest post card.
  - Loading skeletons, accessible delete confirmation modal, empty states, error/retry banners, and mobile drawer navigation.
- **Legacy Django Templates Preserved:** The original Django HTML views and `/admin/` panel remain intact alongside `/api/`.

---

## Tech Stack

| Layer | Technologies |
|-------|--------------|
| **Backend** | Python 3.14, Django 6.0.2, Django REST Framework, SimpleJWT (with refresh rotation & blacklist), `django-cors-headers`, WhiteNoise, Gunicorn, SQLite |
| **Frontend** | React 19, TypeScript, Vite 6, Tailwind CSS v4, React Router v7, Lucide React |
| **Typography** | Newsreader (editorial headings) & Inter (UI and body) |
| **Deployment** | Vercel (Frontend), Render (Backend) |

---

## Project Structure

```text
InkWell/
├── config/                     # Django project configuration
│   ├── settings.py             # Env-driven Django, DRF, JWT & CORS settings
│   ├── urls.py                 # Admin, /api/, and core template routes
│   ├── asgi.py
│   └── wsgi.py
├── core/                       # Django blog app
│   ├── management/commands/
│   │   └── seed_blog.py        # Idempotent sample authors & posts seeder
│   ├── migrations/             # Database migrations
│   ├── templates/core/         # Original Django HTML templates
│   ├── admin.py                # Django admin registration
│   ├── api_urls.py             # REST API route definitions
│   ├── api_views.py            # API views, filtering, pagination & auth
│   ├── forms.py                # Django ModelForm
│   ├── models.py               # Post model (title, content, category, author, timestamps)
│   ├── permissions.py          # IsAuthorOrStaffOrReadOnly permission
│   ├── serializers.py          # DRF serializers & validation
│   ├── tests.py                # Automated API test suite (8 tests)
│   ├── urls.py                 # Template URL routes
│   └── views.py                # Template class-based views
├── frontend/                   # React + Vite + TypeScript frontend
│   ├── src/
│   │   ├── api/client.ts       # Fetch API client with auto JWT refresh
│   │   ├── components/         # Navbar, Footer, PostCard, Modal, Pagination, etc.
│   │   ├── context/            # AuthContext & ToastContext
│   │   ├── pages/              # Home, PostDetail, PostEditor, MyPosts, Login, Register, 404
│   │   ├── types/blog.ts       # TypeScript interfaces
│   │   ├── utils/format.ts     # Dates, avatars, category colors, word counts
│   │   ├── App.tsx             # Route definitions
│   │   ├── index.css           # Tailwind v4 theme & flat palette tokens
│   │   └── main.tsx            # Entry point
│   ├── .env.example            # Frontend env template
│   ├── index.html
│   ├── package.json
│   ├── vercel.json             # SPA rewrite config for Vercel
│   └── vite.config.ts          # Dev server proxy (/api -> localhost:8000)
├── manage.py
├── requirements.txt
└── README.md
```

---

## REST API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/health/` | Public | Health check endpoint |
| `GET` | `/api/posts/` | Public | List posts (`?search=`, `?category=`, `?ordering=`, `?mine=true`, `?page=`, `?page_size=`) |
| `POST` | `/api/posts/` | Bearer JWT | Create a new blog post |
| `GET` | `/api/posts/<id>/` | Public | Retrieve single post details |
| `PUT` / `PATCH` | `/api/posts/<id>/` | Owner / Staff | Update a blog post |
| `DELETE` | `/api/posts/<id>/` | Owner / Staff | Delete a blog post |
| `GET` | `/api/categories/` | Public | List distinct categories with post counts |
| `POST` | `/api/auth/register/` | Public | Register user & return JWT tokens |
| `POST` | `/api/auth/login/` | Public | Sign in (username or email) & return JWT tokens |
| `POST` | `/api/auth/refresh/` | Public | Rotate refresh token & issue new access token |
| `POST` | `/api/auth/logout/` | Public | Blacklist refresh token & sign out |
| `GET` | `/api/auth/me/` | Bearer JWT | Retrieve current user profile |

---

## Local Development Setup

### Prerequisites

- **Python 3.12+** (tested on Python 3.14)
- **Node.js 20+** and **npm**

### 1. Clone the Repository

```bash
git clone https://github.com/taniashahida-dev/InkWell.git
cd InkWell
```

### 2. Run the Django Backend

**Windows (PowerShell):**

```powershell
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_blog
python manage.py runserver 8000
```

**macOS / Linux:**

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_blog
python manage.py runserver 8000
```

The backend API runs at `http://127.0.0.1:8000/api/`.

### 3. Run the React Frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Visit `http://localhost:5173`. Vite automatically proxies `/api/*` requests to `http://127.0.0.1:8000`.

---

## Environment Variables

### Backend (Django / Render)

| Variable | Description | Default |
|----------|-------------|---------|
| `DJANGO_SECRET_KEY` | Secret key for Django signing | Dev insecure key (override in production) |
| `DJANGO_DEBUG` | Enable debug mode (`True` / `False`) | `True` |
| `DJANGO_ALLOWED_HOSTS` | Comma-separated allowed hosts | `*` |
| `CORS_ALLOWED_ORIGINS` | Comma-separated allowed frontend origins | `http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000,http://127.0.0.1:3000` |

### Frontend (Vite / Vercel)

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_BASE_URL` | Base URL for the deployed Django API (set as **Config**, not Secret, in Vercel) | `https://inkwell-q4nk.onrender.com/api` |

---

## Testing & Production Build

### Backend Tests

```bash
python manage.py check
python manage.py test core
```

The test suite covers health checks, public reading, search/category filtering, authentication guards, full CRUD with ownership enforcement, `mine=true` filtering, validation errors, and the complete register/login/me/refresh/logout flow.

### Frontend Build

```bash
cd frontend
npm run build
```

---

## Deployment Overview

### Backend on Render

- **Build Command:**
  ```bash
  pip install -r requirements.txt && python manage.py collectstatic --noinput && python manage.py migrate && python manage.py seed_blog
  ```
- **Start Command:**
  ```bash
  gunicorn config.wsgi:application
  ```
- **Environment Variables:** Set `DJANGO_DEBUG=False`, a strong `DJANGO_SECRET_KEY`, `DJANGO_ALLOWED_HOSTS=.onrender.com`, and `CORS_ALLOWED_ORIGINS=https://<your-app>.vercel.app`.

### Frontend on Vercel

- **Framework Preset:** `Vite`
- **Root Directory:** `frontend`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **SPA Routing:** Handled by `frontend/vercel.json`.
- **Environment Variable:** Add `VITE_API_BASE_URL` (type: **Config**) pointing to `https://<your-render-service>.onrender.com/api`, then redeploy.

> **Database Note:** SQLite is ideal for local development and demos, but on ephemeral free hosting tiers data can reset on redeploy. For permanent production storage, connect a managed PostgreSQL database (such as Render PostgreSQL or Neon).

---

## License

This project is open source and available for learning and portfolio use.
