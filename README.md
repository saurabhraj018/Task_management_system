# Task Manager

Full-stack task management app — Node.js + Next.js (Track A).

## Project Structure

```
task-manager/
  backend/    Node.js + TypeScript + Prisma + SQLite
  frontend/   Next.js 14 + TypeScript + Tailwind + TanStack Query
```

## Getting Started

### 1. Backend

```bash
cd backend

# Install dependencies
npm install

# Generate Prisma client + run migration (creates dev.db)
npx prisma generate
npx prisma migrate dev --name init

# Start dev server (http://localhost:4000)
npm run dev
```

### 2. Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start dev server (http://localhost:3000)
npm run dev
```

Open http://localhost:3000 — register an account and start managing tasks.

## API Endpoints

### Auth
| Method | Path | Description |
|--------|------|-------------|
| POST | /auth/register | Register new user |
| POST | /auth/login | Login |
| POST | /auth/refresh | Refresh access token (uses httpOnly cookie) |
| POST | /auth/logout | Logout |

### Tasks (all protected — require Bearer token)
| Method | Path | Description |
|--------|------|-------------|
| GET | /tasks | List tasks (pagination, filter, search) |
| POST | /tasks | Create task |
| GET | /tasks/:id | Get single task |
| PATCH | /tasks/:id | Update task |
| DELETE | /tasks/:id | Delete task |
| PATCH | /tasks/:id/toggle | Toggle task status |

### GET /tasks query params
- `page` — page number (default: 1)
- `limit` — items per page (default: 10, max: 50)
- `status` — filter by `PENDING`, `IN_PROGRESS`, or `DONE`
- `search` — search by title

## Environment Variables

### Backend (.env)
```
DATABASE_URL="file:./dev.db"
ACCESS_TOKEN_SECRET="change-this"
REFRESH_TOKEN_SECRET="change-this"
ACCESS_TOKEN_EXPIRES_IN="15m"
REFRESH_TOKEN_EXPIRES_IN="7d"
PORT=4000
FRONTEND_URL="http://localhost:3000"
```

### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=http://localhost:4000
```
