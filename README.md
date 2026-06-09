# Task Manager API

Scalable REST API with JWT Authentication, Role-Based Access Control (RBAC), and Task CRUD — built with Node.js, Express, and PostgreSQL.

---

## Tech Stack

- **Backend** — Node.js + Express.js
- **Database** — PostgreSQL
- **Auth** — JWT (jsonwebtoken) + bcryptjs
- **Validation** — express-validator
- **Docs** — Swagger (OpenAPI 3.0)

---

## Project Structure

```
backend-task/
├── src/
│   ├── config/
│   │   ├── db.js          # PostgreSQL connection pool
│   │   └── swagger.js     # Swagger/OpenAPI config
│   ├── controllers/
│   │   ├── authController.js   # Register, login, getMe
│   │   └── taskController.js   # Task CRUD + admin endpoints
│   ├── middleware/
│   │   ├── auth.js             # JWT authenticate + authorize
│   │   └── errorHandler.js     # Validation + global error handler
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── taskRoutes.js
│   ├── validators/
│   │   ├── authValidators.js
│   │   └── taskValidators.js
│   └── index.js           # App entry point
├── frontend/
│   └── index.html         # Single-file React-free UI
├── schema.sql             # PostgreSQL schema
├── postman_collection.json
├── Dockerfile
├── .env.example
└── README.md
```

---

## Local Setup

### 1. Prerequisites

- Node.js 18+
- PostgreSQL 14+

### 2. Clone & install

```bash
git clone https://github.com/YOUR_USERNAME/backend-task.git
cd backend-task
npm install
```

### 3. Configure environment

```bash
cp .env.example .env
```

Edit `.env` with your PostgreSQL credentials:

```
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=taskdb
DB_USER=postgres
DB_PASSWORD=yourpassword
JWT_SECRET=change_this_to_a_long_random_string
JWT_EXPIRES_IN=7d
```

### 4. Create the database

```bash
psql -U postgres -c "CREATE DATABASE taskdb;"
psql -U postgres -d taskdb -f schema.sql
```

### 5. Start the server

```bash
npm run dev    # development (nodemon)
npm start      # production
```

Server runs at **http://localhost:5000**

---

## API Documentation

Swagger UI: **http://localhost:5000/api-docs**

### Endpoints

| Method | Path | Auth | Role | Description |
|--------|------|------|------|-------------|
| POST | `/api/v1/auth/register` | ❌ | any | Register new user |
| POST | `/api/v1/auth/login` | ❌ | any | Login, receive JWT |
| GET | `/api/v1/auth/me` | ✅ | any | Get own profile |
| GET | `/api/v1/tasks` | ✅ | any | Get tasks (own / all for admin) |
| GET | `/api/v1/tasks/:id` | ✅ | any | Get single task |
| POST | `/api/v1/tasks` | ✅ | any | Create task |
| PUT | `/api/v1/tasks/:id` | ✅ | any | Update task |
| DELETE | `/api/v1/tasks/:id` | ✅ | any | Delete task |
| GET | `/api/v1/tasks/admin/users` | ✅ | admin | List all users |
| GET | `/health` | ❌ | any | Health check |

### Example: Register

```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice","email":"alice@example.com","password":"secret123","role":"user"}'
```

### Example: Login

```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alice@example.com","password":"secret123"}'
```

### Example: Create Task (with token)

```bash
curl -X POST http://localhost:5000/api/v1/tasks \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Build API","status":"in_progress"}'
```

---

## Frontend

Open `frontend/index.html` directly in your browser — no build step needed.

Features:
- Register / Login
- JWT stored in localStorage
- Dashboard with task CRUD
- Admin sees all tasks + owner names
- Success/error messages on every action

---

## Docker

```bash
# Build
docker build -t backend-task .

# Run (requires external PostgreSQL — set env vars)
docker run -p 5000:5000 \
  -e DB_HOST=host.docker.internal \
  -e DB_PORT=5432 \
  -e DB_NAME=taskdb \
  -e DB_USER=postgres \
  -e DB_PASSWORD=yourpassword \
  -e JWT_SECRET=your_secret \
  backend-task
```

---

## Postman

Import `postman_collection.json` into Postman.
The Login request auto-saves the JWT token into a collection variable — all other requests use it automatically.

---

## Database Schema

```sql
users  (id, name, email, password, role, created_at)
tasks  (id, title, description, status, user_id → users.id, created_at, updated_at)
```

- `role`: `user` | `admin`
- `status`: `pending` | `in_progress` | `done`
- `updated_at` auto-updates via PostgreSQL trigger

---

## Scalability Notes

**Current architecture** handles hundreds of concurrent users with a connection pool.

**To scale further:**

1. **Caching** — Add Redis to cache GET `/tasks` responses; invalidate on write
2. **Microservices** — Split auth service and task service into separate deployments behind an API gateway (e.g. Kong, Nginx)
3. **Load balancing** — Run multiple Node.js instances behind Nginx or AWS ALB; Node is stateless so horizontal scaling is trivial
4. **Database** — Add read replicas for GET-heavy workloads; use connection pooling via PgBouncer
5. **Queue** — For notifications or heavy processing, add a job queue (Bull + Redis)
6. **Containerisation** — Kubernetes deployment with auto-scaling based on CPU/memory metrics

The project structure (config / controllers / routes / validators / middleware) is modular — adding new entities (e.g. projects, comments) requires only new files in each folder, no changes to existing code.
