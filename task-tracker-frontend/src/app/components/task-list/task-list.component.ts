import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Task } from '../../models/task.model';
import { TaskService } from '../../services/task.service';
import { TaskItemComponent } from '../task-item/task-item.component';
import { AddTaskFormComponent } from '../add-task-form/add-task-form.component';

// This is the "smart"/container component: it owns the actual task data,
// and is the ONLY component that talks to TaskService. TaskItemComponent
// and AddTaskFormComponent are "dumb" - they just display data and emit
// events, this component decides what to actually DO in response.
//
// `implements OnInit` + the ngOnInit() method is a Lifecycle Hook.
// Angular calls ngOnInit() automatically once, right after the component
// is created and its @Input()s are set. It's the rough equivalent of
// useEffect(() => { ... }, []) in React - "run this once when the
// component mounts."
@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [CommonModule, TaskItemComponent, AddTaskFormComponent],
  templateUrl: './task-list.component.html',
  styleUrl: './task-list.component.css'
})
export class TaskListComponent implements OnInit {
  tasks: Task[] = [];
  loading = true;
  error = '';

  // Same DI pattern as before: Angular sees this component needs a
  // TaskService, and injects the single shared instance automatically.
  constructor(private taskService: TaskService) {}

  ngOnInit(): void {
    this.loadTasks();
  }

  loadTasks(): void {
    this.loading = true;
    // .subscribe() is how you actually "listen" to an Observable and get
    // its value(s). Until you call .subscribe(), the HTTP request hasn't
    // even been sent - Observables in RxJS are "lazy" by default.
    this.taskService.getTasks().subscribe({
      next: (tasks) => {
        this.tasks = tasks;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Could not load tasks. Is the backend running?';
        this.loading = false;
        console.error(err);
      }
    });
  }

  onAddTask(newTask: { title: string; description: string }): void {
    this.taskService.createTask(newTask).subscribe({
      next: (created) => {
        this.tasks = [...this.tasks, created];
      },
      error: (err) => console.error('Failed to create task', err)
    });
  }

  onToggleTask(task: Task): void {
    if (!task._id) return;

    this.taskService.updateTask(task._id, { completed: !task.completed }).subscribe({
      next: (updated) => {
        this.tasks = this.tasks.map(t => t._id === updated._id ? updated : t);
      },
      error: (err) => console.error('Failed to update task', err)
    });
  }

  onDeleteTask(id: string): void {
    this.taskService.deleteTask(id).subscribe({
      next: () => {
        this.tasks = this.tasks.filter(t => t._id !== id);
      },
      error: (err) => console.error('Failed to delete task', err)
    });
  }

  // Getter properties can be used directly in templates like a normal
  // property: {{ activeTasks.length }}. Angular re-evaluates them on
  // every change-detection cycle.
  get activeTasks(): Task[] {
    return this.tasks.filter(t => !t.completed);
  }

  trackById(index: number, task: Task): string {
    return task._id ?? index.toString();
  }
}
