import { Injectable, computed, signal } from '@angular/core';
import { Task } from '../models/task.model';
import { TaskService } from './task.service';

// TaskStore holds the app's task STATE, while TaskService only does HTTP.
//
// Why a separate store? Before this, the task list page and the completed
// page each fetched and mutated their own copy of the tasks, so toggling a
// task on one page meant duplicating the same logic on the other. Now both
// pages (and the nav bar's live counts) read from ONE shared source of truth.
//
// It uses Angular SIGNALS (added in v16, stable in v17). A signal is a value
// that Angular tracks: when it changes, anything that reads it - templates or
// computed() values - updates automatically. Coming from React:
//   signal(x)          ~ useState(x)
//   computed(() => …)  ~ useMemo(() => …, [deps]) but deps are tracked for you
//   mySignal()         reads the value (it's a function call, note the parens)
//   mySignal.set(v)    writes it
@Injectable({ providedIn: 'root' })
export class TaskStore {
  // `private` writable signals + `asReadonly()` public views means components
  // can READ state but must go through the store's methods to CHANGE it.
  private readonly _tasks = signal<Task[]>([]);
  private readonly _loading = signal(false);
  private readonly _loaded = signal(false);
  private readonly _error = signal('');

  readonly tasks = this._tasks.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly loaded = this._loaded.asReadonly();
  readonly error = this._error.asReadonly();

  readonly activeTasks = computed(() => this._tasks().filter(t => !t.completed));
  readonly completedTasks = computed(() => this._tasks().filter(t => t.completed));
  readonly progress = computed(() => {
    const total = this._tasks().length;
    return total === 0 ? 0 : this.completedTasks().length / total;
  });

  constructor(private api: TaskService) {}

  load(): void {
    this._loading.set(true);
    this._error.set('');
    this.api.getTasks().subscribe({
      next: (tasks) => {
        this._tasks.set(tasks);
        this._loading.set(false);
        this._loaded.set(true);
      },
      error: () => {
        this._loading.set(false);
        this._error.set("Couldn't reach the server. Check that the backend is running on port 3000.");
      }
    });
  }

  add(title: string, description: string): void {
    this.api.createTask({ title, description }).subscribe({
      // Prepend, because the API returns tasks newest-first. Appending made
      // the new task jump to the top after a page refresh.
      next: (created) => this._tasks.update(tasks => [created, ...tasks]),
      error: (err) => this.fail("Couldn't add the task", err)
    });
  }

  // OPTIMISTIC UPDATE: flip the checkbox in the UI immediately, then tell
  // the server. If the server call fails, put the old value back. This makes
  // the app feel instant instead of waiting a network round-trip per click.
  toggle(task: Task): void {
    if (!task._id) return;
    const completed = !task.completed;
    this.replace(task._id, { completed });

    this.api.updateTask(task._id, { completed }).subscribe({
      error: (err) => {
        this.replace(task._id!, { completed: task.completed });
        this.fail("Couldn't update the task", err);
      }
    });
  }

  rename(task: Task, title: string): void {
    if (!task._id || !title.trim() || title === task.title) return;
    const previous = task.title;
    this.replace(task._id, { title });

    this.api.updateTask(task._id, { title }).subscribe({
      next: (saved) => this.replace(saved._id!, saved),
      error: (err) => {
        this.replace(task._id!, { title: previous });
        this.fail("Couldn't rename the task", err);
      }
    });
  }

  remove(id: string): void {
    this.api.deleteTask(id).subscribe({
      next: () => this._tasks.update(tasks => tasks.filter(t => t._id !== id)),
      error: (err) => this.fail("Couldn't delete the task", err)
    });
  }

  clearCompleted(): void {
    this.api.clearCompleted().subscribe({
      next: () => this._tasks.update(tasks => tasks.filter(t => !t.completed)),
      error: (err) => this.fail("Couldn't clear completed tasks", err)
    });
  }

  dismissError(): void {
    this._error.set('');
  }

  // Signals must be updated IMMUTABLY (new array, new object), same rule as
  // React state - otherwise Angular can't tell anything changed.
  private replace(id: string, changes: Partial<Task>): void {
    this._tasks.update(tasks => tasks.map(t => (t._id === id ? { ...t, ...changes } : t)));
  }

  private fail(message: string, err: unknown): void {
    console.error(message, err);
    this._error.set(`${message}. Try again in a moment.`);
  }
}
