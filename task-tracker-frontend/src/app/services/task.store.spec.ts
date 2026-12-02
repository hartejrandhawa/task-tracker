import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { Task } from '../models/task.model';
import { TaskService } from './task.service';
import { TaskStore } from './task.store';

// The store is tested against a FAKE TaskService (a Jasmine spy object), so
// these tests are about state logic only: ordering, optimistic updates and
// rollbacks. `of(x)` is an Observable that emits x immediately;
// `throwError(...)` is one that fails immediately.
describe('TaskStore', () => {
  let store: TaskStore;
  let api: jasmine.SpyObj<TaskService>;

  const taskA: Task = { _id: 'a', title: 'A', completed: false };
  const taskB: Task = { _id: 'b', title: 'B', completed: true };

  beforeEach(() => {
    api = jasmine.createSpyObj<TaskService>('TaskService', [
      'getTasks', 'createTask', 'updateTask', 'deleteTask', 'clearCompleted'
    ]);
    api.getTasks.and.returnValue(of([taskA, taskB]));
    spyOn(console, 'error'); // keep expected failures out of the test output

    TestBed.configureTestingModule({
      // Swap the real service for the fake one via Dependency Injection.
      providers: [{ provide: TaskService, useValue: api }]
    });
    store = TestBed.inject(TaskStore);
    store.load();
  });

  it('loads tasks and derives active/completed/progress', () => {
    expect(store.loaded()).toBeTrue();
    expect(store.activeTasks().map(t => t._id)).toEqual(['a']);
    expect(store.completedTasks().map(t => t._id)).toEqual(['b']);
    expect(store.progress()).toBe(0.5);
  });

  it('sets an error when loading fails', () => {
    api.getTasks.and.returnValue(throwError(() => new Error('offline')));
    store.load();
    expect(store.error()).toContain("Couldn't reach the server");
  });

  it('prepends newly created tasks (API order is newest first)', () => {
    api.createTask.and.returnValue(of({ _id: 'c', title: 'C', completed: false }));
    store.add('C', '');
    expect(store.tasks().map(t => t._id)).toEqual(['c', 'a', 'b']);
  });

  it('toggles optimistically and keeps the change on success', () => {
    api.updateTask.and.returnValue(of({ ...taskA, completed: true }));
    store.toggle(taskA);
    expect(api.updateTask).toHaveBeenCalledWith('a', { completed: true });
    expect(store.tasks()[0].completed).toBeTrue();
  });

  it('rolls a toggle back and shows an error when the request fails', () => {
    api.updateTask.and.returnValue(throwError(() => new Error('500')));
    store.toggle(taskA);
    expect(store.tasks()[0].completed).toBeFalse();
    expect(store.error()).toContain("Couldn't update the task");
  });

  it('rolls a rename back when the request fails', () => {
    api.updateTask.and.returnValue(throwError(() => new Error('500')));
    store.rename(taskA, 'Renamed');
    expect(store.tasks()[0].title).toBe('A');
  });

  it('ignores a rename to the same or a blank title', () => {
    store.rename(taskA, 'A');
    store.rename(taskA, '   ');
    expect(api.updateTask).not.toHaveBeenCalled();
  });

  it('removes a task after the API confirms', () => {
    api.deleteTask.and.returnValue(of(undefined));
    store.remove('a');
    expect(store.tasks().map(t => t._id)).toEqual(['b']);
  });

  it('clears only completed tasks', () => {
    api.clearCompleted.and.returnValue(of({ deleted: 1 }));
    store.clearCompleted();
    expect(store.tasks().map(t => t._id)).toEqual(['a']);
  });
});
