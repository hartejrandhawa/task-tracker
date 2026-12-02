import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TaskService } from './task.service';

// HttpTestingController replaces the real network: requests are recorded
// instead of sent, and the test decides what each one "responds" with.
// That lets us assert the service hits the right URL with the right verb,
// without a backend running.
describe('TaskService', () => {
  const api = 'http://localhost:3000/api/tasks';
  let service: TaskService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(TaskService);
    http = TestBed.inject(HttpTestingController);
  });

  // Fails the test if any request was made that the test didn't expect.
  afterEach(() => http.verify());

  it('GETs all tasks', () => {
    service.getTasks().subscribe(tasks => expect(tasks.length).toBe(1));
    const req = http.expectOne(api);
    expect(req.request.method).toBe('GET');
    req.flush([{ _id: '1', title: 'A', completed: false }]);
  });

  it('POSTs a new task', () => {
    service.createTask({ title: 'New' }).subscribe();
    const req = http.expectOne(api);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ title: 'New' });
    req.flush({});
  });

  it('PATCHes updates to a single task', () => {
    service.updateTask('abc', { completed: true }).subscribe();
    const req = http.expectOne(`${api}/abc`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ completed: true });
    req.flush({});
  });

  it('DELETEs a single task', () => {
    service.deleteTask('abc').subscribe();
    const req = http.expectOne(`${api}/abc`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });

  it('clears completed tasks with ?completed=true', () => {
    service.clearCompleted().subscribe();
    const req = http.expectOne(`${api}?completed=true`);
    expect(req.request.method).toBe('DELETE');
    req.flush({ deleted: 2 });
  });
});
