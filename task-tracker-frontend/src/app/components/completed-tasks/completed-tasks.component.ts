import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Task } from '../../models/task.model';
import { TaskStore } from '../../services/task.store';
import { TaskItemComponent } from '../task-item/task-item.component';

// A second page/route, this exists mainly to demonstrate Angular Routing
// (see app.routes.ts). Notice it reads from the SAME TaskStore instance as
// TaskListComponent (because of providedIn: 'root') - that's the DI system
// letting two totally separate components share state without you having
// to pass data down manually.
//
// It also REUSES TaskItemComponent: same row UI, same events, just fed a
// filtered list. That reuse is the payoff of keeping TaskItem "dumb".
@Component({
  selector: 'app-completed-tasks',
  standalone: true,
  imports: [CommonModule, TaskItemComponent],
  templateUrl: './completed-tasks.component.html',
  styleUrl: './completed-tasks.component.css'
})
export class CompletedTasksComponent implements OnInit {
  // Clearing deletes several tasks at once, so the button asks for a second
  // click instead of acting immediately. Local UI state, like `editing` in
  // TaskItemComponent.
  confirmingClear = false;

  constructor(public store: TaskStore) {}

  ngOnInit(): void {
    this.store.load();
  }

  get confirmLabel(): string {
    const count = this.store.completedTasks().length;
    return `Delete ${count} ${count === 1 ? 'task' : 'tasks'}`;
  }

  clearCompleted(): void {
    if (!this.confirmingClear) {
      this.confirmingClear = true;
      return;
    }
    this.confirmingClear = false;
    this.store.clearCompleted();
  }

  trackById(index: number, task: Task): string {
    return task._id ?? index.toString();
  }
}
