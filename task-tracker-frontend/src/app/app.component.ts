import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

// The root component. RouterOutlet is the placeholder where the router
// injects whichever component matches the current URL (TaskListComponent
// or CompletedTasksComponent, per app.routes.ts). RouterLink/RouterLinkActive
// are Angular's built-in directives for nav links, RouterLinkActive
// automatically adds a CSS class to whichever link matches the current route.
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'task-tracker-frontend';
}
