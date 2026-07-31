import { Routes } from '@angular/router';
import { TaskListComponent } from './components/task-list/task-list.component';
import { CompletedTasksComponent } from './components/completed-tasks/completed-tasks.component';

// This is Angular's Router configuration - it maps URL paths to
// components. When the user navigates to '/completed', Angular swaps
// out whatever's inside <router-outlet> for CompletedTasksComponent,
// without a full page reload (this is a Single Page Application, same
// concept as React Router, just Angular's own built-in version instead
// of a third-party library).
export const routes: Routes = [
  { path: '', component: TaskListComponent },
  { path: 'completed', component: CompletedTasksComponent },
  { path: '**', redirectTo: '' } // fallback for unknown routes
];
