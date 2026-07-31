import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Task } from '../../models/task.model';
import { TaskService } from '../../services/task.service';

// A second page/route, this exists mainly to demonstrate Angular Routing
// (see app.routes.ts). Notice it reuses the SAME TaskService instance as
// TaskListComponent (because of providedIn: 'root') - that's the DI system
// letting two totally separate components share the same service without
// you having to pass data down manually.
@Component({
  selector: 'app-completed-tasks',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './completed-tasks.component.html',
  styleUrl: './completed-tasks.component.css'
})
export class CompletedTasksComponent implements OnInit {
  completedTasks: Task[] = [];
  loading = true;

  constructor(private taskService: TaskService) {}

  ngOnInit(): void {
    this.taskService.getTasks().subscribe({
      next: (tasks) => {
        this.completedTasks = tasks.filter(t => t.completed);
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }
}
