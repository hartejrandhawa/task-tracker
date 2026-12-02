import { Component } from '@angular/core';
import { NgIf } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { TaskStore } from './services/task.store';

// The root component. RouterOutlet is the placeholder where the router
// injects whichever component matches the current URL (TaskListComponent
// or CompletedTasksComponent, per app.routes.ts). RouterLink/RouterLinkActive
// are Angular's built-in directives for nav links, RouterLinkActive
// automatically adds a CSS class to whichever link matches the current route.
//
// The nav shows live counts by reading the shared TaskStore. Because those
// counts are signals, they update the instant a task is toggled on either
// page - no event wiring between components needed.
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [NgIf, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  constructor(public store: TaskStore) {}
}
