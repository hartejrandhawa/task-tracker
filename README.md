# Task Tracker — Angular + MongoDB Learning Project

A small full-stack task tracker built to get hands-on with Angular and MongoDB.
The goal isn't just "make it work" — every file has comments explaining the
Angular-specific concepts as they come up, especially the ones that feel
different coming from React.

## Stack

- **Frontend:** Angular 17 (standalone components), TypeScript, RxJS
- **Backend:** Node.js, Express, Mongoose (MongoDB ODM)
- **Database:** MongoDB (local or MongoDB Atlas free tier)

## Project Structure

```
task-tracker/
├── backend/                     Express + MongoDB API
│   ├── models/Task.js           Mongoose schema (defines the MongoDB document shape)
│   ├── routes/tasks.js          REST API routes (GET/POST/PATCH/DELETE)
│   ├── server.js                Entry point — connects to Mongo, starts Express
│   └── .env.example              Copy to .env and fill in your MongoDB connection string
│
└── task-tracker-frontend/       Angular app
    └── src/app/
        ├── models/task.model.ts              TypeScript interface for a Task
        ├── services/task.service.ts          Talks to the backend API (HttpClient + RxJS)
        ├── components/
        │   ├── task-list/                    "Smart" component — owns state, calls the service
        │   ├── task-item/                    "Dumb" component — displays one task, emits events
        │   ├── add-task-form/                Form using template-driven forms (ngModel)
        │   └── completed-tasks/              Second route/page
        ├── app.routes.ts                     Angular Router config (2 routes)
        ├── app.config.ts                     Registers HttpClient + Router app-wide
        └── app.component.ts/html             Root shell — nav bar + <router-outlet>
```

## Running It

### 1. Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your MongoDB connection string (see .env.example for
# instructions on local MongoDB vs. MongoDB Atlas, the free hosted option)
npm install
npm start
```

You should see `Connected to MongoDB` and `Server running on http://localhost:3000`.

### 2. Frontend

In a separate terminal:

```bash
cd task-tracker-frontend
npm install
npx ng serve
```

Open `http://localhost:4200`. You should see the task list, with a form to
add new tasks and a "Completed" tab.

## Angular Concepts This Project Covers

Every one of these shows up with an inline code comment explaining it where
it's used, but here's the map if you want to jump straight to a concept:

| Concept | Where | React equivalent (roughly) |
|---|---|---|
| Components + decorators | Every `.component.ts` | Function components |
| `@Input()` / `@Output()` | `task-item.component.ts` | Props / callback props |
| Services + Dependency Injection | `task.service.ts` | Custom hooks / context, but more formalized |
| `providedIn: 'root'` | `task.service.ts` | A singleton shared via Context |
| RxJS Observables + `.subscribe()` | `task.service.ts`, `task-list.component.ts` | Promises, but more powerful (streams) |
| Lifecycle hooks (`ngOnInit`) | `task-list.component.ts` | `useEffect(() => {}, [])` |
| Template syntax (`*ngIf`, `*ngFor`, bindings) | All `.html` files | JSX conditionals/`.map()` |
| Two-way binding (`[(ngModel)]`) | `add-task-form.component.ts/html` | Controlled inputs (`value` + `onChange`) |
| Routing (`provideRouter`, `<router-outlet>`) | `app.routes.ts`, `app.component.html` | React Router |
| `trackBy` in `*ngFor` | `task-list.component.html` | The `key` prop |

## Why These Choices

- **Standalone components** (no `NgModule` boilerplate) — this is the modern
  Angular approach as of v14+, closer in spirit to how React components work,
  and what you'd actually be writing in a codebase built on Angular 14–19.
- **Template-driven forms** (`ngModel`) instead of Reactive Forms — simpler
  for a project this size; Reactive Forms (`FormGroup`/`FormControl`) are
  worth learning next if you want to go deeper, they're more common in
  larger production apps with complex validation.
- **Mongoose** instead of the raw MongoDB driver — this is the standard,
  idiomatic way most Node + MongoDB backends are actually built.
