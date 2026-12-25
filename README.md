# Team Task Manager — MERN V2

A full-stack portfolio and learning project for creating, tracking, and managing personal tasks. It demonstrates REST API development, MongoDB data modelling, authentication, ownership-based authorization, and React state management.

## Features

- Register and log in using email and password.
- bcrypt password hashing and short-lived signed JWTs (15 minutes).
- Protected REST endpoints and user-specific task lists.
- Create, view, edit, delete, and update task status.
- Priorities, due dates, and an assignee-name field.
- Dashboard counts, completion percentage, search, and status/priority filters.
- Reusable Bootstrap components and a shared create/edit form.
- React Router, Context API, and centralized Axios interceptors.

The assignee is a text label, not a shared workspace or a permission grant. Tasks belong to their creator.

## Technology stack

| Frontend | Backend | Database |
|---|---|---|
| React, Vite, Bootstrap, Axios, React Router | Node.js, Express, Mongoose, bcryptjs, jsonwebtoken, dotenv, cors | MongoDB / MongoDB Atlas |

## Architecture

```text
React UI → taskService / AuthProvider → Axios instance
             ↓ HTTP + Bearer JWT
Express auth routes → authController → User model
Express task routes → protect middleware → taskController → Task model
             ↓
MongoDB: task_manager (users, tasks)
```

## Project structure

```text
task-manager/
├── backend/
│   ├── config/db.js
│   ├── controllers/{authController,taskController}.js
│   ├── middleware/authMiddleware.js
│   ├── models/{User,Task}.js
│   ├── routes/{authRoutes,taskRoutes}.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

## Local setup

Prerequisites: compatible supported Node.js release (Node 22.12+ on the 22.x line or Node 24, subject to package engine requirements), npm, and MongoDB. For Atlas, create a database user and allow your development machine's IP address.

### Backend

From the repository root:

```bash
cd backend
npm ci
```

Copy `.env.example` to `.env`. Configure the following locally:

```dotenv
PORT=5000
MONGO_URI=mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@YOUR_CLUSTER.mongodb.net/
JWT_SECRET=replace_with_generated_secret
CLIENT_ORIGINS=http://localhost:5173,http://localhost:4173
```

Generate a random secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Paste the generated value into the backend `.env` only. Never commit it or the MongoDB credentials. The server checks that the JWT secret is present and at least 32 bytes long before connecting to MongoDB. The backend explicitly selects the `task_manager` database.

`CLIENT_ORIGINS` is a comma-separated list of permitted frontend origins. Change it to match the frontend URL when deploying.

```bash
npm run dev
```

Backend: http://localhost:5000

### Frontend

Open a separate terminal at the project root:

```bash
cd frontend
npm ci
```

Copy `.env.example` to `.env` (optional for default local URLs):

```dotenv
VITE_API_URL=http://localhost:5000/api
```

```bash
npm run dev
```

Open http://localhost:5173. Register, log in, and create a task. The example `CLIENT_ORIGINS` configuration permits both the development server (port 5173) and the local production preview (port 4173). If either server uses a different port, update the allowed origins and restart the backend. Vite's preview is for local verification, not a production server.

## API reference

Base URL: `http://localhost:5000/api`

| Method | Path | Authentication | Result |
|---|---|---|---|
| POST | /auth/register | Public | Register user (201) |
| POST | /auth/login | Public | Sign in (200) |
| GET | /tasks | Bearer JWT | List own tasks (200) |
| GET | /tasks/:id | Bearer JWT | Retrieve own task (200) |
| POST | /tasks | Bearer JWT | Create own task (201) |
| PUT | /tasks/:id | Bearer JWT | Edit own task (200) |
| PATCH | /tasks/:id/status | Bearer JWT | Change own task status (200) |
| DELETE | /tasks/:id | Bearer JWT | Delete own task (200) |

### Register

```json
{
  "name": "Demo User",
  "email": "demo@example.com",
  "password": "ReplaceWithUniqueDemoPassword!"
}
```

Passwords must have at least 15 Unicode code points and at most 72 UTF-8 bytes. The API normalizes emails and rejects duplicate registrations (409). Use a unique throwaway password for local demos.

### Login

```json
{
  "email": "demo@example.com",
  "password": "ReplaceWithUniqueDemoPassword!"
}
```

The response includes `data.token` and `data.user`. The password hash is not included. Send the token to task endpoints using:

```text
Authorization: Bearer YOUR_ACCESS_TOKEN
Content-Type: application/json
```

### Create task

```json
{
  "title": "Design dashboard UI",
  "description": "Implement a responsive dashboard",
  "assignedTo": "Demo User",
  "priority": "High",
  "dueDate": "2027-01-15"
}
```

Title is required (maximum 150 characters). Priority is Low, Medium, or High (default Medium). Status is Pending, In Progress, or Completed (default Pending). The optional due date defaults to null. The backend derives `createdBy` from the verified JWT, not the request body.

### Update status

```json
{
  "status": "Completed"
}
```

JSON responses include a `success` flag and message; successful create/read/update responses also include data. Expected errors: 400 for invalid input, 401 for invalid/missing credentials, 404 for missing or inaccessible tasks, and 409 for duplicate emails.

## Validation and testing

```bash
cd frontend
npm run lint
npm run build
npm run preview
```

An earlier V2 frontend build and lint check passed (0 warnings and 0 errors; 96 modules transformed). Rerun both commands after the latest changes. Backend JavaScript syntax and four isolated ownership-update controller checks passed during review using a mocked model; these checks are not a committed automated test suite or a live database integration test. The backend's npm test script remains a placeholder.

Manual acceptance tests before publishing:

- Register two demo users; reject invalid input and duplicate email.
- Log in successfully; reject incorrect credentials and missing/invalid/expired JWTs.
- With each user, create and list only their tasks.
- Update, change status, and delete an owned task.
- Attempt to read, update, change status, and delete user B's task with user A's JWT; expect 404 and verify it remains unchanged.
- Check filters, completion counters, loading, empty and error states.
- Verify logout, refresh and expired-token behavior.

## Security and known limitations

This is a local portfolio demo, not a production-ready multi-tenant system.

- Passwords are hashed using bcrypt with cost 12; password hashes are excluded from public user responses.
- JWTs are signed using HS256 and verified by backend middleware with an explicit algorithm allowlist and expiration checks.
- Task reads, updates, status changes and deletions are scoped to the authenticated owner's ID. Both update methods use `findOneAndUpdate()` with the task ID and owner in the same filter.
- Task ownership is set from the verified token, not accepted from the client. Editable fields are explicitly selected.
- The JWT secret is validated during server startup, and allowed frontend origins are environment-configurable.
- Frontend route protection controls navigation; backend middleware and database filters enforce access.

Repeat the two-user integration tests after changing the backend. Do not expose the application to the public as a production service without additional security hardening.

JWTs are kept in memory, so refreshing the browser requires login again. Logout clears the local session, but issued tokens are not revoked before expiry. Existing V1 tasks without an owner are not visible in V2. Task listing and search are currently unpaginated and client-filtered. Additional limitations: no server-side token revocation, no role-based access control or shared team workspaces, and no login rate limiting.

## Future enhancements

- Login rate limiting and stronger input validation.
- Centralized API error handling and automated integration tests.
- Server-side search, filtering, pagination and compound indexes.
- Role-based access control and team workspaces.
- Secure persistent sessions and production HTTPS configuration.
- Docker, CI/CD and cloud deployment.

## Author

Prashant Sharma — MERN learning and portfolio project.
