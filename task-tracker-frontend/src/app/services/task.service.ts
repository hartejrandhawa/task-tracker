import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Task } from '../models/task.model';

// @Injectable is a decorator - this is one of the biggest mental shifts
// coming from React. In React, you'd just write a plain function or use
// a custom hook to fetch data. In Angular, "services" are classes whose
// entire job is to hold logic/data that components shouldn't own directly
// (API calls, shared state, business logic).
//
// `providedIn: 'root'` means Angular's Dependency Injection (DI) system
// will create ONE instance of this service and share it across the whole
// app automatically. You never do `new TaskService()` yourself - Angular
// hands it to any component/service that asks for it in its constructor.
// This is the DI concept that's core to how Angular is structured.
@Injectable({
  providedIn: 'root'
})
export class TaskService {
  // In a real project this would come from environment.ts, hardcoding it
  // here to keep the learning project simple.
  private apiUrl = 'http://localhost:3000/api/tasks';

  // HttpClient is injected via the constructor. This IS dependency injection
  // in action: Angular sees TaskService needs an HttpClient, and provides one.
  constructor(private http: HttpClient) {}

  // Every HttpClient method (.get, .post, etc.) returns an Observable, not
  // a Promise. Observables are RxJS's way of representing "a stream of
  // values over time" - for a simple HTTP call it behaves a lot like a
  // Promise (you subscribe once, get one value, done), but Angular leans
  // on Observables everywhere (forms, routing, HTTP) because they support
  // more powerful patterns later (cancelling requests, combining multiple
  // streams, retry logic, etc.)
  getTasks(): Observable<Task[]> {
    return this.http.get<Task[]>(this.apiUrl);
  }

  getTask(id: string): Observable<Task> {
    return this.http.get<Task>(`${this.apiUrl}/${id}`);
  }

  createTask(task: Partial<Task>): Observable<Task> {
    return this.http.post<Task>(this.apiUrl, task);
  }

  updateTask(id: string, updates: Partial<Task>): Observable<Task> {
    return this.http.patch<Task>(`${this.apiUrl}/${id}`, updates);
  }

  deleteTask(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // `params` builds the query string for us: DELETE /api/tasks?completed=true
  clearCompleted(): Observable<{ deleted: number }> {
    return this.http.delete<{ deleted: number }>(this.apiUrl, {
      params: { completed: 'true' }
    });
  }
}
