# Team Task Manager

A full-stack MERN learning project for creating, assigning, tracking and managing team tasks. The dashboard provides completion statistics, search, and status and priority filters.

## Features

- Create, retrieve, edit and delete tasks
- Assign tasks to team members by name, set priorities and due dates
- Update status (Pending, In Progress, Completed)
- Dashboard counts and overall completion percentage calculated from the current task list
- Client-side search and combined status/priority filters
- Responsive Bootstrap task cards and a reusable create/edit form
- Mongoose validation, environment-based database connection and JSON REST responses

## Technology stack

React, Vite, Bootstrap, Axios, Node.js, Express, MongoDB and Mongoose.

## Architecture

```text
React components / Dashboard
        ↓ Axios HTTP requests
Express routes → task controller → Mongoose Task model
        ↓
MongoDB (task_manager database, tasks collection)
```

```text
task-manager/
├── backend/
│   ├── config/db.js
│   ├── controllers/taskController.js
│   ├── models/Task.js
│   ├── routes/taskRoutes.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/Dashboard.jsx
│   │   ├── services/taskService.js
│   │   └── App.jsx
│   └── package.json
└── .gitignore
```

## Local setup

Prerequisites: Node.js 22.12+ on the 22.x line (or a compatible newer supported Node release), npm and an accessible MongoDB deployment. For Atlas, configure a database user and permit the development machine's IP address.

1. Clone or extract the repository and open its root folder.
2. Open a terminal in `backend` and run `npm ci`.
3. Copy `backend/.env.example` to `backend/.env` and fill in the actual URI locally:

   ```dotenv
   PORT=5000
   MONGO_URI=mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@YOUR_CLUSTER.mongodb.net/
   ```

   The backend explicitly selects `task_manager`. Never commit credentials.
4. Start the backend:

   ```bash
   npm run dev
   ```

5. Open a second terminal in `frontend` and run:

   ```bash
   npm ci
   npm run dev
   ```

6. Open http://localhost:5173. The API runs on http://localhost:5000 by default. The current source uses these fixed development URLs, so keep the default ports when running locally.

To generate the frontend production bundle, run `npm run build` in `frontend`. Deployment also requires configuring the API URL and allowed frontend origin for the target environment.

## API reference

Base URL: `http://localhost:5000/api/tasks`

| Method | Path | Description |
| --- | --- | --- |
| GET | `/` | Retrieve all tasks, newest first |
| GET | `/:id` | Retrieve one task |
| POST | `/` | Create a task |
| PUT | `/:id` | Update editable task fields |
| PATCH | `/:id/status` | Update status only |
| DELETE | `/:id` | Permanently delete a task |

Example POST request with `Content-Type: application/json`:

```json
{
  "title": "Design dashboard UI",
  "description": "Implement dashboard using React and Bootstrap",
  "assignedTo": "Demo user",
  "priority": "High",
  "dueDate": "2027-01-15"
}
```

The title is required (maximum 150 characters). Priority defaults to Medium, status to Pending, and the optional due date to null. MongoDB generates an ObjectId; Mongoose maintains creation and update timestamps. Creation returns HTTP 201; successful retrieval, update and deletion return HTTP 200. Invalid IDs and supported validation errors return HTTP 400; missing tasks return HTTP 404.

## Manual testing

- Create a task, reload the page and verify it persists.
- Edit a task, change its status, and verify counters update.
- Delete a temporary task and verify it remains absent after reload.
- Combine search, status and priority filters; reset them.
- Check empty lists, invalid IDs, missing title and invalid priority.
- Test the layout on desktop and mobile.

The current project does not include an automated test suite.

## Scope and future improvements

This is a **local learning demo**, not a production multi-tenant system. Assignment uses names rather than authenticated user accounts. Deletion is permanent. Tasks are currently loaded in full and filtered client-side. The PUT endpoint updates supplied fields rather than implementing full replacement.

Future improvements: consistent request validation and error middleware, automated tests, configurable API URL and CORS origin, authentication and per-user authorization before public deployment, server-side filtering/pagination with appropriate indexes, and protection against concurrent conflicting edits.

## Author

Prashant Sharma — MERN learning and portfolio project.
