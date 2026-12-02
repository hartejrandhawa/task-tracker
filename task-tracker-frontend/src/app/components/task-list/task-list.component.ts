import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Task } from '../../models/task.model';
import { TaskStore } from '../../services/task.store';
import { TaskItemComponent } from '../task-item/task-item.component';
import { AddTaskFormComponent } from '../add-task-form/add-task-form.component';

// This is the "smart"/container component: it's the one that talks to the
// TaskStore. TaskItemComponent and AddTaskFormComponent are "dumb" - they
// just display data and emit events, this component decides what to DO.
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
  // Making the store `public` lets the template read its signals directly,
  // e.g. {{ store.activeTasks().length }}.
  constructor(public store: TaskStore) {}

  ngOnInit(): void {
    // Re-fetch every time the page is opened so the list is never stale.
    this.store.load();
  }

  onAddTask(newTask: { title: string; description: string }): void {
    this.store.add(newTask.title, newTask.description);
  }

  trackById(index: number, task: Task): string {
    return task._id ?? index.toString();
  }
}
