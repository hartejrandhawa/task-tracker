import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TaskStore } from '../../services/task.store';

// A second page/route, this exists mainly to demonstrate Angular Routing
// (see app.routes.ts). Notice it reads from the SAME TaskStore instance as
// TaskListComponent (because of providedIn: 'root') - that's the DI system
// letting two totally separate components share state without you having
// to pass data down manually.
@Component({
  selector: 'app-completed-tasks',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './completed-tasks.component.html',
  styleUrl: './completed-tasks.component.css'
})
export class CompletedTasksComponent implements OnInit {
  constructor(public store: TaskStore) {}

  ngOnInit(): void {
    this.store.load();
  }
}
