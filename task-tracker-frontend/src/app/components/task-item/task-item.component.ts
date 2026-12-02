import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  Output,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Task } from '../../models/task.model';
import { RelativeTimePipe } from '../../pipes/relative-time.pipe';

// This is a "dumb"/presentational component: it doesn't know how to fetch
// or save data itself. It just displays a Task and tells its PARENT
// component when something happens (toggle complete, rename, delete), via
// @Output.
//
// This pattern (parent owns data + logic, child just displays + emits
// events) is one of Angular's core architectural conventions, and it maps
// pretty closely to how you'd think about "smart vs dumb" components in
// React too, just with different syntax (@Input/@Output instead of props).
//
// The one piece of state it DOES own is `editing` - purely local UI state
// (is the rename box open?) that no other component cares about, the same
// way you'd keep that in a local useState in React.
@Component({
  selector: 'app-task-item',
  standalone: true,
  imports: [CommonModule, FormsModule, RelativeTimePipe],
  templateUrl: './task-item.component.html',
  styleUrl: './task-item.component.css',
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
  @Output() edit = new EventEmitter<{ task: Task; title: string }>();

  editing = false;
  draft = '';

  // @ViewChild grabs a reference to an element in this component's template
  // (like useRef in React). Using a SETTER means Angular calls it whenever
  // the #editInput element appears, which is exactly when we want to focus it.
  //
  // The setTimeout matters: ngModel writes its value into the input
  // asynchronously, so selecting immediately would select an EMPTY box and
  // typing would append to the old title instead of replacing it.
  @ViewChild('editInput') set editInput(
    el: ElementRef<HTMLInputElement> | undefined,
  ) {
    if (!el) return;
    setTimeout(() => {
      el.nativeElement.focus();
      el.nativeElement.select();
    });
  }

  onToggleClick(): void {
    this.toggle.emit(this.task);
  }

  onDeleteClick(): void {
    if (this.task._id) {
      this.remove.emit(this.task._id);
    }
  }

  startEdit(): void {
    this.draft = this.task.title;
    this.editing = true;
  }

  saveEdit(): void {
    // Pressing Enter saves AND removes the input, which then fires (blur).
    // This guard stops that second event from saving twice.
    if (!this.editing) return;
    this.editing = false;

    const title = this.draft.trim();
    if (title && title !== this.task.title) {
      this.edit.emit({ task: this.task, title });
    }
  }

  cancelEdit(): void {
    this.editing = false;
  }
}
