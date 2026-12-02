import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Task } from '../../models/task.model';
import { RelativeTimePipe } from '../../pipes/relative-time.pipe';

// This is a "dumb"/presentational component: it doesn't know how to fetch
// or save data itself. It just displays a Task and tells its PARENT
// component when something happens (toggle complete, delete), via @Output.
//
// This pattern (parent owns data + logic, child just displays + emits
// events) is one of Angular's core architectural conventions, and it maps
// pretty closely to how you'd think about "smart vs dumb" components in
// React too, just with different syntax (@Input/@Output instead of props).
@Component({
  selector: 'app-task-item',
  standalone: true,
  imports: [CommonModule, RelativeTimePipe],
  templateUrl: './task-item.component.html',
  styleUrl: './task-item.component.css'
})
export class TaskItemComponent {
  // @Input() means: the parent component passes a Task INTO this component,
  // similar to passing `task={task}` as a prop in React.
  @Input({ required: true }) task!: Task;

  // @Output() + EventEmitter is how a child tells its parent "something
  // happened." The parent listens for this like: (toggle)="onToggle($event)"
  // This is the Angular equivalent of passing a callback prop like
  // onToggle={handleToggle} in React.
  @Output() toggle = new EventEmitter<Task>();
  @Output() remove = new EventEmitter<string>();

  onToggleClick(): void {
    this.toggle.emit(this.task);
  }

  onDeleteClick(): void {
    if (this.task._id) {
      this.remove.emit(this.task._id);
    }
  }
}
