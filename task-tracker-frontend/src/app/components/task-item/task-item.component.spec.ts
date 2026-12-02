import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TaskItemComponent } from './task-item.component';
import { Task } from '../../models/task.model';

// Component tests render the real template into a test DOM. `fixture` wraps
// the component; fixture.detectChanges() runs change detection (what
// Angular does automatically in the browser) so the DOM reflects state.
describe('TaskItemComponent', () => {
  let fixture: ComponentFixture<TaskItemComponent>;
  let component: TaskItemComponent;
  let el: HTMLElement;
  const task: Task = { _id: '1', title: 'Write tests', description: 'with Jasmine', completed: false };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TaskItemComponent] }).compileComponents();
    fixture = TestBed.createComponent(TaskItemComponent);
    component = fixture.componentInstance;
    // setInput is how tests pass @Input() values, like the parent would.
    fixture.componentRef.setInput('task', task);
    fixture.detectChanges();
    el = fixture.nativeElement;
  });

  it('renders the title and description', () => {
    expect(el.querySelector('.title')?.textContent).toContain('Write tests');
    expect(el.querySelector('.note')?.textContent).toContain('with Jasmine');
  });

  it('emits toggle when the checkbox changes', () => {
    spyOn(component.toggle, 'emit');
    el.querySelector<HTMLInputElement>('.check')!.dispatchEvent(new Event('change'));
    expect(component.toggle.emit).toHaveBeenCalledWith(task);
  });

  it('emits remove with the task id', () => {
    spyOn(component.remove, 'emit');
    el.querySelector<HTMLButtonElement>('.icon-btn.danger')!.click();
    expect(component.remove.emit).toHaveBeenCalledWith('1');
  });

  it('emits edit with the trimmed new title', () => {
    spyOn(component.edit, 'emit');
    component.startEdit();
    component.draft = '  Write more tests  ';
    component.saveEdit();
    expect(component.edit.emit).toHaveBeenCalledWith({ task, title: 'Write more tests' });
  });

  it('does not emit edit when cancelled or unchanged', () => {
    spyOn(component.edit, 'emit');
    component.startEdit();
    component.cancelEdit();
    component.saveEdit(); // e.g. a late blur after Escape
    component.startEdit();
    component.saveEdit(); // title unchanged
    expect(component.edit.emit).not.toHaveBeenCalled();
  });

  it('shows the edit input when editing starts', () => {
    component.startEdit();
    fixture.detectChanges();
    expect(el.querySelector('.edit-input')).not.toBeNull();
    expect(el.querySelector('.title')).toBeNull();
  });
});
