# Task Tracker — Angular + MongoDB Learning Project

A small full-stack task tracker built to get hands-on with Angular and MongoDB.
The goal isn't just "make it work" — every file has comments explaining the
Angular-specific concepts as they come up, especially the ones that feel
different coming from React.

## Features

- Add tasks with an optional note; newest tasks appear first
- Check tasks off — completed tasks get a highlighter sweep and fill the progress bar
- Rename a task inline (double-click the title or use the pencil button; Enter saves, Esc cancels)
- **Completed** page to restore, rename, delete, or clear all finished tasks
- Live task counts in the header, shared across pages
- Optimistic updates: the UI changes instantly and rolls back if the server call fails
- Clear error banner with Retry when the backend is unreachable
- Light and dark themes (follows your system setting), keyboard-friendly, mobile layout

## Stack

- **Frontend:** Angular 17 (standalone components, signals), TypeScript, RxJS
- **Backend:** Node.js, Express, Mongoose (MongoDB ODM)
- **Database:** MongoDB (local or MongoDB Atlas free tier)
- **Tests:** Node's built-in `node:test` (backend), Jasmine + Karma (frontend)

## Project Structure

```
task-tracker/
├── backend/                     Express + MongoDB API
│   ├── models/Task.js           Mongoose schema (shape + validation rules)
│   ├── routes/tasks.js          REST API routes (GET/POST/PATCH/DELETE)
│   ├── app.js                   Builds the Express app (middleware + routes)
│   ├── server.js                Entry point — connects to Mongo, starts the app
│   ├── test/tasks.test.js       API integration tests
│   └── .env.example             Copy to .env and fill in your MongoDB connection string
│
└── task-tracker-frontend/       Angular app
    └── src/
        ├── styles.css                        Global design tokens (colors, light/dark theme)
        └── app/
            ├── models/task.model.ts          TypeScript interface for a Task
            ├── services/task.service.ts      Talks to the backend API (HttpClient + RxJS)
            ├── services/task.store.ts        Shared app state using signals
            ├── pipes/relative-time.pipe.ts   "Added 2 hours ago" formatting
            ├── components/
            │   ├── task-list/                "Smart" page — reads the store, handles events
            │   ├── task-item/                "Dumb" row — displays one task, emits events
            │   ├── add-task-form/            Template-driven form (ngModel)
            │   └── completed-tasks/          Second route/page
            ├── app.routes.ts                 Angular Router config (2 routes)
            ├── app.config.ts                 Registers HttpClient + Router app-wide
            └── app.component.ts/html         Root shell — header, nav + <router-outlet>
```

`*.spec.ts` files next to the code they test hold the frontend unit tests.

## Running It

### 1. Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your MongoDB connection string (see .env.example for
# instructions on local MongoDB vs. MongoDB Atlas, the free hosted option)
npm install
npm start          # or: npm run dev  (restarts on file changes)
```

You should see `Connected to MongoDB` and `Server running on http://localhost:3000`.

### 2. Frontend

In a separate terminal:

```bash
cd task-tracker-frontend
npm install
npm start          # runs ng serve
```

Open `http://localhost:4200`.

## Configuration

Set in `backend/.env` (see [backend/.env.example](backend/.env.example)):

| Variable | Purpose |
|---|---|
| `PORT` | Port the API listens on (default 3000) |
| `MONGO_URI` | MongoDB connection string |

The frontend expects the API at `http://localhost:3000/api/tasks` (set in `task.service.ts`).

## Tests

```bash
# Backend: API integration tests. Needs MongoDB running; uses a separate
# "task-tracker-test" database that is dropped afterwards.
cd backend
npm test

# Frontend: unit tests in headless Chrome (one run, no watch)
cd task-tracker-frontend
npm run test:ci    # or: npm test  (watch mode, opens a browser)
```

## API

| Method | Path | Does |
|---|---|---|
| `GET` | `/api/tasks` | List tasks, newest first |
| `GET` | `/api/tasks/:id` | Get one task |
| `POST` | `/api/tasks` | Create (`title` required, `description` optional) |
| `PATCH` | `/api/tasks/:id` | Update `title`, `description` and/or `completed` |
| `DELETE` | `/api/tasks/:id` | Delete one task |
| `DELETE` | `/api/tasks?completed=true` | Delete all completed tasks |

Malformed ids return `400`, missing tasks `404`, and validation failures
(blank title, too long) `400` with an `error` message.

## Angular Concepts This Project Covers

Every one of these shows up with an inline code comment explaining it where
it's used, but here's the map if you want to jump straight to a concept:

| Concept | Where | React equivalent (roughly) |
|---|---|---|
| Components + decorators | Every `.component.ts` | Function components |
| `@Input()` / `@Output()` | `task-item.component.ts` | Props / callback props |
| Services + Dependency Injection | `task.service.ts`, `task.store.ts` | Custom hooks / context, but more formalized |
| `providedIn: 'root'` | `task.service.ts`, `task.store.ts` | A singleton shared via Context |
| Signals (`signal`, `computed`) | `task.store.ts` | `useState` / `useMemo` |
| RxJS Observables + `.subscribe()` | `task.service.ts`, `task.store.ts` | Promises, but more powerful (streams) |
| Optimistic updates with rollback | `task.store.ts` (`toggle`, `rename`) | Same idea as React Query's `onMutate` |
| Lifecycle hooks (`ngOnInit`) | `task-list.component.ts` | `useEffect(() => {}, [])` |
| Template syntax (`*ngIf`, `*ngFor`, bindings) | All `.html` files | JSX conditionals/`.map()` |
| Two-way binding (`[(ngModel)]`) | `add-task-form`, `task-item` | Controlled inputs (`value` + `onChange`) |
| Key event filters (`(keydown.enter)`) | `task-item.component.html` | `onKeyDown` + `if (e.key === 'Enter')` |
| `@ViewChild` | `task-item.component.ts` | `useRef` |
| Pipes | `relative-time.pipe.ts` | A formatting helper called in JSX |
| Routing (`provideRouter`, `<router-outlet>`) | `app.routes.ts`, `app.component.html` | React Router |
| `trackBy` in `*ngFor` | `task-list.component.html` | The `key` prop |
| Testing with `TestBed` / `HttpTestingController` | `*.spec.ts` | React Testing Library / MSW |

## Why These Choices

- **Standalone components** (no `NgModule` boilerplate) — this is the modern
  Angular approach as of v14+, closer in spirit to how React components work,
  and what you'd actually be writing in a codebase built on Angular 14–19.
- **A signal-based store** instead of each page fetching its own data — both
  pages and the header read one source of truth, so a toggle on one page is
  reflected everywhere instantly with no event plumbing.
- **Template-driven forms** (`ngModel`) instead of Reactive Forms — simpler
  for a project this size; Reactive Forms (`FormGroup`/`FormControl`) are
  worth learning next if you want to go deeper, they're more common in
  larger production apps with complex validation.
- **Mongoose** instead of the raw MongoDB driver — this is the standard,
  idiomatic way most Node + MongoDB backends are actually built.
- **`app.js` separate from `server.js`** — tests can start the app on a
  random port against a test database without touching your dev server.
- **No test libraries added** — `node:test` and `fetch` ship with Node 18+,
  and Karma/Jasmine came with the Angular CLI.
