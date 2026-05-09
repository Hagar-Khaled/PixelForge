# PixelForge

A full-stack image filter application that transforms your photos into stunning artworks using computer vision techniques. Built with a **FastAPI** backend for real-time image processing and a **React + TypeScript** frontend with a mobile-first design.

![Languages](https://img.shields.io/badge/TypeScript-63%25-3178C6?style=flat-square)
![Languages](https://img.shields.io/badge/Python-28%25-3776AB?style=flat-square)
![Languages](https://img.shields.io/badge/CSS-9%25-1572B6?style=flat-square)
![Framework](https://img.shields.io/badge/FastAPI-0.111-009688?style=flat-square)
![Framework](https://img.shields.io/badge/React-19.2-61DAFB?style=flat-square)
![Framework](https://img.shields.io/badge/Vite-7.3-646CFF?style=flat-square)
![Framework](https://img.shields.io/badge/Tailwind_CSS-4.1-38B2AC?style=flat-square)

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Running the App](#running-the-app)
- [API Reference](#api-reference)
  - [Image Filters](#image-filters)
  - [Authentication](#authentication)
  - [User Management](#user-management)
  - [Images Gallery](#images-gallery)
- [Available Filters](#available-filters)
- [Architecture](#architecture)
- [Contributing](#contributing)
- [License](#license)

---

## Overview

PixelForge is a creative image processing platform that lets users capture or upload photos and apply a variety of artistic filters in real time. The application supports both **web-based image upload** and **live camera capture**, processes images entirely on the server using custom computer vision algorithms, and provides a polished gallery experience for managing your filtered creations.

The backend is powered by **FastAPI** and leverages custom-built image processing pipelines (implemented from scratch without external CV libraries) to deliver filters such as cartoon, watercolor, pop art, retro, ASCII art, and more. The frontend is a mobile-first **React 19** SPA built with **Vite** and styled with **Tailwind CSS 4**, featuring user authentication, profile management, and a discovery feed.

---

## Features

### Image Processing
- **6 Artistic Filters** - Apply cartoon, watercolor, pop art, retro, black & white, and ASCII art 
- **Real-Time Processing** - Server-side image processing with base64 and multipart file upload support
- **Custom CV Engine** - Hand-crafted image processing algorithms (no OpenCV dependency)
- **ASCII Art Export** - Convert images to text-based ASCII art with configurable output width

### User System
- **JWT Authentication** - Secure access/refresh token-based authentication with password hashing (passlib + bcrypt)
- **User Profiles** - Customizable display names, bios, and avatar images
- **Persistent Settings** - Per-user JSON settings storage
- **Image Gallery** - Save, browse, update, and delete your filtered artworks
- **Audit Logging** - Comprehensive event logging for user actions with IP and user-agent tracking

### Frontend
- **Mobile-First Design** - Responsive layout with bottom navigation optimized for mobile screens
- **Live Camera Capture** - Real-time camera access for instant photo capture and filtering
- **Discovery Feed** - Browse and explore filtered images
- **Sign In / Sign Up** - Full authentication flow with email validation

---

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | React 19 + TypeScript | UI framework |
| **Styling** | Tailwind CSS 4 | Utility-first CSS |
| **Build Tool** | Vite 7 | Fast dev server & bundler |
| **Backend** | FastAPI 0.111 | REST API framework |
| **Database** | SQLAlchemy 2.0 + SQLite | ORM & data persistence |
| **Auth** | python-jose + passlib | JWT tokens & password hashing |
| **Image Processing** | Pillow + NumPy (custom) | Image I/O & pixel manipulation |
| **Validation** | Pydantic v2 | Request/response schema validation |

---

## Project Structure

```
PixelForge/
├── api/                          # Backend API layer
│   ├── __init__.py
│   └── routers/                  # FastAPI route handlers
│       ├── __init__.py
│       ├── auth.py               # Auth endpoints (signup, login, refresh, logout)
│       ├── health.py             # Health check endpoint
│       ├── images.py             # Saved images CRUD endpoints
│       ├── profiles.py           # User profile management
│       ├── settings.py           # User settings management
│       └── users.py              # User account management
├── core/                         # Core image processing engine
│   ├── io_handler.py             # Base64/NumPy matrix conversion utilities
│   ├── math_utils.py             # Mathematical helper functions
│   └── primitives.py             # Core image manipulation primitives
├── filters/                      # Image filter implementations
│   ├── ascii_art.py              # ASCII art text conversion filter
│   ├── black_and_white.py        # Grayscale filter
│   ├── cartoon.py                # Cartoon effect filter
│   ├── pencil_sketch.py          # Pencil sketch filter (under construction)
│   ├── pop_art.py                # Pop art effect filter
│   ├── retro.py                  # Retro/vintage effect filter
│   └── watercolor.py             # Watercolor painting effect filter
├── src/                          # Frontend React source
│   ├── api/                      # Frontend API client modules
│   ├── components/               # Shared React components
│   │   └── BottomNav.tsx         # Mobile bottom navigation bar
│   ├── pages/                    # Page-level React components
│   │   ├── Camera.tsx            # Camera capture & filter application page
│   │   ├── Discover.tsx          # Image discovery feed
│   │   ├── Profile.tsx           # User profile & gallery management
│   │   ├── SignIn.tsx            # Login page
│   │   └── SignUp.tsx            # Registration page
│   ├── utils/                    # Frontend utility functions
│   ├── App.tsx                   # Root application component with routing
│   ├── index.css                 # Global styles (Tailwind)
│   ├── main.tsx                  # React DOM entry point
│   └── vite-env.d.ts             # Vite type declarations
├── static/                       # Built frontend static assets
├── dist/                         # Vite production build output
├── public/                       # Public static assets
├── main.py                       # FastAPI application entry point
├── models.py                     # SQLAlchemy ORM models
├── schemas.py                    # Pydantic request/response schemas
├── database.py                   # SQLAlchemy engine & session setup
├── auth_utils.py                 # Password hashing & token utilities
├── security.py                   # Security configuration & helpers
├── audit.py                      # Audit logging utilities
├── deps.py                       # FastAPI dependency injection
├── requirements.txt              # Python dependencies
├── package.json                  # Node.js dependencies & scripts
├── vite.config.ts                # Vite build configuration
├── tsconfig.json                 # TypeScript compiler configuration
├── index.html                    # HTML entry point
├── cv.db                         # SQLite database file
└── .gitignore                    # Git ignore rules
```

---

## Getting Started

### Prerequisites

- **Python 3.10+** - Backend runtime
- **Node.js 18+** - Frontend build toolchain
- **npm** or **yarn** - Package manager

### Installation

1. **Clone the repository:**

   ```bash
   git clone https://github.com/Hagar-Khaled/PixelForge.git
   cd PixelForge
   ```

2. **Set up the Python backend:**

   ```bash
   python -m venv venv
   source venv/bin/activate        # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   ```

3. **Set up the frontend:**

   ```bash
   npm install
   ```

### Running the App

You can run the backend and frontend separately for development, or build the frontend and serve everything from FastAPI.

#### Option 1: Development Mode (Recommended)

Run the backend and frontend concurrently in separate terminals:

```bash
# Terminal 1 - Start the FastAPI backend
uvicorn main:app --reload --host 0.0.0.0 --port 8000

# Terminal 2 - Start the Vite dev server
npm run dev
```

The frontend dev server runs at `http://localhost:5173` and proxies API requests to the backend at `http://localhost:8000`.

#### Option 2: Production Mode

Build the frontend and serve everything from FastAPI:

```bash
# Build the React frontend
npm run build

# The built files are output to the static/ directory
# Start the FastAPI server (it serves static/index.html at the root)
uvicorn main:app --host 0.0.0.0 --port 8000
```

Then open `http://localhost:8000` in your browser.

#### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `CORS_ORIGINS` | Comma-separated list of allowed CORS origins | `http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://127.0.0.1:4173` |

---

## API Reference

The API runs at `http://localhost:8000`. Interactive documentation is available at:

- **Swagger UI:** `http://localhost:8000/docs`
- **ReDoc:** `http://localhost:8000/redoc`

### Image Filters

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/filters` | List all available filter names |
| `POST` | `/apply` | Apply a filter to a base64-encoded image |
| `POST` | `/apply-file` | Apply a filter to an uploaded image file |

**Apply filter request body (`POST /apply`):**

```json
{
  "image_b64": "<base64-encoded image string>",
  "filter": "cartoon",
  "options": { "new_width": 100 }
}
```

**Response:**

```json
{
  "filter": "cartoon",
  "output_type": "image",
  "image_b64": "<base64-encoded result>"
}
```

For ASCII art, the response uses `output_type: "text"` and returns `ascii` instead of `image_b64`.

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/signup` | Register a new user account |
| `POST` | `/api/auth/login` | Authenticate and receive JWT token pair |
| `POST` | `/api/auth/refresh` | Refresh an expired access token |
| `POST` | `/api/auth/logout` | Revoke a refresh token |

### User Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/users/me` | Get the current authenticated user's info |
| `PUT` | `/api/users/me` | Update email or password |

### User Profiles

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/profiles/me` | Get the current user's profile |
| `PUT` | `/api/profiles/me` | Update display name, bio, or avatar |

### User Settings

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/settings/me` | Get the current user's settings |
| `PUT` | `/api/settings/me` | Update user settings JSON |

### Images Gallery

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/images/` | List all saved images for the current user |
| `POST` | `/api/images/` | Save a new filtered image |
| `GET` | `/api/images/{id}` | Get a specific saved image |
| `PUT` | `/api/images/{id}` | Update a saved image |
| `DELETE` | `/api/images/{id}` | Delete a saved image |

### Health Check

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | API health status check |

---

## Available Filters

| Filter | Description | Output Type |
|--------|-------------|-------------|
| `ascii_art` | Converts images into text-based ASCII art characters. Supports configurable output width. | Text |
| `black_and_white` | Transforms images into grayscale by converting each pixel to its luminance value. | Image |
| `cartoon` | Applies a cartoon-like effect with bold edges and reduced color palette for a hand-drawn look. | Image |
| `pop_art` | Creates a vibrant pop art effect inspired by Andy Warhol-style posterization with bold colors. | Image |
| `retro` | Applies a vintage/retro filter with warm color tones and film-like grain for a nostalgic feel. | Image |
| `watercolor` | Simulates a watercolor painting effect with soft color blending and brush-stroke textures. | Image |
| `pencil_sketch` | Converts images into a pencil drawing style with edge detection and shading (coming soon). | Image |

---

## Architecture

PixelForge follows a clean **separation of concerns** architecture:

```
┌─────────────────────────────────────────────────┐
│                   Browser / Client              │
│         (React SPA + Tailwind CSS 4)            │
│                                                 │
│   Camera.tsx  Discover.tsx  Profile.tsx  Auth   │
└───────────────────┬─────────────────────────────┘
                    │ HTTP / REST
                    ▼
┌─────────────────────────────────────────────────┐
│               FastAPI Backend                   │
│                                                 │
│   ┌─────────┐  ┌──────────┐  ┌───────────────┐  │
│   │  Auth   │  │  Users   │  │    Images     │  │
│   │ Router  │  │ Router   │  │    Router     │  │
│   └────┬────┘  └────┬─────┘  └──────┬────────┘  │
│        │            │               │           │
│   ┌────┴────────────┴───────────────┴────────┐  │
│   │         Services / Utils Layer           │  │
│   │  auth_utils  security  audit  deps       │  │
│   └────────────────────┬─────────────────────┘  │
│                        │                        │
│   ┌────────────────────┴─────────────────────┐  │
│   │         Image Processing Engine          │  │
│   │  core/primitives  core/io_handler        │  │
│   │  filters/* (cartoon, retro, watercolor)  │  │
│   └────────────────────┬─────────────────────┘  │
│                        │                        │
│   ┌────────────────────┴─────────────────────┐   │
│   │         Data Layer (SQLAlchemy)          │   │
│   │  User  UserProfile  Settings  SavedImage │   │
│   │  RefreshToken  AuditLog                  │   │
│   └──────────────────────────────────────────┘   │
│                        │                         │
│                   SQLite (cv.db)                 │
└──────────────────────────────────────────────────┘
```

**Key design decisions:**

- **Custom CV Engine**: All image processing is done using raw python operations defined in `core/primitives.py`, avoiding heavy dependencies like OpenCV. This keeps the application lightweight and portable.
- **Base64 Transport**: Images are transferred between frontend and backend as base64-encoded strings, simplifying the API contract and avoiding file system I/O during processing.
- **Modular Filters**: Each filter is a self-contained Python module under `filters/` with a standard `apply(matrix)` function signature, making it trivial to add new filters.
- **JWT Token Rotation**: Authentication uses access/refresh token pairs with refresh token rotation and revocation support for enhanced security.
- **SQLite by Default**: The app uses SQLite for zero-configuration local development, but can be swapped to PostgreSQL or MySQL by changing the `DATABASE_URL` in `database.py`.

---

## Contributing

Contributions are welcome! Please follow these steps:

1. **Fork** the repository
2. **Create** a feature branch: `git checkout -b feature/your-feature-name`
3. **Commit** your changes: `git commit -m "Add your feature description"`
4. **Push** to your branch: `git push origin feature/your-feature-name`
5. **Open** a Pull Request with a clear description of your changes

### Adding a New Filter

1. Create a new file in `filters/` (e.g., `filters/my_filter.py`)
2. Implement an `apply(image_matrix)` function 
3. Register the filter in the `_get_filters()` function in `main.py`:

```python
def _get_filters() -> Dict[str, FilterFunc]:
    filters: Dict[str, FilterFunc] = {
        # ... existing filters ...
        "my_filter": my_filter.apply,
    }
    return filters
```

---


