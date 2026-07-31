import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

// FormsModule enables [(ngModel)] - Angular's "banana in a box" two-way
// binding syntax. [(ngModel)]="title" means: whenever the input changes,
// update `title` on this component, AND whenever `title` changes in code,
// update the input. That's what "two-way" means, compared to React where
// you'd manually wire value={title} and onChange={handleChange} yourself.
//
// This is template-driven forms (the simpler of Angular's two form
// approaches). The other is Reactive Forms (FormGroup/FormControl), which
// is more powerful for complex validation but more verbose - worth knowing
// this exists, but not needed for a project this size.
@Component({
  selector: 'app-add-task-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './add-task-form.component.html',
  styleUrl: './add-task-form.component.css'
})
export class AddTaskFormComponent {
  title = '';
  description = '';

  @Output() add = new EventEmitter<{ title: string; description: string }>();

  onSubmit(): void {
    if (!this.title.trim()) {
      return;
    }

    this.add.emit({
      title: this.title.trim(),
      description: this.description.trim()
    });

    // Reset the form after submitting
    this.title = '';
    this.description = '';
  }
}
